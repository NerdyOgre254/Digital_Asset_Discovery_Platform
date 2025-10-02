import React from "react";
import { Shield } from "lucide-react";

function Banner() {
  return (
    <div className="flex justify-between items-center px-6 py-4 bg-secondary-bg border-b border-border">
      <div className="flex items-center gap-3">
        <Shield className="w-8 h-8 text-accent" />
        <h1 className="text-2xl font-bold text-foreground">
          Digital Asset Discovery Platform
        </h1>
      </div>
    </div>
  );
}

export default Banner;
