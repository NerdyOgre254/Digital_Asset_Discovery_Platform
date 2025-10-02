import React from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Radar, Monitor, Network, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/scan", label: "Scans", icon: Radar },
  { to: "/device", label: "Devices", icon: Monitor },
  { to: "/network", label: "Network", icon: Network },
  { to: "/options", label: "Settings", icon: Settings },
];

function Sidebar() {
  const location = useLocation();

  return (
    <nav className="flex flex-col h-full bg-secondary-bg border-r border-border p-4">
      <div className="space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to;
          const Icon = item.icon;

          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                "hover:bg-accent/20 hover:translate-x-1",
                isActive
                  ? "bg-accent text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default Sidebar;
