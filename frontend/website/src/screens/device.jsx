import React, { useState, useEffect } from "react";
import Sidebar from "../components/sidebar";
import Banner from "../components/Banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronDown, ChevronRight, Shield, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const AssetList = () => {
  const [assetList, setAssetList] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState(null);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [cveData, setCveData] = useState({});
  const [loading, setLoading] = useState({});

  const fetchCves = async (assetId) => {
    if (cveData[assetId]) {
      return;
    }
    setLoading((prev) => ({ ...prev, [assetId]: true }));

    try {
      const response = await fetch(`/access/devices/${assetId}/cves`);

      if (!response.ok) {
        throw new Error(
          `HTTP Error ${response.status}: ${response.statusText}`
        );
      }

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        throw new Error(
          `Expected JSON but received: ${text.substring(0, 100)}`
        );
      }

      const cves = await response.json();
      setCveData((prev) => ({ ...prev, [assetId]: cves }));
    } catch (error) {
      console.error("Error fetching CVEs: ", error);
      setCveData((prev) => ({
        ...prev,
        [assetId]: { error: `CVE Load Failure: ${error.message}` },
      }));
    } finally {
      setLoading((prev) => ({ ...prev, [assetId]: false }));
    }
  };

  const handleAssetClick = async (asset) => {
    const assetId = asset.id;
    if (selectedAsset === assetId) {
      setSelectedAsset(null);
    } else {
      setSelectedAsset(assetId);
      await fetchCves(assetId);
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

  const renderCves = (assetId) => {
    if (loading[assetId]) {
      return (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      );
    }

    const cves = cveData[assetId];
    if (!cves) return null;

    if (cves.error) {
      return (
        <Card className="border-red-500/50 bg-red-500/10">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-red-500">
              <AlertCircle className="w-5 h-5" />
              <span>Error: {cves.error}</span>
            </div>
          </CardContent>
        </Card>
      );
    }

    if (!cves.length) {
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

  //fetches list of assets
  const fetchAssetList = async () => {
    try {
      const response = await fetch("/access/getdevices", {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      //error response
      if (!response.ok) {
        throw new Error(
          `HTTP Error ${response.status}: ${response.statusText}`
        );
      }

      //content type validation
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        throw new Error(
          `Expected JSON but received: ${text.substring(0, 100)}`
        );
      }

      const result = await response.json();
      setAssetList(result);
    } catch (error) {
      console.error("Asset list fetch error:", error);
      setListError(error.message);
    } finally {
      setListLoading(false);
    }
  };

  // useEffect only for initial data loading hence empty dependency array at end
  useEffect(() => {
    fetchAssetList();
  }, []);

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
              {renderCves(assetId)}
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
                    <div className="text-sm">{listError}</div>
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

            {assetList.length === 0 ? (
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
