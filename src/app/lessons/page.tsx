"use client";

import React, { useState, useEffect } from "react";
import { ShieldAlert, AlertTriangle, AlertCircle, Compass, HelpCircle } from "lucide-react";

interface FailureAlarm {
  id: string;
  timestamp: string;
  severity: "critical" | "warning";
  asset: string;
  signature: string;
  matches: string[];
  explainability: string;
}

export default function LessonsLearned() {
  const [alarms, setAlarms] = useState<FailureAlarm[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeAlarmIndex, setActiveAlarmIndex] = useState<number>(0);

  const fetchLessonsData = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/api/lessons");
      if (!response.ok) throw new Error("API error");
      const data = await response.json();
      setAlarms(data.activeAlarms);
    } catch (e) {
      // High-fidelity fallback simulation
      setTimeout(() => {
        setAlarms([
          {
            id: "alarm-1",
            timestamp: "2026-07-22 09:12:00",
            severity: "critical",
            asset: "PMP-101",
            signature: "Torque sequence / cyclical bearing vibration pattern matching incident #A-114",
            matches: ["SAP WO-2026-9882 (Vibration)", "INS-2026-04 (Casting Thickness)"],
            explainability: "The combination of high casing vibrations (8.2 mm/s) and structural metal thinning in the casting (12.8mm) is lowering the mechanical natural resonant frequency of the assembly. If left running, shaft deflection will escalate, causing a mechanical shear event within 72 hours."
          }
        ]);
      }, 500);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLessonsData();
  }, []);

  const activeAlarm = alarms[activeAlarmIndex];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Panel */}
      <div className="bg-card border border-border p-6 rounded flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono text-primary uppercase tracking-widest">
            Reasoning Agent: Lessons Learned & Failure Intelligence
          </span>
          <h2 className="text-2xl font-heading font-bold text-foreground flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-primary" />
            <span>Failure Intelligence & Incident Clustering</span>
          </h2>
          <p className="text-sm text-muted">
            Performs proactive pushes by flagging recurring failure signatures forming across disparate doc logs.
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="bg-card border border-border p-12 text-center font-mono text-muted">
          Analyzing historical database clustering matrices...
        </div>
      )}

      {alarms.length > 0 && !isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Alarms & Explainability */}
          <div className="lg:col-span-2 space-y-6">
            {/* Active Alarm List */}
            <div className="bg-card border border-border p-6 rounded space-y-4">
              <h3 className="font-heading font-bold text-sm text-foreground uppercase tracking-wide">
                Active Recurrence Signatures Detected
              </h3>
              
              <div className="space-y-3">
                {alarms.map((alarm, idx) => (
                  <button
                    key={alarm.id}
                    onClick={() => setActiveAlarmIndex(idx)}
                    className={`w-full text-left p-4 rounded border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors cursor-pointer ${
                      idx === activeAlarmIndex
                        ? "bg-destructive/10 border-destructive"
                        : "bg-background border-border hover:bg-accent/40"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-destructive animate-pulse" />
                        <span className="text-[10px] font-mono text-muted">{alarm.timestamp}</span>
                      </div>
                      <h4 className="text-xs font-bold text-foreground mt-1.5 font-heading">
                        {alarm.signature}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[10px] font-mono text-muted">Target Asset:</span>
                      <span className="text-xs font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded">
                        {alarm.asset}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Explainability Panel */}
            {activeAlarm && (
              <div className="bg-card border border-border p-6 rounded space-y-4">
                <h3 className="font-heading font-bold text-sm text-foreground uppercase tracking-wide flex items-center gap-2">
                  <HelpCircle className="w-4.5 h-4.5 text-secondary" />
                  <span>Explainability & Risk Analysis</span>
                </h3>
                
                <div className="p-4 bg-accent/40 rounded border border-border space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-muted">Risk Signature Trigger:</span>
                    <span className="text-[10px] font-mono font-bold text-destructive uppercase">CRITICAL PATH RISK</span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground font-sans">
                    {activeAlarm.explainability}
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <span className="text-[10px] font-mono uppercase text-muted block">
                    Synthesized Substrate Evidence Matches:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono">
                    {activeAlarm.matches.map((m, mIdx) => (
                      <div key={mIdx} className="bg-background border border-border p-2.5 rounded text-secondary flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate">{m}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Incident Clustering simulator */}
          <div className="bg-card border border-border p-5 rounded space-y-4 flex flex-col h-full">
            <h3 className="font-heading font-bold text-sm text-foreground border-b border-border pb-3">
              Incident Cluster Matrix
            </h3>
            
            <p className="text-[11px] text-muted leading-relaxed">
              Fuzzy failure clustering is grouped in an in-memory space. 
              The red indicator represents our current active PMP-101 vibration anomaly.
            </p>

            {/* Visual simulation of clustering chart */}
            <div className="flex-1 min-h-[220px] bg-background/50 rounded border border-border/80 p-4 relative flex items-center justify-center">
              <div className="absolute inset-4 border border-dashed border-border/40 flex flex-col justify-between p-2">
                <div className="flex justify-between text-[8px] font-mono text-muted-foreground">
                  <span>Frequency Resonance</span>
                  <span>High Spikes</span>
                </div>
                <div className="flex justify-between text-[8px] font-mono text-muted-foreground">
                  <span>Alignment Dev</span>
                  <span>Casing Corrosion</span>
                </div>
              </div>

              {/* Mock incident clusters as dots */}
              <div className="w-4 h-4 rounded-full bg-secondary/20 border border-secondary absolute" style={{ top: "30%", left: "40%" }} />
              <div className="w-3 h-3 rounded-full bg-secondary/20 border border-secondary absolute" style={{ top: "35%", left: "32%" }} />
              
              <div className="w-3 h-3 rounded-full bg-success/20 border border-success absolute" style={{ top: "70%", left: "75%" }} />
              <div className="w-4 h-4 rounded-full bg-success/20 border border-success absolute" style={{ top: "75%", left: "70%" }} />

              {/* Critical active mismatch cluster */}
              <div className="w-6 h-6 rounded-full bg-destructive/20 border border-destructive absolute animate-pulse flex items-center justify-center" style={{ top: "25%", left: "20%" }}>
                <span className="w-2.5 h-2.5 rounded-full bg-destructive" />
              </div>
              <div className="text-[9px] font-mono text-destructive absolute font-bold" style={{ top: "18%", left: "20%" }}>
                ACTIVE PMP-101
              </div>

              <div className="absolute bottom-2 text-[9px] font-mono text-muted italic">
                Dimension Space: [Cyclical Vibration vs. Shell Rigidity]
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
