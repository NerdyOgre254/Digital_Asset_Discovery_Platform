import React from "react";
import Sidebar from "../components/sidebar";
import Banner from "../components/Banner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Network as NetworkIcon, Globe, Wifi, Server } from "lucide-react";

function Network() {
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
              <h1 className="text-3xl font-bold">Network Overview</h1>
              <p className="text-muted-foreground mt-1">
                Monitor and manage your network infrastructure
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <NetworkIcon className="w-5 h-5" />
                    Network Topology
                  </CardTitle>
                  <CardDescription>
                    Visualize your network structure and connections
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Coming soon: Interactive network topology visualization
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="w-5 h-5" />
                    Subnets
                  </CardTitle>
                  <CardDescription>
                    View and manage network segments
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Coming soon: Subnet management and configuration
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wifi className="w-5 h-5" />
                    Access Points
                  </CardTitle>
                  <CardDescription>
                    Monitor wireless access points
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Coming soon: Access point monitoring and management
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Server className="w-5 h-5" />
                    Gateway Devices
                  </CardTitle>
                  <CardDescription>
                    Track routers and gateway devices
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Coming soon: Gateway device information and statistics
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Network;
