"use client";

import React, { useState, useEffect } from "react";
import { FileCheck, FileWarning, ShieldAlert, Download, AlertTriangle, FileText, RefreshCw, CheckCircle2 } from "lucide-react";

interface GapItem {
  id: string;
  regulation: string;
  category: string;
  target: string;
  severity: "high" | "medium" | "low";
  status: string;
  description: string;
  auditEvidence: string;
}

export default function ComplianceHub() {
  const [gaps, setGaps] = useState<GapItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);

  const fetchComplianceData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/api/compliance");
      if (!response.ok) throw new Error("API error");
      const data = await response.json();
      setGaps(data.gapMatrix);
    } catch (e) {
      // High-fidelity fallback simulation
      setTimeout(() => {
        setGaps([
          {
            id: "gap-1",
            regulation: "OISD-STD-118 Section 4.2",
            category: "Isolation Valves",
            target: "SOP-PMP-START.json",
            severity: "high",
            status: "Non-Compliant",
            description: "Standard requires double isolation valves on lines above 120°C. SOP only specifies single check valve isolation.",
            auditEvidence: "SOP isolation sequence gap"
          },
          {
            id: "gap-2",
            regulation: "Factory Act 1948 Sec 21",
            category: "Fencing of Machinery",
            target: "INS-2026-04.json",
            severity: "medium",
            status: "Compliant",
            description: "Guard rails around feedwater motor are verified present and anchored.",
            auditEvidence: "Verified (Photo Attached)"
          },
          {
            id: "gap-3",
            regulation: "PESO Rule 2002 Cl 14",
            category: "Pressure Release Safety",
            target: "PID-101-FW.json",
            severity: "high",
            status: "Compliant",
            description: "Discharge piping is fitted with safety valves routing directly to bypass sump.",
            auditEvidence: "Discharge P&ID verified"
          }
        ]);
      }, 500);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComplianceData();
  }, []);

  // Simulates building and downloading the audit package PDF
  const triggerDownload = () => {
    if (downloadProgress !== null) return;
    setDownloadProgress(0);

    const interval = setInterval(() => {
      setDownloadProgress((prev) => {
        if (prev === null) return 0;
        if (prev >= 100) {
          clearInterval(interval);
          // Trigger download completion
          setTimeout(() => setDownloadProgress(null), 1200);
          return 100;
        }
        return prev + 20;
      });
    }, 200);
  };

  const highGaps = gaps.filter(g => g.severity === "high" && g.status !== "Compliant").length;
  const mediumGaps = gaps.filter(g => g.severity === "medium" && g.status !== "Compliant").length;
  const compliantCount = gaps.filter(g => g.status === "Compliant").length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-card border border-border p-6 rounded flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono text-primary uppercase tracking-widest">
            Reasoning Agent: Quality & Compliance
          </span>
          <h2 className="text-2xl font-heading font-bold text-foreground flex items-center gap-2">
            <FileCheck className="w-6 h-6 text-primary" />
            <span>Compliance Audit Center</span>
          </h2>
          <p className="text-sm text-muted">
            Maps corporate operational SOPs against national guidelines (OISD, PESO, Factory Acts) to highlight gaps.
          </p>
        </div>

        {/* Generate Evidence Button */}
        <div>
          <button
            onClick={triggerDownload}
            disabled={downloadProgress !== null}
            className="bg-primary text-primary-foreground text-xs font-mono font-bold px-4 py-2.5 rounded hover:bg-primary/95 transition-all flex items-center gap-2 disabled:opacity-75 cursor-pointer"
          >
            {downloadProgress !== null ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>BUILDING PACKAGE ({downloadProgress}%)</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>GENERATE AUDIT PACKAGE</span>
              </>
            )}
          </button>
        </div>
      </div>

      {downloadProgress !== null && (
        <div className="bg-card border border-border/80 p-4 rounded text-xs font-mono animate-pulse text-muted flex flex-col gap-2">
          <span>Compiling drawing coordinates, inspection logs, and safety certifications...</span>
          <div className="w-full h-1 bg-accent rounded overflow-hidden">
            <div className="h-full bg-secondary" style={{ width: `${downloadProgress}%` }} />
          </div>
        </div>
      )}

      {/* Grid: Heatmap stats and Gap Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gap Severity Heatmap */}
        <div className="bg-card border border-border p-6 rounded space-y-4">
          <h3 className="font-heading font-bold text-sm text-foreground uppercase tracking-wide">
            Gap Severity Heatmap
          </h3>
          
          <div className="grid grid-cols-3 gap-3 text-center">
            {/* High Severity */}
            <div className="bg-destructive/5 border border-destructive/20 p-4 rounded flex flex-col items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-destructive mb-1" />
              <span className="text-[10px] font-mono text-muted uppercase">CRITICAL</span>
              <span className="text-2xl font-mono font-bold text-destructive mt-1">
                {highGaps}
              </span>
            </div>

            {/* Medium Severity */}
            <div className="bg-primary/5 border border-primary/20 p-4 rounded flex flex-col items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-primary mb-1" />
              <span className="text-[10px] font-mono text-muted uppercase">MEDIUM</span>
              <span className="text-2xl font-mono font-bold text-primary mt-1">
                {mediumGaps}
              </span>
            </div>

            {/* Compliant Count */}
            <div className="bg-success/5 border border-success/20 p-4 rounded flex flex-col items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-success mb-1" />
              <span className="text-[10px] font-mono text-muted uppercase">VERIFIED</span>
              <span className="text-2xl font-mono font-bold text-success mt-1">
                {compliantCount}
              </span>
            </div>
          </div>

          <div className="p-4 bg-background/50 border border-border rounded text-xs space-y-2 leading-relaxed">
            <div className="flex items-center gap-1.5 font-semibold text-foreground">
              <span>Auditing Core Substrates:</span>
            </div>
            <p className="text-muted">
              The agent continuously checks procedures (SOPs), casting reports, and drawings. 
              Any mismatch immediately places the edge relationship into the Knowledge Graph and raises warning logs.
            </p>
          </div>
        </div>

        {/* Gap Matrix Table */}
        <div className="lg:col-span-2 bg-card border border-border p-6 rounded space-y-4">
          <h3 className="font-heading font-bold text-sm text-foreground uppercase tracking-wide">
            SOP Procedure Mappings & Audit Matrix
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead>
                <tr className="border-b border-border text-muted font-mono uppercase tracking-wider text-[10px]">
                  <th className="pb-3 pr-2">Regulation / Clause</th>
                  <th className="pb-3 pr-2">Audited File</th>
                  <th className="pb-3 pr-2">Category</th>
                  <th className="pb-3 pr-2">Severity</th>
                  <th className="pb-3 pr-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {gaps.map((gap) => (
                  <tr key={gap.id} className="hover:bg-accent/20 transition-colors">
                    <td className="py-3.5 pr-2 font-mono font-semibold text-foreground">
                      {gap.regulation}
                    </td>
                    <td className="py-3.5 pr-2 text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                        {gap.target}
                      </span>
                    </td>
                    <td className="py-3.5 pr-2 text-muted">
                      {gap.category}
                    </td>
                    <td className="py-3.5 pr-2">
                      <span className={`px-1.5 py-0.5 font-mono text-[9px] font-bold rounded ${
                        gap.severity === "high"
                          ? "bg-destructive/15 text-destructive"
                          : "bg-primary/15 text-primary"
                      }`}>
                        {gap.severity.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 pr-2">
                      <span className={`font-mono text-[10px] font-bold ${
                        gap.status === "Compliant" ? "text-success" : "text-destructive animate-pulse"
                      }`}>
                        {gap.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
