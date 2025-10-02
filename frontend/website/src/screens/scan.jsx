import React from "react";
import useSWR from "swr";
import Sidebar from "../components/sidebar";
import Banner from "../components/Banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PlayCircle, Loader2, AlertCircle, RefreshCw } from "lucide-react";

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

function Scan() {
  const { data: scans, error, isLoading, mutate } = useSWR("/scan/history", fetcher);
  const scansArray = Array.isArray(scans) ? scans : [];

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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Unknown";
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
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
                  View and monitor your network scanning operations
                </p>
              </div>
              <Button onClick={() => mutate()} size="lg" className="gap-2" variant="outline">
                <RefreshCw className="w-5 h-5" />
                Refresh
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Scan History</CardTitle>
              </CardHeader>
              <CardContent>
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
                    No scans found. Use the mobile app or scanner to start scanning.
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
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Scan;
