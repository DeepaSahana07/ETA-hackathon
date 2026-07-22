"use client";

import React, { useState, useEffect } from "react";
import { Wrench, AlertTriangle, Play, CheckCircle, FileText, ChevronRight, CornerDownRight } from "lucide-react";
import ConfidenceMeter from "@/components/ConfidenceMeter";

interface EvidenceStep {
  step: number;
  title: string;
  description: string;
  source: string;
  page: number;
  bbox: string;
  status: "warning" | "info" | "critical";
}

interface RcaResult {
  assetTag: string;
  assetLabel: string;
  primarySymptom: string;
  confidence: number;
  rootCause: string;
  evidenceTrail: EvidenceStep[];
  recommendedAction: string;
}

export default function RcaIntelligence() {
  const [tagInput, setTagInput] = useState("PMP-101");
  const [rcaResult, setRcaResult] = useState<RcaResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  const fetchRcaData = async (assetTag: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/rca?q=${assetTag}`);
      if (!response.ok) throw new Error("API error");
      const data = await response.json();
      setRcaResult(data);
    } catch (e) {
      // High-fidelity local fallback simulation
      setTimeout(() => {
        setRcaResult({
          assetTag: "PMP-101",
          assetLabel: "Boiler Feedwater Pump (PMP-101)",
          primarySymptom: "Bearing vibration exceeding allowable threshold (8.2 mm/s)",
          confidence: 0.89,
          rootCause: "Shaft misalignment and casing tension warping, aggravated by localized shell corrosion thickness degradation.",
          evidenceTrail: [
            {
              step: 1,
              title: "Symptom Identified",
              description: "Vibration levels on bearing housing reached 8.2 mm/s on Functional Location 1000-PMP-A101.",
              source: "WO-2026-9882.json",
              page: 1,
              bbox: "[20, 200, 300, 230]",
              status: "warning"
            },
            {
              step: 2,
              title: "Historical Incident Correlation",
              description: "Cross-correlation with incident database flags rotor shear #A-114 from 2019. The event occurred under similar vibration thresholds and was traced back to torque sequence casing misalignment.",
              source: "INCIDENT-2019-A114",
              page: 1,
              bbox: "[0, 0, 0, 0]",
              status: "warning"
            },
            {
              step: 3,
              title: "OEM Manual Specification Review",
              description: "Boiler Feed Pump OEM technical manual specifies maximum continuous vibration threshold of 2.5 mm/s. Bolts must be torqued in a diagonal criss-cross pattern to exactly 140 Nm to prevent casing tension warping.",
              source: "PID-101-FW.json",
              page: 1,
              bbox: "[120, 45, 240, 90]",
              status: "info"
            },
            {
              step: 4,
              title: "Work Order Secondary Failure",
              description: "SAP registers a subsequent mechanical seal leakage (WO-2026-9883) on the feedwater line. This confirms that structural casing tension is causing shafts to deflect, damaging the elastomer seals.",
              source: "WO-2026-9883.json",
              page: 1,
              bbox: "[15, 80, 290, 110]",
              status: "warning"
            },
            {
              step: 5,
              title: "Corrosion & Shell Degradation",
              description: "QA NDT report INS-2026-04 indicates pump shell casing is corroded down to 12.8mm, which reduces structural rigidity and lowers the casing's natural resonant frequency, amplifying misalignment vibration.",
              source: "INS-2026-04.json",
              page: 2,
              bbox: "[450, 80, 520, 140]",
              status: "critical"
            }
          ],
          recommendedAction: "1. Initiate immediate shutdown of Feedwater Pump A101.\n2. Perform laser alignment verification on the pump shaft.\n3. Replace elastomer components of the mechanical seal (ref: WO-2026-9883).\n4. Torque casing bolts strictly in diagonal sequence to 140 Nm to eliminate tension warping.\n5. Apply epoxy reinforcement or schedule shell sleeve casing replacement due to corrosion structural degradation (ref: INS-2026-04)."
        });
      }, 600);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRcaData("PMP-101");
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRcaData(tagInput);
  };

  const activeStep = rcaResult?.evidenceTrail[activeStepIndex];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Panel */}
      <div className="bg-card border border-border p-6 rounded flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono text-primary uppercase tracking-widest">
            Reasoning Agent: Maintenance & Failure RCA
          </span>
          <h2 className="text-2xl font-heading font-bold text-foreground flex items-center gap-2">
            <Wrench className="w-6 h-6 text-primary" />
            <span>Root Cause Diagnostics</span>
          </h2>
          <p className="text-sm text-muted">
            Fuses OEM manuals, work orders, and sensor readings to trace mechanical failure chains backward.
          </p>
        </div>

        {/* Search / Run Form */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            placeholder="Asset Tag (e.g., PMP-101)..."
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            className="bg-input border border-border rounded px-4 py-2 text-xs font-mono text-foreground focus:outline-none focus:border-primary placeholder-muted w-44"
          />
          <button
            type="submit"
            disabled={isLoading || !tagInput.trim()}
            className="bg-primary text-primary-foreground text-xs font-mono font-bold px-4 py-2 rounded hover:bg-primary/95 transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>TRACE FAILURE</span>
          </button>
        </form>
      </div>

      {isLoading && (
        <div className="bg-card border border-border p-12 rounded text-center font-mono text-muted space-y-4">
          <div className="inline-block w-8 h-8 rounded-full border-4 border-dashed border-primary animate-spin" />
          <p>Running failure-chain recursion analysis. Correlating work orders with historical templates...</p>
        </div>
      )}

      {rcaResult && !isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Columns: Failure Chain Stepper & Summary */}
          <div className="lg:col-span-2 space-y-6">
            {/* Asset Diagnosis Summary */}
            <div className="bg-card border border-border p-6 rounded space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div>
                  <h3 className="text-base font-heading font-bold text-foreground">
                    {rcaResult.assetLabel}
                  </h3>
                  <span className="text-[10px] font-mono text-muted uppercase">
                    Primary Symptom: {rcaResult.primarySymptom}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-muted">Diagnosis Confidence:</span>
                  <ConfidenceMeter value={rcaResult.confidence} size={28} strokeWidth={2.5} showText={true} />
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase text-primary">Root Cause Conclusion</span>
                <p className="text-sm font-semibold text-foreground bg-accent/30 p-3.5 rounded border border-border/80 border-l-4 border-destructive leading-relaxed">
                  {rcaResult.rootCause}
                </p>
              </div>
            </div>

            {/* RCA Evidence Trail Horizontal Timeline Stepper */}
            <div className="bg-card border border-border p-6 rounded space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold text-sm text-foreground uppercase tracking-wide">
                  RCA Evidence Chain Walkthrough
                </h3>
                <span className="text-[10px] font-mono text-muted">Click steps to inspect details</span>
              </div>

              {/* Horizontal Stepper Graphic */}
              <div className="relative flex items-center justify-between">
                {/* Horizontal line connector */}
                <div className="absolute left-0 right-0 h-0.5 bg-border z-0" />

                {rcaResult.evidenceTrail.map((step, idx) => {
                  const isActive = idx === activeStepIndex;
                  return (
                    <button
                      key={step.step}
                      onClick={() => setActiveStepIndex(idx)}
                      className={`relative z-10 w-8 h-8 rounded-full border font-mono text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                        isActive
                          ? "bg-primary text-primary-foreground border-primary scale-110 shadow-lg ring-4 ring-primary/25"
                          : step.status === "critical"
                          ? "bg-destructive/15 border-destructive text-destructive hover:bg-destructive/25"
                          : step.status === "warning"
                          ? "bg-primary/10 border-primary/40 text-primary hover:bg-primary/20"
                          : "bg-accent border-border text-muted hover:bg-border/60"
                      }`}
                    >
                      {step.step}
                    </button>
                  );
                })}
              </div>

              {/* Active Step Panel */}
              {activeStep && (
                <div className="bg-accent/40 rounded border border-border p-5 space-y-3 animate-slide-in">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono bg-primary/10 text-primary px-2 py-0.5 rounded border border-primary/20">
                      STEP {activeStep.step}: {activeStep.title}
                    </span>
                    <span className="text-[10px] font-mono text-muted flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-secondary" />
                      {activeStep.source}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground">
                    {activeStep.description}
                  </p>
                </div>
              )}
            </div>

            {/* Recommended Action Plan */}
            <div className="bg-card border border-border p-6 rounded space-y-4">
              <h3 className="font-heading font-bold text-sm text-foreground uppercase tracking-wide flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-success" />
                <span>Prescriptive Actions</span>
              </h3>
              <div className="bg-background/40 rounded border border-border p-4">
                <pre className="font-mono text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed">
                  {rcaResult.recommendedAction}
                </pre>
              </div>
            </div>
          </div>

          {/* Right Column: Source Document Highlight View */}
          <div className="bg-card border border-border p-5 rounded space-y-4 flex flex-col h-full">
            <h3 className="font-heading font-bold text-sm text-foreground border-b border-border pb-3">
              Step Context & Provenance
            </h3>

            {activeStep ? (
              <div className="space-y-4 flex-1 overflow-y-auto">
                <div className="p-3 bg-background/50 rounded border border-border space-y-1">
                  <span className="text-[9px] font-mono text-muted uppercase">Source Document</span>
                  <div className="text-xs font-bold text-foreground truncate">{activeStep.source}</div>
                  <div className="text-[10px] font-mono text-secondary">Page: {activeStep.page}</div>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-muted uppercase">Source Extraction</span>
                  <div className="p-3.5 bg-accent/40 rounded border border-border text-xs leading-relaxed italic border-l-2 border-secondary text-muted-foreground">
                    "{activeStep.description}"
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-muted uppercase">Bounding Box</span>
                  <div className="p-2.5 bg-background border border-border rounded font-mono text-[10px] text-secondary">
                    {activeStep.bbox}
                  </div>
                </div>

                {/* Micro page simulator */}
                <div className="p-4 bg-background/40 border border-border rounded text-center">
                  <div className="w-full h-32 bg-accent/40 rounded border border-border relative overflow-hidden flex items-center justify-center">
                    <div className="absolute inset-4 border border-dashed border-border/80 flex items-center justify-center text-[10px] font-mono text-muted">
                      [Document Visual]
                    </div>
                    {activeStep.bbox !== "[0, 0, 0, 0]" && (
                      <div
                        className="absolute border border-destructive bg-destructive/10 text-[9px] font-mono font-bold text-destructive px-1 rounded flex items-center justify-center animate-pulse"
                        style={{
                          left: "25%",
                          top: "20%",
                          width: "50%",
                          height: "30%"
                        }}
                      >
                        BBOX
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs font-mono text-muted text-center py-10">
                Select a step on the timeline to inspect metadata.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
