import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Bell, CheckCircle, AlertTriangle, Monitor, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";

function NotificationBox() {
  return (
    <div className="space-y-4 p-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Bell className="w-5 h-5" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Alert className="border-green-500/50 bg-green-500/10">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <AlertDescription>
              <div className="flex flex-col gap-1">
                <span className="font-medium">Scan_01 Completed</span>
                <span className="text-xs text-muted-foreground">24th April 2025</span>
              </div>
            </AlertDescription>
          </Alert>

          <Alert className="border-blue-500/50 bg-blue-500/10">
            <Shield className="w-4 h-4 text-blue-500" />
            <AlertDescription>
              <div className="flex flex-col gap-1">
                <span className="font-medium">Update Available</span>
                <span className="text-xs text-muted-foreground">16th April 2025</span>
              </div>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Monitor className="w-5 h-5" />
            New Devices
            <Badge variant="secondary">3</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            <li className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              JBL Flip
            </li>
            <li className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              Sony Bravia
            </li>
            <li className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              Brother Printer
            </li>
          </ul>
        </CardContent>
      </Card>

      <Card className="border-orange-500/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            Vulnerabilities
            <Badge variant="destructive">2</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            <li className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-orange-500 rounded-full" />
              Default Credentials
            </li>
            <li className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 bg-orange-500 rounded-full" />
              Outdated Version
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

export default NotificationBox;
