"use client";

import React from "react";
import { useApp, UserRole } from "@/context/AppContext";
import { Search, ShieldAlert, ShieldCheck, User } from "lucide-react";

export default function Header() {
  const { role, setRole, systemHealth, globalSearch, setGlobalSearch } = useApp();

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRole(e.target.value as UserRole);
  };

  return (
    <header className="h-16 bg-card border-b border-border px-6 flex items-center justify-between flex-shrink-0">
      {/* Global Search command-palette style */}
      <div className="flex-1 max-w-lg relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
        <input
          type="text"
          placeholder="Global search assets, documents, regulations (e.g., PMP-101)..."
          value={globalSearch}
          onChange={(e) => setGlobalSearch(e.target.value)}
          className="w-full bg-input border border-border rounded pl-10 pr-4 py-1.5 text-sm text-foreground placeholder-muted focus:outline-none focus:border-primary transition-all font-sans"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-muted bg-accent px-1.5 py-0.5 rounded border border-border/80 pointer-events-none">
          ⌘K
        </div>
      </div>

      {/* System Status and Role Switcher */}
      <div className="flex items-center gap-6">
        {/* System Health Status Indicator */}
        <div className="flex items-center gap-2">
          <div className="relative flex h-2 w-2">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                systemHealth === "nominal"
                  ? "bg-secondary"
                  : systemHealth === "degraded"
                  ? "bg-primary"
                  : "bg-destructive"
              }`}
            ></span>
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                systemHealth === "nominal"
                  ? "bg-secondary"
                  : systemHealth === "degraded"
                  ? "bg-primary"
                  : "bg-destructive"
              }`}
            ></span>
          </div>
          <span className="text-[11px] font-mono font-bold tracking-wider text-muted uppercase">
            SYS STATUS:{" "}
            <span
              className={
                systemHealth === "nominal"
                  ? "text-secondary"
                  : systemHealth === "degraded"
                  ? "text-primary"
                  : "text-destructive"
              }
            >
              {systemHealth}
            </span>
          </span>
        </div>

        {/* Vertical Divider */}
        <div className="w-px h-6 bg-border" />

        {/* Role Selector */}
        <div className="flex items-center gap-2">
          <User className="w-4 h-4 text-primary" />
          <div className="relative">
            <select
              value={role}
              onChange={handleRoleChange}
              className="bg-input border border-border rounded px-2.5 py-1 text-xs font-mono text-foreground focus:outline-none focus:border-primary cursor-pointer pr-6 appearance-none"
            >
              <option value="tech">Field Tech</option>
              <option value="engineer">Engineer</option>
              <option value="manager">Plant Manager</option>
            </select>
            {/* Custom down arrow */}
            <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-muted text-[10px]">
              ▼
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
