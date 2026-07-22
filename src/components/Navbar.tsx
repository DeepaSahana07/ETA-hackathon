"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp, UserRole } from "@/context/AppContext";
import {
  LayoutDashboard,
  Bot,
  Network,
  Wrench,
  FileCheck,
  ShieldAlert,
  UploadCloud,
  Search,
  User,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    role,
    setRole,
    systemHealth,
    validationQueue,
    globalSearch,
    setGlobalSearch,
  } = useApp();

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRole(e.target.value as UserRole);
  };

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/copilot", label: "Copilot", icon: Bot },
    { href: "/graph", label: "Graph", icon: Network },
    { href: "/rca", label: "RCA", icon: Wrench },
    { href: "/compliance", label: "Compliance", icon: FileCheck },
    { href: "/lessons", label: "Lessons", icon: ShieldAlert },
    {
      href: "/ingest",
      label: "Ingest",
      icon: UploadCloud,
      badge: validationQueue.length > 0 ? validationQueue.length : undefined,
    },
  ];

  return (
    <nav className="relative bg-card border-b border-border/60 px-6 py-3 flex flex-col md:flex-row items-center justify-between gap-4 z-30 shadow-sm flex-shrink-0">
      {/* Left: Nav Links */}
      <div className="flex items-center gap-1 overflow-x-auto w-full md:w-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[15px] font-medium transition-all ${
                isActive
                  ? "bg-primary text-primary-foreground font-bold shadow-sm"
                  : "text-muted hover:text-foreground hover:bg-accent"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="bg-destructive text-destructive-foreground text-[8px] font-bold px-1.5 py-0.2 rounded-full animate-pulse ml-0.5">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Right Controls: Search, Status, Role */}
      <div className="flex items-center gap-4 w-full md:w-auto justify-end">
        {/* Global Search box */}
        <div className="relative w-48 lg:w-64">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted" />
          <input
            type="text"
            placeholder="Search..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            className="w-full bg-input border border-border rounded-full pl-8 pr-3 py-1.5 text-[15px] text-foreground placeholder-muted focus:outline-none focus:border-primary transition-all"
          />
        </div>

        {/* System Health */}
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-1.5 w-1.5">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                systemHealth === "nominal"
                  ? "bg-success"
                  : systemHealth === "degraded"
                  ? "bg-primary"
                  : "bg-destructive"
              }`}
            ></span>
            <span
              className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
                systemHealth === "nominal"
                  ? "bg-success"
                  : systemHealth === "degraded"
                  ? "bg-primary"
                  : "bg-destructive"
              }`}
            ></span>
          </span>
          <span className="text-[15px] font-mono font-bold text-muted uppercase tracking-wider">
            {systemHealth}
          </span>
        </div>

        {/* Role Selector */}
        <div className="flex items-center gap-1.5 border-l border-border/80 pl-4">
          <User className="w-3.5 h-3.5 text-primary" />
          <div className="relative">
            <select
              value={role}
              onChange={handleRoleChange}
              className="bg-input border border-border rounded-full px-2.5 py-1 text-[15px] font-mono text-foreground focus:outline-none focus:border-primary cursor-pointer appearance-none pr-6"
            >
              <option value="tech">Field Tech</option>
              <option value="engineer">Engineer</option>
              <option value="manager">Plant Manager</option>
            </select>
            <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-muted text-[11px]">
              ▼
            </div>
          </div>
        </div>
      </div>

      {/* Wavy bottom border stick-out */}
      <div className="absolute left-0 right-0 -bottom-[11px] h-3 overflow-hidden pointer-events-none z-20">
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="w-full h-full text-card fill-current"
        >
          <path d="M0,0 C150,90 350,0 500,40 C650,80 850,20 1200,60 L1200,0 L0,0 Z" />
        </svg>
      </div>
    </nav>
  );
}
