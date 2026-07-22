"use client";

import React, { memo } from "react";
import { Handle, Position } from "@xyflow/react";
import { FileText, Wrench, ShieldAlert, AlertOctagon, HelpCircle } from "lucide-react";

interface NodeData {
  label: string;
  type: "document" | "asset" | "variant" | "regulation" | "incident";
  status?: string;
  confidence: number;
  metadata?: any;
}

function CustomNode({ data }: { data: NodeData }) {
  const nodeType = data.type;
  
  // Style config based on node type
  let borderStyle = "border-muted/40";
  let bgStyle = "bg-card";
  let Icon = HelpCircle;
  let iconColor = "text-muted";

  if (nodeType === "document") {
    borderStyle = "border-border hover:border-muted";
    bgStyle = "bg-[#111823]";
    Icon = FileText;
    iconColor = "text-muted-foreground";
  } else if (nodeType === "asset") {
    borderStyle = "border-primary/50 hover:border-primary bg-primary/5";
    bgStyle = "bg-[#1C201A]";
    Icon = Wrench;
    iconColor = "text-primary";
  } else if (nodeType === "variant") {
    borderStyle = "border-secondary/50 hover:border-secondary bg-secondary/5";
    bgStyle = "bg-[#102226]";
    Icon = HelpCircle;
    iconColor = "text-secondary";
  } else if (nodeType === "regulation") {
    borderStyle = "border-destructive/40 hover:border-destructive bg-destructive/5";
    bgStyle = "bg-[#251A1D]";
    Icon = ShieldAlert;
    iconColor = "text-destructive";
  } else if (nodeType === "incident") {
    borderStyle = "border-destructive/60 hover:border-destructive bg-destructive/10 animate-pulse";
    bgStyle = "bg-[#2A1719]";
    Icon = AlertOctagon;
    iconColor = "text-destructive";
  }

  const confidencePercent = Math.round(data.confidence * 100);

  return (
    <div className={`px-4 py-3 rounded border ${borderStyle} ${bgStyle} shadow-lg text-left max-w-xs font-sans transition-all duration-300`}>
      {/* Handles for React Flow lines */}
      <Handle type="target" position={Position.Left} className="w-1.5 h-1.5 bg-border rounded-full" />
      
      <div className="flex items-start gap-2.5">
        {/* Node Icon */}
        <div className="mt-0.5">
          <Icon className={`w-4 h-4 ${iconColor}`} />
        </div>
        
        {/* Node Labels */}
        <div className="flex-1 min-w-0">
          <div className="text-[9px] font-mono uppercase tracking-wider text-muted/80 leading-none mb-1">
            {nodeType}
          </div>
          <h4 className="text-xs font-bold text-foreground truncate">
            {data.label}
          </h4>
          {data.metadata?.doc_type && (
            <span className="text-[8px] font-mono text-muted leading-tight mt-0.5 block truncate">
              {data.metadata.doc_type}
            </span>
          )}
        </div>

        {/* Mini Confidence Badge */}
        {nodeType !== "document" && (
          <span className={`text-[8px] font-mono font-bold px-1 py-0.2 rounded ${
            data.confidence >= 0.8 
              ? "bg-success/15 text-success border border-success/20" 
              : data.confidence >= 0.6 
              ? "bg-primary/15 text-primary border border-primary/20" 
              : "bg-destructive/15 text-destructive border border-destructive/20"
          }`}>
            {confidencePercent}%
          </span>
        )}
      </div>

      <Handle type="source" position={Position.Right} className="w-1.5 h-1.5 bg-border rounded-full" />
    </div>
  );
}

export default memo(CustomNode);
