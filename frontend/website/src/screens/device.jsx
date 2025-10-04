import React, { useState, useMemo } from "react";
import useSWR from "swr";
import Sidebar from "../components/sidebar";
import Banner from "../components/Banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronDown, ChevronRight, Shield, AlertCircle, Monitor, Network, HardDrive } from "lucide-react";
import { cn } from "@/lib/utils";
import { createAuthFetcher } from "@/lib/auth";

const fetcher = createAuthFetcher();

const AssetList = () => {
  const { data: assetList, error: listError, isLoading: listLoading } = useSWR("/access/getdevices", fetcher);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [cveRequests, setCveRequests] = useState({});
  const [selectedNetwork, setSelectedNetwork] = useState("all");

  // Extract unique network names and filter devices
  const networkNames = useMemo(() => {
    if (!assetList) return [];
    const names = new Set();
    assetList.forEach((asset) => {
      if (asset.network_name) {
        names.add(asset.network_name);
      }
    });
    return Array.from(names).sort();
  }, [assetList]);

  const filteredAssets = useMemo(() => {
    if (!assetList) return [];
    if (selectedNetwork === "all") {
      return assetList;
    }
    return assetList.filter((asset) => asset.network_name === selectedNetwork);
  }, [assetList, selectedNetwork]);

  const handleAssetClick = (asset) => {
    const assetId = asset.id;
    if (selectedAsset === assetId) {
      setSelectedAsset(null);
    } else {
      setSelectedAsset(assetId);
      setCveRequests((prev) => ({ ...prev, [assetId]: true }));
    }
  };

  const getSeverityFromScore = (score) => {
    if (!score || score === 0) return null;
    if (score >= 9.0) return "CRITICAL";
    if (score >= 7.0) return "HIGH";
    if (score >= 4.0) return "MEDIUM";
    return "LOW";
  };

  const getSeverityBadge = (severity, score) => {
    const actualSeverity = severity || getSeverityFromScore(score);
    const severityUpper = actualSeverity?.toUpperCase();

    switch (severityUpper) {
      case "CRITICAL":
        return <Badge className="bg-red-600 text-white hover:bg-red-700 font-semibold px-3 py-1">CRITICAL</Badge>;
      case "HIGH":
        return <Badge className="bg-orange-500 text-white hover:bg-orange-600 font-semibold px-3 py-1">HIGH</Badge>;
      case "MEDIUM":
        return <Badge className="bg-yellow-500 text-white hover:bg-yellow-600 font-semibold px-3 py-1">MEDIUM</Badge>;
      case "LOW":
        return <Badge className="bg-green-600 text-white hover:bg-green-700 font-semibold px-3 py-1">LOW</Badge>;
      default:
        return actualSeverity ? <Badge variant="secondary" className="font-semibold px-3 py-1">{actualSeverity}</Badge> : null;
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

    // Sort CVEs: scored ones first (highest to lowest), then unscored ones
    const sortedCves = [...cves].sort((a, b) => {
      const scoreA = a.base_score || 0;
      const scoreB = b.base_score || 0;
      if (scoreA === 0 && scoreB === 0) return 0;
      if (scoreA === 0) return 1;
      if (scoreB === 0) return -1;
      return scoreB - scoreA;
    });

    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="w-5 h-5 text-muted-foreground" />
          <h4 className="font-semibold">Vulnerabilities ({cves.length})</h4>
        </div>
        {sortedCves.map((cve, index) => {
          const score = cve.base_score && cve.base_score !== 0 ? parseFloat(cve.base_score).toFixed(1) : null;
          const severity = score ? getSeverityFromScore(score) : cve.base_severity;

          return (
            <Card key={cve.id || index} className="border-l-4 border-l-orange-500">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-baseline gap-3 mb-1">
                      {score && (
                        <div className="text-3xl font-bold text-orange-600">{score}</div>
                      )}
                      <CardTitle className="text-base font-bold font-mono">{cve.cve_id}</CardTitle>
                    </div>
                  </div>
                  {getSeverityBadge(severity, score)}
                </div>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                <p className="text-sm leading-relaxed">
                  {cve.description || "No description available"}
                </p>
                {(cve.published_date || cve.matched_cpe) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 border-t text-sm">
                    {cve.published_date && (
                      <div className="flex items-baseline gap-2">
                        <span className="font-semibold text-xs text-muted-foreground uppercase">Published:</span>
                        <span>{new Date(cve.published_date).toLocaleDateString()}</span>
                      </div>
                    )}
                    {cve.matched_cpe && (
                      <div className="flex items-baseline gap-2 md:col-span-2">
                        <span className="font-semibold text-xs text-muted-foreground uppercase">CPE:</span>
                        <span className="font-mono text-xs break-all">{cve.matched_cpe}</span>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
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
                  {asset.network_name && (
                    <Badge variant="outline" className="text-xs">
                      <Network className="w-3 h-3 mr-1" />
                      {asset.network_name}
                    </Badge>
                  )}
                  {asset.ipfour && (
                    <span className="flex items-center gap-1">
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

            {networkNames.length > 0 && (
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium">Filter by Network:</label>
                <Select value={selectedNetwork} onValueChange={setSelectedNetwork}>
                  <SelectTrigger className="w-64">
                    <SelectValue placeholder="All Networks" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Networks</SelectItem>
                    {networkNames.map((network) => (
                      <SelectItem key={network} value={network}>
                        {network}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {!assetList || assetList.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  No devices found. Run a scan to discover assets on your network.
                </CardContent>
              </Card>
            ) : filteredAssets.length === 0 ? (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  No devices found for the selected network.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredAssets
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
