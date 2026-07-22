"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import {
  AlertTriangle,
  FileWarning,
  Activity,
  History,
  TrendingUp,
  Search,
  Upload,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
} from "lucide-react";
import ConfidenceMeter from "@/components/ConfidenceMeter";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function Dashboard() {
  const router = useRouter();
  const { role, alerts, modelImprovements, globalSearch, setGlobalSearch } = useApp();
  const [searchInput, setSearchInput] = useState("");
  const [stats, setStats] = useState({
    activeAlerts: 1,
    complianceGaps: 1,
    mttrHours: 14.5,
    docsIngested: 6,
  });

  // Mock MTTR Trend Data
  const mttrData = [
    { month: "Feb", mttr: 18.2 },
    { month: "Mar", mttr: 17.5 },
    { month: "Apr", mttr: 16.1 },
    { month: "May", mttr: 15.0 },
    { month: "Jun", mttr: 14.8 },
    { month: "Jul", mttr: 14.5 },
  ];

  // Sync state or values depending on role selection
  useEffect(() => {
    if (role === "tech") {
      setStats({ activeAlerts: 2, complianceGaps: 0, mttrHours: 18.0, docsIngested: 6 });
    } else if (role === "engineer") {
      setStats({ activeAlerts: 1, complianceGaps: 1, mttrHours: 14.5, docsIngested: 6 });
    } else {
      // manager
      setStats({ activeAlerts: 3, complianceGaps: 2, mttrHours: 12.1, docsIngested: 6 });
    }
  }, [role]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setGlobalSearch(searchInput);
      router.push(`/copilot`);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded bg-card border border-border">
        <div>
          <span className="text-[10px] font-mono text-primary uppercase tracking-widest">
            Control Room Dashboard
          </span>
          <h2 className="text-2xl font-heading font-bold text-foreground">
            Unified Plant Intelligence Substrate
          </h2>
          <p className="text-sm text-muted">
            Currently monitoring asset relationships across 4 naming systems. User Role:{" "}
            <span className="font-mono text-primary font-semibold uppercase">{role}</span>.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => router.push("/ingest")}
            className="flex items-center gap-2 bg-primary text-primary-foreground text-xs font-mono px-4 py-2.5 rounded font-bold hover:bg-primary/95 transition-all cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>INGEST DOCUMENT</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Active Alerts */}
        <div className="bg-card border border-border p-5 rounded flex flex-col justify-between h-36">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-muted">
              Active Alerts
            </span>
            <AlertTriangle className="w-5 h-5 text-destructive" />
          </div>
          <div>
            <h3 className="text-3xl font-mono font-bold text-foreground leading-none">
              {stats.activeAlerts}
            </h3>
            <p className="text-[10px] text-destructive/80 mt-1 flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-destructive animate-pulse" />
              1 critical failure signature active
            </p>
          </div>
        </div>

        {/* KPI 2: Compliance Gaps */}
        <div className="bg-card border border-border p-5 rounded flex flex-col justify-between h-36">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-muted">
              Compliance Gaps
            </span>
            <FileWarning className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="text-3xl font-mono font-bold text-foreground leading-none">
              {stats.complianceGaps}
            </h3>
            <p className="text-[10px] text-muted mt-1">
              {stats.complianceGaps > 0 ? "Requires double-isolation valves check" : "Nominal"}
            </p>
          </div>
        </div>

        {/* KPI 3: MTTR Trend */}
        <div className="bg-card border border-border p-5 rounded flex flex-col justify-between h-36">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-muted">
              MTTR Hours
            </span>
            <Activity className="w-5 h-5 text-secondary" />
          </div>
          <div>
            <h3 className="text-3xl font-mono font-bold text-foreground leading-none">
              {stats.mttrHours}h
            </h3>
            <p className="text-[10px] text-success mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              -12.4% reduction from last quarter
            </p>
          </div>
        </div>

        {/* KPI 4: Total Ingested Docs */}
        <div className="bg-card border border-border p-5 rounded flex flex-col justify-between h-36">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-muted">
              Ingested Documents
            </span>
            <History className="w-5 h-5 text-success" />
          </div>
          <div>
            <h3 className="text-3xl font-mono font-bold text-foreground leading-none">
              {stats.docsIngested}
            </h3>
            <p className="text-[10px] text-muted mt-1">
              Entity resolution confidence index:{" "}
              <span className="text-success font-mono font-bold">92%</span>
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Split Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Search and Operations Chart */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Access Search Box */}
          <div className="bg-card border border-border p-6 rounded space-y-4">
            <h3 className="font-heading font-bold text-lg text-foreground flex items-center gap-2">
              <Search className="w-4 h-4 text-primary" />
              <span>Substrate Search (Pull Agent)</span>
            </h3>
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                type="text"
                placeholder="Ask Copilot: 'Is PMP-101 compliant?' or 'RCA for seal leak'..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="flex-1 bg-input border border-border rounded px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary placeholder-muted"
              />
              <button
                type="submit"
                className="bg-accent hover:bg-accent/80 border border-border text-foreground px-5 py-2.5 rounded text-xs font-mono flex items-center gap-1.5 cursor-pointer"
              >
                <span>RUN SYNTHESIS</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
            <div className="flex flex-wrap gap-2 text-[11px] font-mono text-muted">
              <span>Suggested:</span>
              <button
                onClick={() => setSearchInput("What is the status of PMP-101?")}
                className="underline hover:text-primary"
              >
                "Status of PMP-101"
              </button>
              <span>•</span>
              <button
                onClick={() => setSearchInput("Is SOP-PMP-START compliant?")}
                className="underline hover:text-primary"
              >
                "SOP compliance check"
              </button>
            </div>
          </div>

          {/* MTTR Trend Visualization */}
          <div className="bg-card border border-border p-6 rounded space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-lg text-foreground">
                Mean Time to Resolution (MTTR) Trend
              </h3>
              <span className="text-[10px] font-mono text-muted uppercase">
                SCADA Metrics Loop
              </span>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mttrData}>
                  <XAxis dataKey="month" stroke="#8A97A8" fontSize={11} fontFamily="monospace" />
                  <YAxis stroke="#8A97A8" fontSize={11} fontFamily="monospace" />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#111823", borderColor: "#232D3B", color: "#E8EDF2" }}
                    labelStyle={{ color: "#F2A93B", fontFamily: "monospace" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="mttr"
                    stroke="#33C9C9"
                    strokeWidth={3}
                    dot={{ fill: "#33C9C9", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Live Proactive Warning Feed */}
        <div className="bg-card border border-border p-6 rounded space-y-4 flex flex-col h-full">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h3 className="font-heading font-bold text-lg text-foreground flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-secondary" />
              <span>Proactive Signal Feed</span>
            </h3>
            <span className="text-[10px] font-mono bg-success/10 text-success px-2 py-0.5 rounded border border-success/20 animate-pulse">
              PUSH LIVE
            </span>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto pr-1">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded border flex flex-col gap-2 transition-all hover:bg-accent/40 ${
                  alert.severity === "high"
                    ? "bg-destructive/5 border-destructive/20"
                    : alert.severity === "medium"
                    ? "bg-primary/5 border-primary/20"
                    : "bg-accent/10 border-border"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-muted">{alert.timestamp}</span>
                  <span
                    className={`text-[9px] font-mono uppercase tracking-wider font-bold px-1.5 py-0.5 rounded ${
                      alert.severity === "high"
                        ? "bg-destructive/15 text-destructive border border-destructive/20"
                        : alert.severity === "medium"
                        ? "bg-primary/15 text-primary border border-primary/20"
                        : "bg-accent text-muted border border-border"
                    }`}
                  >
                    {alert.severity}
                  </span>
                </div>
                <div>
                  <h4 className="text-xs font-heading font-bold text-foreground leading-tight">
                    {alert.title}
                  </h4>
                  <p className="text-[11px] text-muted-foreground mt-1 leading-snug">
                    {alert.description}
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-border/40 pt-2 mt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-mono uppercase text-muted">Asset:</span>
                    <span className="text-[10px] font-mono font-bold text-primary bg-primary/10 px-1 py-0.2 rounded">
                      {alert.assetTag}
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-muted italic">via {alert.agent}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-3">
            <button
              onClick={() => router.push("/lessons")}
              className="w-full bg-accent hover:bg-accent/80 border border-border text-foreground py-2 rounded text-[11px] font-mono tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>VIEW ALL SIGNATURE DEVIATIONS</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
