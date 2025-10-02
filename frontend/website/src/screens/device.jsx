import React, { useState } from "react";
import useSWR from "swr";
import Sidebar from "../components/sidebar";
import Banner from "../components/Banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronDown, ChevronRight, Shield, AlertCircle } from "lucide-react";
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


  const renderAssetAttributes = (asset, index) => {
    const assetId = asset.id;
    const isExpanded = selectedAsset === assetId;

    return (
      <Card key={index} className={cn("transition-all", isExpanded && "ring-2 ring-accent")}>
        <CardHeader
          className="cursor-pointer hover:bg-muted/50 transition-colors"
          onClick={() => handleAssetClick(asset, index)}
        >
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              {isExpanded ? (
                <ChevronDown className="w-5 h-5" />
              ) : (
                <ChevronRight className="w-5 h-5" />
              )}
              Device {index + 1}
            </span>
          </CardTitle>
        </CardHeader>

        {isExpanded && (
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
              {Object.entries(asset).map(([key, value]) => (
                <div key={key} className="space-y-1">
                  <div className="text-xs font-medium text-muted-foreground uppercase">
                    {key}
                  </div>
                  <div className="text-sm font-mono break-all">
                    {typeof value === "object" && value !== null
                      ? JSON.stringify(value, null, 2)
                      : String(value)}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t">
              <CveDisplay assetId={assetId} />
            </div>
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
                {assetList.map((asset, index) => renderAssetAttributes(asset, index))}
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
