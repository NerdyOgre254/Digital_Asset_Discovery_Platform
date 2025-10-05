import React from "react";
import useSWR from "swr";
import Sidebar from "../components/sidebar";
import Banner from "../components/Banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Monitor, ShieldAlert, Clock, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { createAuthFetcher } from "@/lib/auth";

const fetcher = createAuthFetcher();

function StatCard({ title, value, icon: IconComponent, subtitle, isLoading }) {
  const Icon = IconComponent;
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="w-5 h-5 text-accent" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-10 w-20" />
        ) : (
          <>
            <div className="text-3xl font-bold">{value}</div>
            {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          </>
        )}
      </CardContent>
    </Card>
  );
}

function MainColumn() {
  const { data: devices, isLoading: devicesLoading } = useSWR("/access/getdevices", fetcher);
  const { data: scans, error: scansError, isLoading: scansLoading } = useSWR("/scan/history", fetcher);

  const devicesArray = Array.isArray(devices) ? devices : [];
  const scansArray = Array.isArray(scans) ? scans : [];

  const totalDevices = devicesArray.length;
  const totalVulnerabilities = devicesArray.reduce((sum, device) => sum + (device.cve_count || 0), 0);

  const lastScan = scansArray.length > 0 ? scansArray[0] : null;
  const lastScanTime = lastScan?.started_at
    ? new Date(lastScan.started_at.endsWith('Z') ? lastScan.started_at : lastScan.started_at + 'Z')
    : null;
  const getTimeSinceLastScan = () => {
    if (!lastScanTime) return null;
    const minutes = Math.floor((Date.now() - lastScanTime.getTime()) / (1000 * 60));
    if (minutes < 60) return { value: minutes, unit: 'm' };
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return { value: hours, unit: 'h' };
    const days = Math.floor(hours / 24);
    return { value: days, unit: 'd' };
  };
  const timeSinceLastScan = getTimeSinceLastScan();

  const getStatusBadge = (status) => {
    switch (status) {
      case "running":
        return <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/50">Running</Badge>;
      case "completed":
        return <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/50">Completed</Badge>;
      case "failed":
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatTimeAgo = (date) => {
    const dateStr = date.endsWith('Z') ? date : date + 'Z';
    const hours = Math.floor((Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60));
    if (hours < 1) return "Less than an hour ago";
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
        <p className="text-muted-foreground">
          Scan networks and discover digital assets across your infrastructure
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Devices Found"
          value={totalDevices}
          icon={Monitor}
          subtitle="Across all networks"
          isLoading={devicesLoading}
        />
        <StatCard
          title="Vulnerabilities"
          value={totalVulnerabilities}
          icon={ShieldAlert}
          subtitle={`${devicesArray.filter(d => d.cve_count > 0).length} devices affected`}
          isLoading={devicesLoading}
        />
        <StatCard
          title="Last Scan"
          value={timeSinceLastScan !== null ? `${timeSinceLastScan.value}${timeSinceLastScan.unit}` : "N/A"}
          icon={Clock}
          subtitle={timeSinceLastScan !== null ? "ago" : "No scans yet"}
          isLoading={scansLoading}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Scans</CardTitle>
        </CardHeader>
        <CardContent>
          {scansLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : scansError ? (
            <div className="flex items-center gap-2 text-red-500">
              <AlertCircle className="w-5 h-5" />
              <span>Error loading scans: {scansError.message}</span>
            </div>
          ) : scansArray.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No scans yet. Run your first scan to get started.
            </p>
          ) : (
            <div className="space-y-4">
              {scansArray.slice(0, 5).map((scan) => (
                <div key={scan.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="font-medium">{scan.scan_name || `Scan #${scan.id}`}</p>
                    <p className="text-sm text-muted-foreground">
                      {scan.completed_at ? formatTimeAgo(scan.completed_at) : formatTimeAgo(scan.started_at)}
                      {scan.total_hosts > 0 && ` • ${scan.total_hosts} hosts`}
                      {scan.total_cves > 0 && ` • ${scan.total_cves} CVEs`}
                    </p>
                  </div>
                  {getStatusBadge(scan.status)}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Dashboard() {
  return (
    <div className="min-h-screen flex flex-col">
      <Banner />
      <div className="flex flex-1">
        <div className="w-64 flex-shrink-0">
          <Sidebar />
        </div>
        <div className="flex-1 bg-background">
          <MainColumn />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
