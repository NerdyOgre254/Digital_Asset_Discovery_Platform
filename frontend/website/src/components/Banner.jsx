import React from "react";
import { Input } from "@/components/ui/input";
import { Search, Shield } from "lucide-react";

function Banner() {
  return (
    <div className="flex justify-between items-center px-6 py-4 bg-secondary-bg border-b border-border">
      <div className="flex items-center gap-3">
        <Shield className="w-8 h-8 text-accent" />
        <h1 className="text-2xl font-bold text-foreground">
          Digital Asset Discovery Platform
        </h1>
      </div>
      <div className="relative w-80">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search devices, networks..."
          className="pl-10"
        />
      </div>
    </div>
  );
}

export default Banner;
