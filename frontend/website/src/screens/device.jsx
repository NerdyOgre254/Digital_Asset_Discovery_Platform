import React, { useState } from "react";
import useSWR from "swr";
import Sidebar from "../components/sidebar";
import Banner from "../components/Banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronDown, ChevronRight, Shield, AlertCircle, Monitor, Network, HardDrive } from "lucide-react";
import { cn } from "@/lib/utils";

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

const AssetList = () => {
  const { data: assetList, error: listError, isLoading: listLoading } = useSWR("/access/getdevices", fetcher);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [cveRequests, setCveRequests] = useState({});

  const handleAssetClick = (asset) => {
    const assetId = asset.id;
    if (selectedAsset === assetId) {
      setSelectedAsset(null);
    } else {
      setSelectedAsset(assetId);
      setCveRequests((prev) => ({ ...prev, [assetId]: true }));
    }
  };

  const getSeverityBadge = (severity) => {
    const severityLower = severity?.toLowerCase();
    switch (severityLower) {
      case "critical":
        return <Badge variant="destructive" className="bg-red-600">Critical</Badge>;
      case "high":
        return <Badge variant="destructive">High</Badge>;
      case "medium":
        return <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-500/50">Medium</Badge>;
      case "low":
        return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/50">Low</Badge>;
      default:
        return <Badge variant="secondary">{severity}</Badge>;
    }
  };

  const CveDisplay = ({ assetId }) => {
    const shouldFetch = cveRequests[assetId];
    const { data: cves, error, isLoading } = useSWR(
      shouldFetch ? `/access/devices/${assetId}/cves` : null,
      fetcher
    );

    if (isLoading) {
      return (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      );
    }

    if (error) {
      return (
        <Card className="border-red-500/50 bg-red-500/10">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-red-500">
              <AlertCircle className="w-5 h-5" />
              <span>Error: CVE Load Failure: {error.message}</span>
            </div>
          </CardContent>
        </Card>
      );
    }

    if (!cves || !cves.length) {
      return (
        <Card className="border-green-500/50 bg-green-500/10">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-green-500">
              <Shield className="w-5 h-5" />
              <span>No CVEs found for this asset</span>
            </div>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="w-5 h-5 text-muted-foreground" />
          <h4 className="font-semibold">Vulnerabilities ({cves.length})</h4>
        </div>
        {cves.map((cve, index) => (
          <Card key={cve.id || index} className="border-orange-500/30">
            <CardContent className="pt-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div className="font-mono text-sm font-bold">{cve.id}</div>
                  {getSeverityBadge(cve.severity)}
                </div>
                <p className="text-sm text-muted-foreground">{cve.description}</p>
                {cve.score && (
                  <div className="text-sm">
                    <span className="font-medium">CVSS Score: </span>
                    <span className="text-orange-500 font-bold">{cve.score}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };


  const getCveBadgeVariant = (count) => {
    if (count === 0) return "secondary";
    if (count >= 10) return "destructive";
    if (count >= 5) return "destructive";
    return "outline";
  };

  const getCveBadgeColor = (count) => {
    if (count === 0) return "";
    if (count >= 10) return "bg-red-600";
    if (count >= 5) return "bg-orange-500";
    return "bg-yellow-500/10 text-yellow-500 border-yellow-500/50";
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const renderAssetAttributes = (asset, index) => {
    const assetId = asset.id;
    const isExpanded = selectedAsset === assetId;
    const cveCount = asset.cve_count || 0;

    return (
      <Card
        key={index}
        className={cn(
          "transition-all hover:shadow-md",
          isExpanded && "ring-2 ring-accent",
          cveCount >= 10 && "border-red-500/50",
          cveCount >= 5 && cveCount < 10 && "border-orange-500/30"
        )}
      >
        <CardHeader
          className="cursor-pointer hover:bg-muted/50 transition-colors pb-3"
          onClick={() => handleAssetClick(asset, index)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Monitor className="w-5 h-5 text-accent" />
              <div>
                <CardTitle className="text-base">
                  {asset.hostname || `Device #${asset.id}`}
                </CardTitle>
                <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                  {asset.ipfour && (
                    <span className="flex items-center gap-1">
                      <Network className="w-3 h-3" />
                      {asset.ipfour}
                    </span>
                  )}
                  {asset.os && (
                    <span className="flex items-center gap-1">
                      <HardDrive className="w-3 h-3" />
                      {asset.os}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Badge
                variant={getCveBadgeVariant(cveCount)}
                className={cn(
                  "flex items-center gap-1",
                  cveCount >= 10 && "bg-red-600",
                  cveCount >= 5 && cveCount < 10 && "bg-orange-500",
                  cveCount > 0 && cveCount < 5 && getCveBadgeColor(cveCount)
                )}
              >
                {cveCount > 0 ? (
                  <>
                    <AlertCircle className="w-3 h-3" />
                    {cveCount} CVE{cveCount !== 1 ? 's' : ''}
                  </>
                ) : (
                  <>
                    <Shield className="w-3 h-3" />
                    No CVEs
                  </>
                )}
              </Badge>

              {isExpanded ? (
                <ChevronDown className="w-5 h-5 text-muted-foreground" />
              ) : (
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              )}
            </div>
          </div>

          <div className="flex gap-4 mt-3 text-xs text-muted-foreground">
            {asset.mac && <span>MAC: {asset.mac}</span>}
            {asset.vendor && <span>Vendor: {asset.vendor}</span>}
            {asset.lastscanned && <span>Last seen: {formatDate(asset.lastscanned)}</span>}
          </div>
        </CardHeader>

        {isExpanded && (
          <CardContent className="space-y-4 pt-0">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 bg-muted/30 rounded-lg">
              <div className="space-y-1">
                <div className="text-xs font-medium text-muted-foreground uppercase">ID</div>
                <div className="text-sm font-mono">{asset.id}</div>
              </div>
              {asset.hostname && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-muted-foreground uppercase">Hostname</div>
                  <div className="text-sm font-mono break-all">{asset.hostname}</div>
                </div>
              )}
              {asset.ipfour && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-muted-foreground uppercase">IPv4</div>
                  <div className="text-sm font-mono">{asset.ipfour}</div>
                </div>
              )}
              {asset.ipsix && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-muted-foreground uppercase">IPv6</div>
                  <div className="text-sm font-mono break-all">{asset.ipsix}</div>
                </div>
              )}
              {asset.mac && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-muted-foreground uppercase">MAC Address</div>
                  <div className="text-sm font-mono">{asset.mac}</div>
                </div>
              )}
              {asset.os && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-muted-foreground uppercase">Operating System</div>
                  <div className="text-sm">{asset.os}</div>
                </div>
              )}
              {asset.vendor && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-muted-foreground uppercase">Vendor</div>
                  <div className="text-sm">{asset.vendor}</div>
                </div>
              )}
              {asset.firstscanned && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-muted-foreground uppercase">First Seen</div>
                  <div className="text-sm">{new Date(asset.firstscanned).toLocaleString()}</div>
                </div>
              )}
              {asset.lastscanned && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-muted-foreground uppercase">Last Seen</div>
                  <div className="text-sm">{new Date(asset.lastscanned).toLocaleString()}</div>
                </div>
              )}
            </div>

            {cveCount > 0 && (
              <div className="pt-4 border-t">
                <CveDisplay assetId={assetId} />
              </div>
            )}
          </CardContent>
        )}
      </Card>
    );
  };

  if (listLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Banner />
        <div className="flex flex-1">
          <div className="w-64 flex-shrink-0">
            <Sidebar />
          </div>
          <div className="flex-1 bg-background p-6">
            <div className="space-y-4">
              <Skeleton className="h-10 w-64" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (listError) {
    return (
      <div className="min-h-screen flex flex-col">
        <Banner />
        <div className="flex flex-1">
          <div className="w-64 flex-shrink-0">
            <Sidebar />
          </div>
          <div className="flex-1 bg-background p-6">
            <Card className="border-red-500/50 bg-red-500/10">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 text-red-500">
                  <AlertCircle className="w-6 h-6" />
                  <div>
                    <div className="font-semibold">Error Loading Devices</div>
                    <div className="text-sm">{listError.message}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Banner />
      <div className="flex flex-1">
        <div className="w-64 flex-shrink-0">
          <Sidebar />
        </div>
        <div className="flex-1 bg-background p-6">
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">Discovered Devices</h1>
              <p className="text-muted-foreground mt-1">
                View detailed information and vulnerabilities for each device
              </p>
            </div>

            {!assetList || assetList.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  No devices found. Run a scan to discover assets on your network.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {assetList
                  .sort((a, b) => (b.cve_count || 0) - (a.cve_count || 0))
                  .map((asset, index) => renderAssetAttributes(asset, index))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Device = () => {
  return <AssetList />;
};

export default Device;
