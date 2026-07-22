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

    </aside>
  );
}
