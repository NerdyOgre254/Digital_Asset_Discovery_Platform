import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { mutate } from "swr";
import { useAgents, useScanJobs, usePendingJobs } from "./useApi";
import {
  useWebSocket,
  useAgentStatusRealtime,
  useJobStatusRealtime,
  useWebSocketEvent,
} from "./useWebSocket";
import websocketService from "../services/websocket";

// Enhanced agents hook with real-time status updates
export const useAgentsRealtime = () => {
  const swrResult = useAgents();
  const agentStatuses = useAgentStatusRealtime();
  const { isConnected } = useWebSocket();
  const [enhancedData, setEnhancedData] = useState([]);
  const lastUpdateRef = useRef(0);

  // Listen for new agent registrations
  useWebSocketEvent(
    "agent_registered",
    useCallback((agentData) => {
      if (__DEV__) {
        // eslint-disable-next-line no-console
        console.log("New agent registered via WebSocket:", agentData);
      }
      // Immediately add the new agent to the list
      setEnhancedData((prev) => {
        const exists = prev.find((a) => a.id === agentData.id);
        if (exists) {
          return prev;
        }
        return [agentData, ...prev];
      });
      // Also trigger a full refresh to ensure data consistency
      mutate("/agent/list");
    }, [])
  );

  // Update data when SWR data changes or real-time status updates
  useEffect(() => {
    if (!swrResult.data || !Array.isArray(swrResult.data)) {
      setEnhancedData([]);
      return;
    }

    const updateId = Date.now();
    lastUpdateRef.current = updateId;

    // Create new data with real-time status updates
    const newData = swrResult.data.map((agent) => {
      const realtimeStatus = agentStatuses.get(agent.id);
      if (realtimeStatus) {
        return {
          ...agent,
          status: realtimeStatus.status,
          last_heartbeat: realtimeStatus.last_heartbeat || agent.last_heartbeat,
          last_updated: realtimeStatus.last_updated || agent.last_updated,
        };
      }
      return agent;
    });

    // Only update if this is still the latest update
    if (lastUpdateRef.current === updateId) {
      setEnhancedData(newData);
    }

    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.log("useAgentsRealtime update:", {
        agentsCount: newData.length,
        statusUpdatesCount: agentStatuses.size,
        isConnected,
        statusUpdates: Array.from(agentStatuses.entries()).map(
          ([id, status]) => ({ id, status: status.status })
        ),
      });
    }
  }, [swrResult.data, agentStatuses, isConnected]);

  return {
    ...swrResult,
    data: enhancedData,
  };
};

// Enhanced scan jobs hook with real-time status updates
export const useScanJobsRealtime = () => {
  const swrResult = useScanJobs();
  const jobStatuses = useJobStatusRealtime();
  const [enhancedData, setEnhancedData] = useState([]);
  const lastUpdateRef = useRef(0);

  useEffect(() => {
    if (!swrResult.data || !Array.isArray(swrResult.data)) {
      setEnhancedData([]);
      return;
    }

    const updateId = Date.now();
    lastUpdateRef.current = updateId;

    const newData = swrResult.data.map((job) => {
      const realtimeStatus = jobStatuses.get(job.id);
      if (realtimeStatus) {
        return {
          ...job,
          status: realtimeStatus.status,
          last_updated: realtimeStatus.last_updated || job.last_updated,
        };
      }
      return job;
    });

    if (lastUpdateRef.current === updateId) {
      setEnhancedData(newData);
    }
  }, [swrResult.data, jobStatuses]);

  return {
    ...swrResult,
    data: enhancedData,
  };
};

// Enhanced pending jobs hook with real-time updates
export const usePendingJobsRealtime = () => {
  const swrResult = usePendingJobs();
  const jobStatuses = useJobStatusRealtime();
  const [enhancedData, setEnhancedData] = useState([]);
  const lastUpdateRef = useRef(0);

  useEffect(() => {
    if (!swrResult.data || !Array.isArray(swrResult.data)) {
      setEnhancedData([]);
      return;
    }

    const updateId = Date.now();
    lastUpdateRef.current = updateId;

    const newData = swrResult.data
      .map((job) => {
        const realtimeStatus = jobStatuses.get(job.id);
        if (realtimeStatus) {
          return {
            ...job,
            status: realtimeStatus.status,
            last_updated: realtimeStatus.last_updated || job.last_updated,
          };
        }
        return job;
      })
      .filter((job) => job.status === "pending" || job.status === "running");

    if (lastUpdateRef.current === updateId) {
      setEnhancedData(newData);
    }
  }, [swrResult.data, jobStatuses]);

  return {
    ...swrResult,
    data: enhancedData,
  };
};

// Hook to get real-time agent status for a specific agent
export const useAgentStatus = (agentId) => {
  const agentStatuses = useAgentStatusRealtime();
  const agents = useAgentsRealtime();

  return useMemo(() => {
    // First check real-time status
    const realtimeStatus = agentStatuses.get(agentId);
    if (realtimeStatus) {
      return realtimeStatus.status;
    }

    // Fallback to agent data from API
    const agent = agents.data?.find((a) => a.id === agentId);
    return agent?.status || "unknown";
  }, [agentStatuses, agents.data, agentId]);
};

// Hook to get real-time job status for a specific job
export const useJobStatus = (jobId) => {
  const jobStatuses = useJobStatusRealtime();
  const jobs = useScanJobsRealtime();

  return useMemo(() => {
    // First check real-time status
    const realtimeStatus = jobStatuses.get(jobId);
    if (realtimeStatus) {
      return realtimeStatus.status;
    }

    // Fallback to job data from API
    const job = jobs.data?.find((j) => j.id === jobId);
    return job?.status || "unknown";
  }, [jobStatuses, jobs.data, jobId]);
};

// Hook to initialize websocket connection and trigger SWR revalidation when needed
export const useRealtimeSync = () => {
  const { isConnected } = useWebSocket();
  const [connectionHealth, setConnectionHealth] = useState(null);

  // Monitor connection health
  useEffect(() => {
    const updateConnectionHealth = () => {
      const health = websocketService.getConnectionHealth();
      setConnectionHealth(health);
    };

    updateConnectionHealth();
    const interval = setInterval(updateConnectionHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  // Only trigger initial data fetch once when websocket first connects
  useEffect(() => {
    if (isConnected) {
      // Trigger initial data fetch when websocket connects
      mutate("/agent/list");
      mutate("/agent/jobs");
      mutate("/agent/jobs/pending");
    }
  }, [isConnected]);

  const isHealthy = isConnected && !connectionHealth?.isStale;

  return {
    isConnected: isHealthy,
    connectionHealth,
    rawConnectionState: isConnected,
  };
};
