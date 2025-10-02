import React from "react";
import Sidebar from "../components/sidebar";
import NotificationBox from "../components/NotificationBox";
import Banner from "../components/Banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Monitor, ShieldAlert, Clock, Activity } from "lucide-react";

function StatCard({ title, value, icon: IconComponent, subtitle, trend }) {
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
        <div className="text-3xl font-bold">{value}</div>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        {trend && (
          <p className="text-xs text-green-500 mt-2 flex items-center gap-1">
            <Activity className="w-3 h-3" />
            {trend}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function MainColumn() {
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
          value="14"
          icon={Monitor}
          subtitle="Across all networks"
          trend="+3 this week"
        />
        <StatCard
          title="Vulnerabilities"
          value="6"
          icon={ShieldAlert}
          subtitle="2 critical, 4 medium"
        />
        <StatCard
          title="Last Scan"
          value="8 hours"
          icon={Clock}
          subtitle="ago"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Scans</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div>
                <p className="font-medium">Production Network Scan</p>
                <p className="text-sm text-muted-foreground">8 hours ago</p>
              </div>
              <div className="text-sm font-medium text-green-500">Completed</div>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <div>
                <p className="font-medium">Guest WiFi Scan</p>
                <p className="text-sm text-muted-foreground">2 days ago</p>
              </div>
              <div className="text-sm font-medium text-green-500">Completed</div>
            </div>
          </div>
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
        <div className="w-80 flex-shrink-0 bg-muted/30 border-l border-border overflow-y-auto">
          <NotificationBox />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
