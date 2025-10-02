import React, { useState } from "react";
import useSWR from "swr";
import Sidebar from "../components/sidebar";
import Banner from "../components/Banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { PlayCircle, Loader2, AlertCircle, RefreshCw, Calendar, Clock, Trash2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const fetcher = (url) => fetch(url, {
  method: "GET",
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
  },
}).then(async (res) => {
  if (!res.ok) {
    throw new Error(`HTTP Error ${res.status}: ${res.statusText}`);
  }
  const contentType = res.headers.get("content-type");
  if (!contentType || !contentType.includes("application/json")) {
    const text = await res.text();
    throw new Error(`Expected JSON but received: ${text.substring(0, 100)}`);
  }
  return res.json();
});

const postData = (url, data) => fetch(url, {
  method: "POST",
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify(data),
}).then(async (res) => {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP Error ${res.status}`);
  }
  return res.json();
});

const putData = (url, data) => fetch(url, {
  method: "PUT",
  credentials: "include",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify(data),
}).then(async (res) => {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP Error ${res.status}`);
  }
  return res.text();
});

const deleteData = (url) => fetch(url, {
  method: "DELETE",
  credentials: "include",
}).then(async (res) => {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP Error ${res.status}`);
  }
  return res.text();
});

function Scan() {
  const [firstIP, setFirstIP] = useState("");
  const [lastIP, setLastIP] = useState("");
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState(null);
  const [isScheduleMode, setIsScheduleMode] = useState(false);
  const [scheduleName, setScheduleName] = useState("");
  const [cronExpression, setCronExpression] = useState("0 0 * * *");
  const [viewMode, setViewMode] = useState("history");

  const { data: scans, error, isLoading, mutate } = useSWR("/scan/history", fetcher);
  const { data: agents, error: agentsError, isLoading: agentsLoading, mutate: mutateAgents } = useSWR("/agent/list", fetcher, { refreshInterval: 5000 });
  const { data: schedules, error: schedulesError, isLoading: schedulesLoading, mutate: mutateSchedules } = useSWR("/agent/schedule/list", fetcher, { refreshInterval: 30000 });

  const scansArray = Array.isArray(scans) ? scans : [];
  const agentsArray = Array.isArray(agents) ? agents : [];
  const schedulesArray = Array.isArray(schedules) ? schedules : [];

  const getStatusBadge = (status) => {
    switch (status) {
      case "running":
        return (
          <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/50">
            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            Running
          </Badge>
        );
      case "completed":
        return <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/50">Completed</Badge>;
      case "failed":
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getAgentStatusBadge = (status) => {
    if (status === "online") {
      return <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/50">Online</Badge>;
    } else if (status && status.startsWith("scanning")) {
      return <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/50">
        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
        Scanning
      </Badge>;
    } else if (status === "offline") {
      return <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/50">Offline</Badge>;
    }
    return <Badge variant="secondary">{status || "unknown"}</Badge>;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Unknown";
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  const handleStartScan = async () => {
    if (!firstIP.trim()) {
      setScanError("Please enter an IP address");
      return;
    }

    if (isScheduleMode && !scheduleName.trim()) {
      setScanError("Please enter a schedule name");
      return;
    }

    let agentToUse = selectedAgent;
    if (!agentToUse) {
      agentToUse = agentsArray.find(
        (agent) => agent.status === "online" || (agent.status && agent.status.startsWith("scanning"))
      );
    }

    if (!agentToUse) {
      setScanError("No agents available. Please select an agent or register one first.");
      return;
    }

    if (agentToUse.status !== "online" && !(agentToUse.status && agentToUse.status.startsWith("scanning"))) {
      setScanError(`Selected agent "${agentToUse.agent_name}" is not available (status: ${agentToUse.status}).`);
      return;
    }

    setIsScanning(true);
    setScanError(null);

    try {
      let ipRange = firstIP.trim();
      if (lastIP.trim()) {
        ipRange = `${firstIP.trim()}-${lastIP.trim()}`;
      }

      if (isScheduleMode) {
        await postData("/agent/schedule", {
          schedule_name: scheduleName.trim(),
          agent_id: agentToUse.id,
          ip_range: ipRange,
          scan_type: "-A",
          cron_expression: cronExpression,
        });
        mutateSchedules();
      } else {
        await postData("/agent/job", {
          agent_id: agentToUse.id,
          ip_range: ipRange,
          scan_type: "-A",
        });
        mutate();
      }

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
      await putData(`/agent/schedule/${scheduleId}/active`, { active: !currentStatus });
      mutateSchedules();
    } catch (err) {
      setScanError(err.message || "Failed to update schedule status");
    }
  };

  const handleDeleteSchedule = async (scheduleId) => {
    try {
      await deleteData(`/agent/schedule/${scheduleId}`);
      mutateSchedules();
    } catch (err) {
      setScanError(err.message || "Failed to delete schedule");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Banner />
      <div className="flex flex-1">
        <div className="w-64 flex-shrink-0">
          <Sidebar />
        </div>
        <div className="flex-1 bg-background p-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">Network Scans</h1>
                <p className="text-muted-foreground mt-1">
                  Manage scanning agents and view network scanning operations
                </p>
              </div>
              <Button onClick={() => mutateAgents()} size="lg" className="gap-2" variant="outline">
                <RefreshCw className="w-5 h-5" />
                Refresh
              </Button>
            </div>

            {/* Scan Creation Card */}
            <Card>
              <CardHeader>
                <CardTitle>{isScheduleMode ? "Schedule a Scan" : "Start Immediate Scan"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Mode Toggle */}
                <div className="flex gap-2">
                  <Button
                    variant={!isScheduleMode ? "default" : "outline"}
                    onClick={() => setIsScheduleMode(false)}
                    className="flex-1"
                  >
                    Immediate
                  </Button>
                  <Button
                    variant={isScheduleMode ? "default" : "outline"}
                    onClick={() => setIsScheduleMode(true)}
                    className="flex-1"
                  >
                    Schedule
                  </Button>
                </div>

                {/* Schedule Name Input */}
                {isScheduleMode && (
                  <Input
                    placeholder="Schedule name (e.g., 'Daily Network Scan')"
                    value={scheduleName}
                    onChange={(e) => setScheduleName(e.target.value)}
                  />
                )}

                {/* IP Range Inputs */}
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    placeholder="First IP address"
                    value={firstIP}
                    onChange={(e) => setFirstIP(e.target.value)}
                  />
                  <Input
                    placeholder="Last IP address (optional)"
                    value={lastIP}
                    onChange={(e) => setLastIP(e.target.value)}
                  />
                </div>

                {/* Agent Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Select Agent</label>
                  {agentsLoading ? (
                    <p className="text-sm text-muted-foreground">Loading agents...</p>
                  ) : agentsArray.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No agents available. Register an agent first.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {agentsArray
                        .filter((agent) => agent.status === "online" || (agent.status && agent.status.startsWith("scanning")))
                        .map((agent) => (
                          <Button
                            key={agent.id}
                            variant={selectedAgent?.id === agent.id ? "default" : "outline"}
                            onClick={() => setSelectedAgent(agent)}
                            size="sm"
                          >
                            {agent.agent_name} {agent.status === "online" ? "✓" : "📡"}
                          </Button>
                        ))}
                      <Button
                        variant={selectedAgent === null ? "default" : "outline"}
                        onClick={() => setSelectedAgent(null)}
                        size="sm"
                      >
                        Auto-select
                      </Button>
                    </div>
                  )}
                  {selectedAgent && (
                    <p className="text-sm text-muted-foreground">
                      Selected: {selectedAgent.agent_name} ({selectedAgent.status})
                    </p>
                  )}
                </div>

                {/* Cron Expression for Schedule Mode */}
                {isScheduleMode && (
                  <>
                    <Input
                      placeholder="Cron expression (e.g., '0 0 * * *' for daily)"
                      value={cronExpression}
                      onChange={(e) => setCronExpression(e.target.value)}
                    />
                    <p className="text-sm text-muted-foreground">
                      Schedule recurring scans with cron expressions. Default is daily at midnight.
                    </p>
                  </>
                )}

                {/* Submit Button */}
                <Button
                  onClick={handleStartScan}
                  disabled={isScanning || !firstIP.trim() || (isScheduleMode && !scheduleName.trim())}
                  className="w-full gap-2"
                >
                  {isScanning ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating...
                    </>
                  ) : isScheduleMode ? (
                    <>
                      <Calendar className="w-4 h-4" />
                      Create Schedule
                    </>
                  ) : (
                    <>
                      <PlayCircle className="w-4 h-4" />
                      Start Scan
                    </>
                  )}
                </Button>

                {/* Error Display */}
                {scanError && (
                  <div className="flex items-center gap-2 text-red-500 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    <span>{scanError}</span>
                  </div>
                )}

                {/* Agent Status Display */}
                {agentsArray.length > 0 && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Available Agents</label>
                      <div className="space-y-2">
                        {agentsArray.map((agent) => (
                          <div key={agent.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                            <div>
                              <p className="font-medium">{agent.agent_name}</p>
                              <p className="text-sm text-muted-foreground">
                                {agent.hostname || agent.ip_address}
                              </p>
                            </div>
                            {getAgentStatusBadge(agent.status)}
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {agentsError && (
                  <div className="flex items-center gap-2 text-red-500 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    <span>Failed to load agents: {agentsError.message}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* History and Schedules Card */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex gap-2">
                  <Button
                    variant={viewMode === "history" ? "default" : "ghost"}
                    onClick={() => setViewMode("history")}
                    size="sm"
                  >
                    History
                  </Button>
                  <Button
                    variant={viewMode === "schedules" ? "default" : "ghost"}
                    onClick={() => setViewMode("schedules")}
                    size="sm"
                  >
                    Schedules
                  </Button>
                </div>
                <Button
                  onClick={() => viewMode === "history" ? mutate() : mutateSchedules()}
                  size="icon"
                  variant="ghost"
                >
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent>
                {viewMode === "history" && (
                  <>
                    {isLoading ? (
                      <div className="space-y-3">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                      </div>
                    ) : error ? (
                      <div className="flex items-center gap-2 text-red-500 p-4">
                        <AlertCircle className="w-5 h-5" />
                        <span>Error loading scans: {error.message}</span>
                      </div>
                    ) : scansArray.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        No scans found. Start a scan to see results here.
                      </p>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Started</TableHead>
                            <TableHead>Completed</TableHead>
                            <TableHead>Hosts</TableHead>
                            <TableHead>CVEs</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {scansArray.map((scan) => (
                            <TableRow key={scan.id}>
                              <TableCell className="font-medium">
                                {scan.scan_name || `Scan #${scan.id}`}
                              </TableCell>
                              <TableCell>{formatDate(scan.started_at)}</TableCell>
                              <TableCell>{scan.completed_at ? formatDate(scan.completed_at) : "-"}</TableCell>
                              <TableCell>{scan.total_hosts || 0}</TableCell>
                              <TableCell>{scan.total_cves || 0}</TableCell>
                              <TableCell>{getStatusBadge(scan.status)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </>
                )}

                {viewMode === "schedules" && (
                  <>
                    {schedulesLoading ? (
                      <div className="space-y-3">
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-20 w-full" />
                      </div>
                    ) : schedulesError ? (
                      <div className="flex items-center gap-2 text-red-500 p-4">
                        <AlertCircle className="w-5 h-5" />
                        <span>Error loading schedules: {schedulesError.message}</span>
                      </div>
                    ) : schedulesArray.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        No scheduled scans yet. Create a schedule to automate scanning.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {schedulesArray.map((schedule) => {
                          const nextRun = new Date(schedule.next_run_at);
                          const lastRun = schedule.last_run_at ? new Date(schedule.last_run_at) : null;

                          return (
                            <div key={schedule.id} className="p-4 bg-muted/50 rounded-lg space-y-2">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <p className="font-semibold">{schedule.schedule_name}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {schedule.ip_range} • {schedule.scan_type}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    Cron: {schedule.cron_expression}
                                  </p>
                                  <div className="flex gap-4 mt-1">
                                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      Next: {!isNaN(nextRun.getTime()) ? formatDate(schedule.next_run_at) : "Unknown"}
                                    </p>
                                    {lastRun && !isNaN(lastRun.getTime()) && (
                                      <p className="text-sm text-muted-foreground">
                                        Last: {formatDate(schedule.last_run_at)}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <Button
                                    variant={schedule.is_active ? "default" : "outline"}
                                    onClick={() => handleToggleSchedule(schedule.id, schedule.is_active)}
                                    size="sm"
                                  >
                                    {schedule.is_active ? "Active" : "Paused"}
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    onClick={() => handleDeleteSchedule(schedule.id)}
                                    size="icon"
                                  >
                                    <Trash2 className="w-4 h-4 text-red-500" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Scan;
