"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  LayoutDashboard,
  Bot,
  Network,
  Wrench,
  FileCheck,
  ShieldAlert,
  UploadCloud,
  Cpu,
  RefreshCw,
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const { validationQueue, modelImprovements } = useApp();

  const navItems = [
    { href: "/", label: "Command Dashboard", icon: LayoutDashboard },
    { href: "/copilot", label: "Expert Copilot", icon: Bot },
    { href: "/graph", label: "Graph Explorer", icon: Network },
    { href: "/rca", label: "RCA Intelligence", icon: Wrench },
    { href: "/compliance", label: "Compliance Hub", icon: FileCheck },
    { href: "/lessons", label: "Lessons Learned", icon: ShieldAlert },
    {
      href: "/ingest",
      label: "Ingestion & Queue",
      icon: UploadCloud,
      badge: validationQueue.length > 0 ? validationQueue.length : undefined,
    },
  ];

  return (
    <aside className="w-64 bg-card border-r border-border flex flex-col h-screen flex-shrink-0">
      {/* Brand Logo */}
      <div className="p-5 border-b border-border flex items-center gap-3">
        <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-heading font-bold text-lg tracking-wider">
          AM
        </div>
        <div>
          <h1 className="font-heading font-bold text-lg tracking-wide text-foreground leading-none">
            AssetMind
          </h1>
          <span className="text-[10px] uppercase font-mono tracking-widest text-muted">
            Unified Asset Brain
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between px-3 py-2.5 rounded text-sm font-medium transition-all group ${
                isActive
                  ? "bg-accent text-primary border-l-2 border-primary"
                  : "text-muted hover:text-foreground hover:bg-accent/50"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? "text-primary" : "text-muted group-hover:text-foreground"
                  }`}
                />
                <span className="font-heading">{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span className="bg-destructive/15 text-destructive font-mono text-[10px] font-bold px-2 py-0.5 rounded border border-destructive/20 animate-pulse">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Simulated Learning Counter */}
      <div className="p-4 border-t border-border bg-background/30">
        <div className="flex flex-col gap-2 p-3 rounded bg-accent/40 border border-border/60">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-muted">
              Continuous Loop
            </span>
            <RefreshCw className="w-3 h-3 text-secondary animate-spin-slow" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-mono font-bold text-success">
              +{modelImprovements}
            </span>
            <span className="text-[10px] text-muted">corrections logged</span>
          </div>
          <p className="text-[10px] text-muted-foreground leading-tight">
            Human-validated entity links fed back to simulation substrate.
          </p>
        </div>
      </div>

      {/* System Architecture Page Link */}
      <div className="p-4 border-t border-border">
        <Link
          href="/architecture"
          className={`flex items-center gap-3 px-3 py-2 rounded text-xs font-mono transition-colors ${
            pathname === "/architecture"
              ? "text-primary bg-accent"
              : "text-muted hover:text-foreground hover:bg-accent/40"
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>[SYSTEM ARCHITECTURE]</span>
        </Link>
      </div>
    </aside>
  );
}
