import { useEffect, useState, useCallback } from "react";
import { AppState } from "react-native";
import websocketService from "../services/websocket";

// Hook for managing WebSocket connections and events
export const useWebSocket = () => {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Connect to WebSocket when component mounts
    websocketService.connect();

    // Listen for connection events
    const unsubscribeConnected = websocketService.addEventListener(
      "connected",
      () => {
        setIsConnected(true);
      }
    );

    const unsubscribeConnectionFailed = websocketService.addEventListener(
      "connection_failed",
      () => {
        setIsConnected(false);
      }
    );

    // Handle app state changes (background/foreground)
    const handleAppStateChange = (nextAppState) => {
      if (nextAppState === "active") {
        // Reconnect when app comes to foreground
        if (!websocketService.isConnected()) {
          websocketService.connect();
        }
      } else if (nextAppState === "background") {
        // Optionally disconnect when app goes to background to save battery
        // websocketService.disconnect();
      }
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );

    // Cleanup on unmount
    return () => {
      unsubscribeConnected();
      unsubscribeConnectionFailed();
      subscription?.remove();
    };
  }, []);

  const addEventListeners = useCallback((eventListeners) => {
    const unsubscribeFunctions = [];

    Object.entries(eventListeners).forEach(([eventType, callback]) => {
      const unsubscribe = websocketService.addEventListener(
        eventType,
        callback
      );
      unsubscribeFunctions.push(unsubscribe);
    });

    return () => {
      unsubscribeFunctions.forEach((unsub) => unsub());
    };
  }, []);

  return {
    isConnected,
    addEventListeners,
  };
};

// Hook for specific event types
export const useWebSocketEvent = (eventType, callback) => {
  useEffect(() => {
    if (!eventType || !callback) return;

    const unsubscribe = websocketService.addEventListener(eventType, callback);
    return unsubscribe;
  }, [eventType, callback]);
};

// Hook for agent status updates with real-time
export const useAgentStatusRealtime = () => {
  const [agentStatuses, setAgentStatuses] = useState(new Map());
  const [, setUpdateCount] = useState(0);

  const updateAgentStatus = useCallback((agentId, updates) => {
    setAgentStatuses((prev) => {
      const newStatuses = new Map(prev);
      const existing = newStatuses.get(agentId) || {};
      newStatuses.set(agentId, {
        ...existing,
        ...updates,
        _updateId: Date.now(), // Force new reference
      });
      return newStatuses;
    });
    setUpdateCount((c) => c + 1); // Force dependents to update
  }, []);

  useWebSocketEvent(
    "agent_status",
    useCallback(
      (data) => {
        updateAgentStatus(data.agent_id, {
          status: data.status,
          job_id: data.job_id,
          last_updated: data.timestamp,
        });
      },
      [updateAgentStatus]
    )
  );

  useWebSocketEvent(
    "agent_heartbeat",
    useCallback(
      (data) => {
        updateAgentStatus(data.agent_id, {
          status: data.status,
          last_heartbeat: data.timestamp,
        });
      },
      [updateAgentStatus]
    )
  );

  useWebSocketEvent(
    "agent_shutdown",
    useCallback(
      (data) => {
        updateAgentStatus(data.agent_id, {
          status: "offline",
          last_updated: data.timestamp,
        });
      },
      [updateAgentStatus]
    )
  );

  return agentStatuses;
};

// Hook for job status updates with real-time
export const useJobStatusRealtime = () => {
  const [jobStatuses, setJobStatuses] = useState(new Map());
  const [, setUpdateCount] = useState(0);

  const updateJobStatus = useCallback((jobId, updates) => {
    setJobStatuses((prev) => {
      const newStatuses = new Map(prev);
      const existing = newStatuses.get(jobId) || {};
      newStatuses.set(jobId, {
        ...existing,
        ...updates,
        _updateId: Date.now(), // Force new reference
      });
      return newStatuses;
    });
    setUpdateCount((c) => c + 1); // Force dependents to update
  }, []);

  useWebSocketEvent(
    "job_status",
    useCallback(
      (data) => {
        updateJobStatus(data.job_id, {
          status: data.status,
          last_updated: data.timestamp,
        });
      },
      [updateJobStatus]
    )
  );

  return jobStatuses;
};

// Hook for agent list with real-time updates
export const useAgentListRealtime = (initialData) => {
  const [agentList, setAgentList] = useState(initialData || []);

  useEffect(() => {
    if (initialData) {
      setAgentList(initialData);
    }
  }, [initialData]);

  const updateAgentInList = useCallback((agentData) => {
    setAgentList((prev) => {
      const existingIndex = prev.findIndex((a) => a.id === agentData.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = { ...updated[existingIndex], ...agentData };
        return updated;
      } else {
        return [agentData, ...prev];
      }
    });
  }, []);

  useWebSocketEvent(
    "agent_registered",
    useCallback(
      (agentData) => {
        updateAgentInList(agentData);
      },
      [updateAgentInList]
    )
  );

  return agentList;
};

// Hook for job list with real-time updates
export const useJobListRealtime = (initialData) => {
  const [jobList, setJobList] = useState(initialData || []);

  useEffect(() => {
    if (initialData) {
      setJobList(initialData);
    }
  }, [initialData]);

  const updateJobInList = useCallback((jobData) => {
    setJobList((prev) => {
      const existingIndex = prev.findIndex((j) => j.id === jobData.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = { ...updated[existingIndex], ...jobData };
        return updated;
      } else {
        return [jobData, ...prev];
      }
    });
  }, []);

  useWebSocketEvent(
    "job_created",
    useCallback(
      (jobData) => {
        updateJobInList(jobData);
      },
      [updateJobInList]
    )
  );

  return jobList;
};
