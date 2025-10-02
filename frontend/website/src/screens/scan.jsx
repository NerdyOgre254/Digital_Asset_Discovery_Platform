import React from "react";
import Sidebar from "../components/sidebar";
import Banner from "../components/Banner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, Eye, Download, Loader2 } from "lucide-react";

function Scan() {
  const runScan = () => {
    alert("Running Scan Now");
  };

  const scans = [
    { id: 1, name: "Test_Scan_01", date: "24/4/2025", status: "running" },
    { id: 2, name: "Production_Scan_12", date: "20/4/2025", status: "completed" },
    { id: 3, name: "Guest_Network_04", date: "18/4/2025", status: "completed" },
    { id: 4, name: "IoT_Scan_07", date: "15/4/2025", status: "failed" },
  ];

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
                  Manage and monitor your network scanning operations
                </p>
              </div>
              <Button onClick={runScan} size="lg" className="gap-2">
                <PlayCircle className="w-5 h-5" />
                Run New Scan
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Previous Scans</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {scans.map((scan) => (
                      <TableRow key={scan.id}>
                        <TableCell className="font-medium">{scan.name}</TableCell>
                        <TableCell>{scan.date}</TableCell>
                        <TableCell>{getStatusBadge(scan.status)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" className="gap-1">
                              <Eye className="w-4 h-4" />
                              View
                            </Button>
                            <Button variant="outline" size="sm" className="gap-1">
                              <Download className="w-4 h-4" />
                              Export
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Scan;
