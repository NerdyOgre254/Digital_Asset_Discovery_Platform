import { useState } from "react";
import {
  View,
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Platform,
} from "react-native";
import { Button } from "@/components/ui/button";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Screen from "../components/Screen";
import { useNavigation } from "@react-navigation/native";
import Taskbar from "../components/Taskbar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Input } from "@/components/ui/input";
import { Text as UIText } from "@/components/ui/text";
import ScanButton from "../components/ScanButton";
import PreviousScan from "../components/PreviousScan";
import TopBar from "../components/TopBar";
import {
  useScanHistory,
  createScanJob,
  useSchedules,
  createSchedule,
  updateScheduleStatus,
} from "../hooks/useApi";
import {
  useAgentsRealtime,
  useScanJobsRealtime,
  usePendingJobsRealtime,
  useRealtimeSync,
} from "../hooks/useRealtimeApi";
export default function Scans() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [firstIP, setFirstIP] = useState("");
  const [lastIP, setLastIP] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState(null);
  const [isScheduleMode, setIsScheduleMode] = useState(false);
  const [scheduleName, setScheduleName] = useState("");
  const [cronExpression, setCronExpression] = useState("0 0 * * *");
  const [viewMode, setViewMode] = useState("history"); // "history", "schedules", or "jobs"
  const [selectedAgent, setSelectedAgent] = useState(null);

  // Initialize websocket connection
  const { isConnected } = useRealtimeSync();

  const {
    data: history,
    error,
    isLoading: loading,
    mutate: refreshHistory,
  } = useScanHistory();
  const historyArray = Array.isArray(history) ? history : [];

  // Use real-time agents hook
  const {
    data: agents,
    error: agentsError,
    isLoading: agentsLoading,
  } = useAgentsRealtime();
  const agentsArray = Array.isArray(agents) ? agents : [];

  const {
    data: schedules,
    error: _schedulesError,
    isLoading: schedulesLoading,
    mutate: refreshSchedules,
  } = useSchedules();
  const schedulesArray = Array.isArray(schedules) ? schedules : [];

  // Use real-time jobs hooks
  const {
    data: jobs,
    error: _jobsError,
    isLoading: jobsLoading,
    mutate: refreshJobs,
  } = useScanJobsRealtime();
  const jobsArray = Array.isArray(jobs) ? jobs : [];

  const {
    data: pendingJobs,
    error: _pendingJobsError,
    isLoading: _pendingJobsLoading,
    mutate: refreshPendingJobs,
  } = usePendingJobsRealtime();
  const pendingJobsArray = Array.isArray(pendingJobs) ? pendingJobs : [];

  const handleStartScan = async () => {
    if (!firstIP.trim()) {
      setScanError("Please enter an IP address");
      return;
    }

    if (isScheduleMode && !scheduleName.trim()) {
      setScanError("Please enter a schedule name");
      return;
    }

    // Use selected agent or find an available one
    let agentToUse = selectedAgent;
    if (!agentToUse) {
      agentToUse = agentsArray.find(
        (agent) =>
          agent.status === "online" ||
          (agent.status && agent.status.startsWith("scanning"))
      );
    }

    if (!agentToUse) {
      setScanError(
        "No agents available. Please select an agent or register one first."
      );
      return;
    }

    // Verify the selected agent is still available
    if (
      agentToUse.status !== "online" &&
      !(agentToUse.status && agentToUse.status.startsWith("scanning"))
    ) {
      setScanError(
        `Selected agent "${agentToUse.agent_name}" is not available (status: ${agentToUse.status}).`
      );
      return;
    }

    setIsScanning(true);
    setScanError(null);

    try {
      // Create IP range string
      let ipRange = firstIP.trim();
      if (lastIP.trim()) {
        ipRange = `${firstIP.trim()}-${lastIP.trim()}`;
      }

      if (isScheduleMode) {
        // Create a scheduled scan
        await createSchedule(
          scheduleName.trim(),
          agentToUse.id,
          ipRange,
          "-A",
          cronExpression
        );
        refreshSchedules();
      } else {
        // Create an immediate scan job
        await createScanJob(ipRange, "-A", agentToUse.id);
        refreshHistory();
        refreshJobs();
        refreshPendingJobs();
      }

      // Reset form
      setFirstIP("");
      setLastIP("");
      setScheduleName("");
      setSelectedAgent(null);
    } catch (err) {
      setScanError(err.message || "Failed to start scan");
    } finally {
      setIsScanning(false);
    }
  };

  const handleToggleSchedule = async (scheduleId, currentStatus) => {
    try {
      await updateScheduleStatus(scheduleId, !currentStatus);
      refreshSchedules();
    } catch (err) {
      setScanError(err.message || "Failed to update schedule status");
    }
  };

  return (
    <Screen className="bg-background flex-1">
      <TopBar
        title="Scans"
        onBack={() => navigation.goBack()}
        onNotifications={() => {}}
        onSettings={() => {}}
        showConnectionStatus={true}
        isConnected={isConnected}
      />
      <View className="px-lg -mr-2 -ml-2 flex-1">
        <View className="bg-surface rounded-lg p-lg mb-lg gap-sm">
          <UIText className="text-body font-bold mb-sm text-center">
            {isScheduleMode ? "Schedule a Scan" : "Start Immediate Scan"}
          </UIText>

          <View className="flex-row gap-sm mb-sm">
            <Button
              variant={!isScheduleMode ? "default" : "outline"}
              onPress={() => setIsScheduleMode(false)}
              className="flex-1"
            >
              <UIText
                className={!isScheduleMode ? "text-white" : "text-primary"}
              >
                Immediate
              </UIText>
            </Button>
            <Button
              variant={isScheduleMode ? "default" : "outline"}
              onPress={() => setIsScheduleMode(true)}
              className="flex-1"
            >
              <UIText
                className={isScheduleMode ? "text-white" : "text-primary"}
              >
                Schedule
              </UIText>
            </Button>
          </View>

          {isScheduleMode && (
            <Input
              className="bg-white"
              placeholder="Schedule name (e.g., 'Daily Network Scan')"
              value={scheduleName}
              onChangeText={setScheduleName}
            />
          )}

          <Input
            className="bg-white"
            placeholder="Enter the first IP address"
            value={firstIP}
            onChangeText={setFirstIP}
          />
          <Input
            className="bg-white"
            placeholder="Enter the last IP address (optional)"
            value={lastIP}
            onChangeText={setLastIP}
          />

          {/* Agent Selection */}
          <View className="gap-sm">
            <View className="flex-row items-center justify-between">
              <UIText className="text-body font-bold">Select Agent</UIText>
              <View className="flex-row items-center">
                <View
                  className={`w-2 h-2 rounded-full mr-xs ${
                    isConnected ? "bg-green-500" : "bg-red-500"
                  }`}
                />
                <UIText className="text-xs text-gray-500">
                  {isConnected ? "Real-time" : "Offline"}
                </UIText>
              </View>
            </View>
            {agentsLoading ? (
              <UIText className="text-caption">Loading agents...</UIText>
            ) : agentsArray.length === 0 ? (
              <UIText className="text-status-warning">
                No agents available
              </UIText>
            ) : (
              <View className="flex-row flex-wrap gap-xs">
                {agentsArray
                  .filter(
                    (agent) =>
                      agent.status === "online" ||
                      (agent.status && agent.status.startsWith("scanning"))
                  )
                  .map((agent) => (
                    <Button
                      key={agent.id}
                      variant={
                        selectedAgent?.id === agent.id ? "default" : "outline"
                      }
                      onPress={() => setSelectedAgent(agent)}
                      className="mb-xs"
                    >
                      <UIText
                        className={`text-xs ${selectedAgent?.id === agent.id ? "text-white" : "text-primary"}`}
                      >
                        {agent.agent_name}
                        {agent.status === "online" ? " ✓" : " 📡"}
                      </UIText>
                    </Button>
                  ))}
                <Button
                  variant={selectedAgent === null ? "default" : "outline"}
                  onPress={() => setSelectedAgent(null)}
                  className="mb-xs"
                >
                  <UIText
                    className={`text-xs ${selectedAgent === null ? "text-white" : "text-primary"}`}
                  >
                    Auto-select
                  </UIText>
                </Button>
              </View>
            )}
            {selectedAgent && (
              <UIText className="text-caption">
                Selected: {selectedAgent.agent_name} ({selectedAgent.status})
              </UIText>
            )}
          </View>

          {isScheduleMode && (
            <Input
              className="bg-white"
              placeholder="Cron expression (e.g., '0 0 * * *' for daily)"
              value={cronExpression}
              onChangeText={setCronExpression}
            />
          )}

          <UIText className="text-caption">
            {isScheduleMode
              ? "Schedule recurring scans with cron expressions. Default is daily at midnight."
              : "Comprehensive scan includes service detection and OS fingerprinting for accurate CVE detection"}
          </UIText>

          <ScanButton
            title={
              isScanning
                ? "Creating..."
                : isScheduleMode
                  ? "Create Schedule"
                  : "Scan"
            }
            onPress={handleStartScan}
            disabled={
              isScanning ||
              !firstIP.trim() ||
              (isScheduleMode && !scheduleName.trim())
            }
          />

          {agentsLoading && (
            <UIText className="text-caption mt-sm">Loading agents...</UIText>
          )}

          {agentsError && (
            <UIText className="text-status-error mt-sm">
              Failed to load agents: {agentsError.message || agentsError}
            </UIText>
          )}

          {agentsArray.length === 0 && !agentsLoading && !agentsError && (
            <UIText className="text-status-warning mt-sm">
              No agents registered. Scanner needs to be running.
            </UIText>
          )}

          {agentsArray.length > 0 && (
            <View className="mt-sm">
              <UIText className="text-caption font-bold mb-xs">
                Available Agents:
              </UIText>
              {agentsArray.map((agent) => (
                <View
                  key={`${agent.id}-${agent.status}-${agent._lastStatusUpdate || "no-update"}`}
                  className="flex-row justify-between items-center bg-white p-sm rounded mb-xs"
                >
                  <View className="flex-1">
                    <UIText className="font-bold">{agent.agent_name}</UIText>
                    <UIText className="text-caption">
                      {agent.hostname || agent.ip_address}
                    </UIText>
                  </View>
                  <View
                    className={`px-sm py-xs rounded ${
                      agent.status === "online"
                        ? "bg-green-100"
                        : agent.status && agent.status.startsWith("scanning")
                          ? "bg-blue-100"
                          : "bg-red-100"
                    }`}
                  >
                    <UIText
                      className={`text-xs font-bold ${
                        agent.status === "online"
                          ? "text-green-800"
                          : agent.status && agent.status.startsWith("scanning")
                            ? "text-blue-800"
                            : "text-red-800"
                      }`}
                    >
                      {(agent.status || "unknown").toUpperCase()}
                    </UIText>
                  </View>
                </View>
              ))}
            </View>
          )}

          {scanError && (
            <UIText className="text-status-error mt-sm">{scanError}</UIText>
          )}

          {error && (
            <UIText className="text-status-error mt-sm">
              {error.message || error}
            </UIText>
          )}
        </View>

        {/* Pending Jobs Alert */}
        {pendingJobsArray.length > 0 && (
          <View className="bg-yellow-50 border border-yellow-200 rounded-lg p-lg mb-lg">
            <View className="flex-row items-center justify-between mb-sm">
              <UIText className="text-yellow-800 font-bold">
                ⏳ {pendingJobsArray.length} Pending Job
                {pendingJobsArray.length > 1 ? "s" : ""}
              </UIText>
              <Button variant="ghost" size="icon" onPress={refreshPendingJobs}>
                <MaterialCommunityIcons
                  name="refresh"
                  size={18}
                  color="#92400e"
                />
              </Button>
            </View>
            {pendingJobsArray.slice(0, 3).map((job) => (
              <View
                key={job.id}
                className="bg-white p-sm rounded mb-xs last:mb-0"
              >
                <UIText className="font-bold text-sm">Job #{job.id}</UIText>
                <UIText className="text-xs text-gray-600">
                  {job.ip_range} • {job.scan_type}
                </UIText>
                <UIText className="text-xs text-gray-500">
                  Created: {new Date(job.created_at).toLocaleString()}
                </UIText>
              </View>
            ))}
            {pendingJobsArray.length > 3 && (
              <UIText className="text-xs text-yellow-700 mt-sm">
                +{pendingJobsArray.length - 3} more pending jobs
              </UIText>
            )}
          </View>
        )}

        <View className="bg-surface rounded-lg flex-1 p-lg mb-lg gap-sm">
          <View className="flex-row justify-between items-center mb-sm">
            <View className="flex-row gap-xs">
              <Button
                variant={viewMode === "history" ? "default" : "ghost"}
                onPress={() => setViewMode("history")}
                size="sm"
              >
                <UIText
                  className={
                    viewMode === "history" ? "text-white" : "text-primary"
                  }
                >
                  History
                </UIText>
              </Button>
              <Button
                variant={viewMode === "jobs" ? "default" : "ghost"}
                onPress={() => setViewMode("jobs")}
                size="sm"
              >
                <UIText
                  className={
                    viewMode === "jobs" ? "text-white" : "text-primary"
                  }
                >
                  Jobs
                </UIText>
              </Button>
              <Button
                variant={viewMode === "schedules" ? "default" : "ghost"}
                onPress={() => setViewMode("schedules")}
                size="sm"
              >
                <UIText
                  className={
                    viewMode === "schedules" ? "text-white" : "text-primary"
                  }
                >
                  Schedules
                </UIText>
              </Button>
            </View>
            <Button
              variant="ghost"
              size="icon"
              onPress={
                viewMode === "history"
                  ? refreshHistory
                  : viewMode === "jobs"
                    ? refreshJobs
                    : refreshSchedules
              }
            >
              <MaterialCommunityIcons name="refresh" size={22} />
            </Button>
          </View>

          {((viewMode === "history" && loading) ||
            (viewMode === "schedules" && schedulesLoading) ||
            (viewMode === "jobs" && jobsLoading)) && (
            <ActivityIndicator size="large" />
          )}

          {viewMode === "history" && !loading && (
            <FlatList
              data={historyArray}
              keyExtractor={(item) => String(item.id)}
              contentContainerStyle={{
                paddingBottom:
                  80 +
                  Math.max(insets.bottom, Platform.OS === "ios" ? 8 : 4) +
                  24,
              }}
              refreshControl={
                <RefreshControl
                  refreshing={loading}
                  onRefresh={refreshHistory}
                />
              }
              renderItem={({ item }) => {
                const started = new Date(item.started_at);
                const finished = item.completed_at
                  ? new Date(item.completed_at)
                  : null;
                const duration =
                  finished && !isNaN(finished) && !isNaN(started)
                    ? Math.max(1, Math.round((finished - started) / 1000))
                    : null;

                // Extract metadata for display
                const metadata = item.scan_metadata || {};
                const target =
                  metadata.target || metadata.ip_range || "Unknown";

                const subtitle = [
                  `${item.scanner_source}`,
                  `${target}`,
                  !isNaN(started) &&
                    `${started.toLocaleDateString()} ${started.toLocaleTimeString()}`,
                  duration && `${duration}s`,
                  `${item.total_hosts} hosts`,
                  item.total_cves > 0 && `${item.total_cves} CVEs`,
                ]
                  .filter(Boolean)
                  .join(" • ");

                return (
                  <PreviousScan
                    title={item.scan_name || `Scan #${item.id}`}
                    subtitle={subtitle}
                    status={item.status}
                  />
                );
              }}
              ListEmptyComponent={
                <UIText className="text-center py-lg">
                  No previous scans yet.
                </UIText>
              }
            />
          )}

          {viewMode === "jobs" && !jobsLoading && (
            <FlatList
              data={jobsArray}
              keyExtractor={(item) => String(item.id)}
              contentContainerStyle={{
                paddingBottom:
                  80 +
                  Math.max(insets.bottom, Platform.OS === "ios" ? 8 : 4) +
                  24,
              }}
              refreshControl={
                <RefreshControl
                  refreshing={jobsLoading}
                  onRefresh={refreshJobs}
                />
              }
              renderItem={({ item }) => {
                const createdAt = new Date(item.created_at);
                const scheduledAt = item.scheduled_at
                  ? new Date(item.scheduled_at)
                  : null;
                const startedAt = item.started_at
                  ? new Date(item.started_at)
                  : null;
                const completedAt = item.completed_at
                  ? new Date(item.completed_at)
                  : null;

                const getStatusColor = (status) => {
                  switch (status) {
                    case "pending":
                      return "bg-yellow-100 text-yellow-800";
                    case "running":
                      return "bg-blue-100 text-blue-800";
                    case "completed":
                      return "bg-green-100 text-green-800";
                    case "failed":
                      return "bg-red-100 text-red-800";
                    default:
                      return "bg-gray-100 text-gray-800";
                  }
                };

                return (
                  <View className="bg-white p-md rounded mb-sm">
                    <View className="flex-row justify-between items-start mb-sm">
                      <View className="flex-1">
                        <UIText className="font-bold">Job #{item.id}</UIText>
                        <UIText className="text-caption">
                          {item.ip_range} • {item.scan_type}
                        </UIText>
                        <UIText className="text-caption">
                          Created:{" "}
                          {!isNaN(createdAt)
                            ? createdAt.toLocaleDateString() +
                              " " +
                              createdAt.toLocaleTimeString()
                            : "Unknown"}
                        </UIText>
                        {scheduledAt && !isNaN(scheduledAt) && (
                          <UIText className="text-caption">
                            Scheduled:{" "}
                            {scheduledAt.toLocaleDateString() +
                              " " +
                              scheduledAt.toLocaleTimeString()}
                          </UIText>
                        )}
                        {startedAt && !isNaN(startedAt) && (
                          <UIText className="text-caption">
                            Started:{" "}
                            {startedAt.toLocaleDateString() +
                              " " +
                              startedAt.toLocaleTimeString()}
                          </UIText>
                        )}
                        {completedAt && !isNaN(completedAt) && (
                          <UIText className="text-caption">
                            Completed:{" "}
                            {completedAt.toLocaleDateString() +
                              " " +
                              completedAt.toLocaleTimeString()}
                          </UIText>
                        )}
                        {item.error_message && (
                          <UIText className="text-caption text-red-600">
                            Error: {item.error_message}
                          </UIText>
                        )}
                      </View>
                      <View
                        className={`px-sm py-xs rounded ${getStatusColor(item.status)}`}
                      >
                        <UIText className="text-xs font-bold">
                          {item.status.toUpperCase()}
                        </UIText>
                      </View>
                    </View>
                    {item.scan_history_id && (
                      <UIText className="text-caption">
                        Scan History ID: {item.scan_history_id}
                      </UIText>
                    )}
                  </View>
                );
              }}
              ListEmptyComponent={
                <UIText className="text-center py-lg">No scan jobs yet.</UIText>
              }
            />
          )}

          {viewMode === "schedules" && !schedulesLoading && (
            <FlatList
              data={schedulesArray}
              keyExtractor={(item) => String(item.id)}
              contentContainerStyle={{
                paddingBottom:
                  80 +
                  Math.max(insets.bottom, Platform.OS === "ios" ? 8 : 4) +
                  24,
              }}
              refreshControl={
                <RefreshControl
                  refreshing={schedulesLoading}
                  onRefresh={refreshSchedules}
                />
              }
              renderItem={({ item }) => {
                const nextRun = new Date(item.next_run_at);
                const lastRun = item.last_run_at
                  ? new Date(item.last_run_at)
                  : null;

                return (
                  <View className="bg-white p-md rounded mb-sm">
                    <View className="flex-row justify-between items-start">
                      <View className="flex-1">
                        <UIText className="font-bold">
                          {item.schedule_name}
                        </UIText>
                        <UIText className="text-caption">
                          {item.ip_range} • {item.scan_type}
                        </UIText>
                        <UIText className="text-caption">
                          Cron: {item.cron_expression}
                        </UIText>
                        <UIText className="text-caption">
                          Next:{" "}
                          {!isNaN(nextRun)
                            ? nextRun.toLocaleDateString() +
                              " " +
                              nextRun.toLocaleTimeString()
                            : "Unknown"}
                        </UIText>
                        {lastRun && !isNaN(lastRun) && (
                          <UIText className="text-caption">
                            Last:{" "}
                            {lastRun.toLocaleDateString() +
                              " " +
                              lastRun.toLocaleTimeString()}
                          </UIText>
                        )}
                      </View>
                      <Button
                        variant={item.is_active ? "default" : "outline"}
                        onPress={() =>
                          handleToggleSchedule(item.id, item.is_active)
                        }
                        size="sm"
                      >
                        <UIText
                          className={
                            item.is_active ? "text-white" : "text-primary"
                          }
                        >
                          {item.is_active ? "Active" : "Paused"}
                        </UIText>
                      </Button>
                    </View>
                  </View>
                );
              }}
              ListEmptyComponent={
                <UIText className="text-center py-lg">
                  No scheduled scans yet.
                </UIText>
              }
            />
          )}
        </View>
      </View>
      <Taskbar />
    </Screen>
  );
}
