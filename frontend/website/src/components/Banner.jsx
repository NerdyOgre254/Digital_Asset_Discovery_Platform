import React from "react";
import { Shield, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

function Banner() {
  const handleLogout = () => {
    document.cookie = "auth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    window.location.href = "/";
  };

  return (
    <div className="flex justify-between items-center px-6 py-4 bg-secondary-bg border-b border-border">
      <div className="flex items-center gap-3">
        <Shield className="w-8 h-8 text-accent" />
        <h1 className="text-2xl font-bold text-foreground">
          Digital Asset Discovery Platform
        </h1>
      </div>
      <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2">
        <LogOut className="w-4 h-4" />
        Logout
      </Button>
    </div>
  );
}

export default Banner;
