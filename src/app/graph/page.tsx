"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  Edge,
  Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useApp } from "@/context/AppContext";
import CustomNode from "@/components/CustomNode";
import { GitMerge, Network, Filter, Bookmark, FileText } from "lucide-react";
import ConfidenceMeter from "@/components/ConfidenceMeter";

const nodeTypes = {
  custom: CustomNode,
};

export default function GraphExplorer() {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedNode, setSelectedNode] = useState<any | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const [rawNodes, setRawNodes] = useState<Node[]>([]);
  const [rawEdges, setRawEdges] = useState<Edge[]>([]);

  // Coordinates mapping
  const basePositions: Record<string, { x: number; y: number }> = {
    "PID-101-FW.json": { x: 50, y: 50 },
    "WO-2026-9882.json": { x: 50, y: 170 },
    "WO-2026-9883.json": { x: 50, y: 290 },
    "SOP-PMP-START.json": { x: 50, y: 410 },
    "INS-2026-04.json": { x: 50, y: 530 },
    "OISD-STD-118.json": { x: 50, y: 650 },
    "variant-pid": { x: 300, y: 50 },
    "variant-sap": { x: 300, y: 170 },
    "variant-sop": { x: 300, y: 410 },
    "variant-ins": { x: 300, y: 530 },
    "OISD-STD-118-C4.2": { x: 300, y: 650 },
    "PMP-101": { x: 600, y: 290 },
    "INCIDENT-2019-A114": { x: 850, y: 290 },
  };

  const fetchGraphData = useCallback(async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/graph");
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      
      const formattedNodes = data.nodes.map((n: any) => ({
        ...n,
        position: basePositions[n.id] || n.position,
      }));
      
      setRawNodes(formattedNodes);
      setRawEdges(data.edges);
      
      // Apply filters
      applyFilter(formattedNodes, data.edges, activeFilter);
    } catch (e) {
      // High-fidelity fallback graph simulation data
      const mockNodes: Node[] = [
        { id: "PID-101-FW.json", type: "custom", position: basePositions["PID-101-FW.json"], data: { label: "Feedwater Loop P&ID Drawing", type: "document", confidence: 1.0, metadata: { doc_type: "P&ID Drawing" } } },
        { id: "WO-2026-9882.json", type: "custom", position: basePositions["WO-2026-9882.json"], data: { label: "SAP Work Order - Vibration Anomaly", type: "document", confidence: 1.0, metadata: { doc_type: "Maintenance Order" } } },
        { id: "WO-2026-9883.json", type: "custom", position: basePositions["WO-2026-9883.json"], data: { label: "SAP Work Order - Seal Replacement", type: "document", confidence: 1.0, metadata: { doc_type: "Maintenance Order" } } },
        { id: "SOP-PMP-START.json", type: "custom", position: basePositions["SOP-PMP-START.json"], data: { label: "SOP - Feedwater Pump Startup", type: "document", confidence: 1.0, metadata: { doc_type: "Standard Operating Procedure" } } },
        { id: "INS-2026-04.json", type: "custom", position: basePositions["INS-2026-04.json"], data: { label: "Inspection Report - Casting Shell", type: "document", confidence: 1.0, metadata: { doc_type: "Inspection Report" } } },
        { id: "OISD-STD-118.json", type: "custom", position: basePositions["OISD-STD-118.json"], data: { label: "OISD Standard 118 Safety", type: "document", confidence: 1.0, metadata: { doc_type: "Regulatory Compliance Standard" } } },
        { id: "variant-pid", type: "custom", position: basePositions["variant-pid"], data: { label: "PMP-101", type: "variant", confidence: 0.98, metadata: { text: "Feedwater pump drawing tag", bbox: "[120, 45, 240, 90]", source: "PID-101-FW.json" } } },
        { id: "variant-sap", type: "custom", position: basePositions["variant-sap"], data: { label: "FL 1000-PMP-A101", type: "variant", confidence: 0.85, metadata: { text: "SAP Work Order functional location", bbox: "[20, 200, 300, 230]", source: "WO-2026-9882.json" } } },
        { id: "variant-sop", type: "custom", position: basePositions["variant-sop"], data: { label: "feedwater pump near east wall", type: "variant", confidence: 0.76, metadata: { text: "Operations SOP description", bbox: "[340, 110, 520, 160]", source: "SOP-PMP-START.json" } } },
        { id: "variant-ins", type: "custom", position: basePositions["variant-ins"], data: { label: "Pump #1, Building 3", type: "variant", confidence: 0.62, metadata: { text: "QA Thickness Inspection name", bbox: "[450, 80, 520, 140]", source: "INS-2026-04.json" } } },
        { id: "OISD-STD-118-C4.2", type: "custom", position: basePositions["OISD-STD-118-C4.2"], data: { label: "OISD Section 4.2 Isolation", type: "regulation", confidence: 1.0, metadata: { clause: "Section 4.2" } } },
        { id: "PMP-101", type: "custom", position: basePositions["PMP-101"], data: { label: "Feedwater Pump A101 (Primary)", type: "asset", confidence: 1.0, metadata: { location: "Building 3, East Wall", status: "degraded" } } },
        { id: "INCIDENT-2019-A114", type: "custom", position: basePositions["INCIDENT-2019-A114"], data: { label: "2019 Rotor Shear Incident #A-114", type: "incident", confidence: 1.0, metadata: { cause: "Torque sequence misalignment" } } }
      ];

      const mockEdges: Edge[] = [
        { id: "e-1", source: "PID-101-FW.json", target: "variant-pid", label: "contains", animated: false },
        { id: "e-2", source: "WO-2026-9882.json", target: "variant-sap", label: "contains", animated: false },
        { id: "e-3", source: "SOP-PMP-START.json", target: "variant-sop", label: "contains", animated: false },
        { id: "e-4", source: "INS-2026-04.json", target: "variant-ins", label: "contains", animated: false },
        { id: "e-5", source: "OISD-STD-118.json", target: "OISD-STD-118-C4.2", label: "defines", animated: false },
        { id: "e-6", source: "variant-pid", target: "PMP-101", label: "resolves_to", animated: true, style: { stroke: "#33C9C9", strokeWidth: 2 } },
        { id: "e-7", source: "variant-sap", target: "PMP-101", label: "resolves_to", animated: true, style: { stroke: "#33C9C9", strokeWidth: 2 } },
        { id: "e-8", source: "variant-sop", target: "PMP-101", label: "resolves_to", animated: true, style: { stroke: "#33C9C9", strokeWidth: 2 } },
        { id: "e-9", source: "variant-ins", target: "PMP-101", label: "resolves_to", animated: true, style: { stroke: "#33C9C9", strokeWidth: 2 } },
        { id: "e-10", source: "SOP-PMP-START.json", target: "OISD-STD-118-C4.2", label: "non_compliant", animated: true, style: { stroke: "#E24B4B", strokeWidth: 1.5 } },
        { id: "e-11", source: "INCIDENT-2019-A114", target: "PMP-101", label: "history_match", animated: false, style: { stroke: "#8A97A8" } }
      ];

      setRawNodes(mockNodes);
      setRawEdges(mockEdges);
      applyFilter(mockNodes, mockEdges, activeFilter);
    }
  }, [activeFilter]);

  useEffect(() => {
    fetchGraphData();
  }, [fetchGraphData]);

  const applyFilter = (allNodes: Node[], allEdges: Edge[], filter: string) => {
    if (filter === "all") {
      setNodes(allNodes);
      setEdges(allEdges);
      return;
    }

    const filteredNodes = allNodes.filter((n) => n.data.type === filter);
    const nodeIds = new Set(filteredNodes.map((n) => n.id));
    const filteredEdges = allEdges.filter((e) => nodeIds.has(e.source) || nodeIds.has(e.target));
    
    // Add linked document/asset nodes so the edges don't point to nowhere!
    const linkedNodeIds = new Set<string>();
    filteredEdges.forEach((e) => {
      linkedNodeIds.add(e.source);
      linkedNodeIds.add(e.target);
    });

    const displayNodes = allNodes.filter((n) => nodeIds.has(n.id) || linkedNodeIds.has(n.id));

    setNodes(displayNodes);
    setEdges(filteredEdges);
  };

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter);
    applyFilter(rawNodes, rawEdges, filter);
  };

  // Node Selection Listener
  const onNodeClick = (_: any, node: Node) => {
    setSelectedNode(node);
  };

  // Signature Moment #2: Asset Resolution Animation
  const triggerResolutionAnimation = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setSelectedNode(null);

    const targetPos = basePositions["PMP-101"]; // { x: 600, y: 290 }
    const variants = ["variant-pid", "variant-sap", "variant-sop", "variant-ins"];

    // Phase 1: Collapse variant nodes into the PMP-101 node position
    setNodes((prevNodes) =>
      prevNodes.map((n) => {
        if (variants.includes(n.id)) {
          return {
            ...n,
            position: { x: targetPos.x - 100, y: targetPos.y }, // Collapse slightly to the left of target
          };
        }
        return n;
      })
    );

    // Phase 2: After 2 seconds, restore them to their normal column layout
    setTimeout(() => {
      setNodes((prevNodes) =>
        prevNodes.map((n) => {
          if (variants.includes(n.id)) {
            return {
              ...n,
              position: basePositions[n.id],
            };
          }
          return n;
        })
      );
      setIsAnimating(false);
    }, 2200);
  };

  return (
    <div className="flex gap-6 h-[calc(100vh-88px)] max-w-7xl mx-auto overflow-hidden">
      {/* Graph Area */}
      <div className="flex-1 bg-card border border-border rounded flex flex-col overflow-hidden relative h-full">
        {/* Controls Overlay */}
        <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2.5">
          {/* Node Filter Buttons */}
          <div className="bg-background/95 border border-border/80 px-2 py-1.5 rounded flex items-center gap-1.5 shadow-md">
            <Filter className="w-3.5 h-3.5 text-muted" />
            <button
              onClick={() => handleFilterChange("all")}
              className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold cursor-pointer ${
                activeFilter === "all" ? "bg-primary text-primary-foreground" : "text-muted hover:text-foreground"
              }`}
            >
              All
            </button>
            <button
              onClick={() => handleFilterChange("document")}
              className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold cursor-pointer ${
                activeFilter === "document" ? "bg-primary text-primary-foreground" : "text-muted hover:text-foreground"
              }`}
            >
              Docs
            </button>
            <button
              onClick={() => handleFilterChange("variant")}
              className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold cursor-pointer ${
                activeFilter === "variant" ? "bg-primary text-primary-foreground" : "text-muted hover:text-foreground"
              }`}
            >
              Variants
            </button>
            <button
              onClick={() => handleFilterChange("asset")}
              className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold cursor-pointer ${
                activeFilter === "asset" ? "bg-primary text-primary-foreground" : "text-muted hover:text-foreground"
              }`}
            >
              Assets
            </button>
          </div>

          {/* Trigger Animation Button */}
          <button
            onClick={triggerResolutionAnimation}
            disabled={isAnimating}
            className="bg-secondary/15 hover:bg-secondary/25 border border-secondary text-secondary hover:text-secondary-foreground text-xs font-mono font-bold px-3 py-1.5 rounded shadow-md flex items-center gap-1.5 disabled:opacity-50 cursor-pointer transition-colors"
          >
            <GitMerge className={`w-3.5 h-3.5 ${isAnimating ? "animate-spin" : ""}`} />
            <span>
              {isAnimating ? "RESOLVING TAGS..." : "ANIMATE ENTITY RESOLUTION"}
            </span>
          </button>
        </div>

        {/* React Flow Canvas */}
        <div className="flex-1 h-full w-full">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            minZoom={0.5}
            maxZoom={1.5}
          >
            <Controls className="!bg-background !border-border !text-foreground !fill-foreground" />
            <Background color="#1A2432" gap={16} size={1} />
          </ReactFlow>
        </div>
      </div>

      {/* Right Drawer: Provenance details */}
      {selectedNode && (
        <div className="w-80 bg-card border border-border rounded p-5 flex flex-col h-full overflow-hidden animate-slide-in">
          <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
            <h3 className="font-heading font-bold text-sm text-foreground flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-secondary" />
              <span>Entity Details</span>
            </h3>
            <button
              onClick={() => setSelectedNode(null)}
              className="text-xs font-mono hover:text-foreground text-muted bg-accent px-1.5 py-0.5 rounded border border-border cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto">
            {/* Header info */}
            <div>
              <span className="text-[10px] font-mono uppercase text-primary">
                Node Type: {selectedNode.data.type}
              </span>
              <h4 className="text-sm font-heading font-bold text-foreground mt-1">
                {selectedNode.data.label}
              </h4>
            </div>

            {/* Metadata Fields depending on Type */}
            {selectedNode.data.type === "asset" && (
              <div className="p-3 bg-background/50 rounded border border-border space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted font-mono">Location:</span>
                  <span className="text-foreground">{selectedNode.data.metadata.location}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted font-mono">Asset Status:</span>
                  <span className="text-destructive font-bold uppercase">{selectedNode.data.metadata.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted font-mono">Criticality:</span>
                  <span className="text-primary font-bold uppercase">{selectedNode.data.metadata.criticality}</span>
                </div>
              </div>
            )}

            {selectedNode.data.type === "document" && (
              <div className="p-3 bg-background/50 rounded border border-border space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted font-mono">Doc Type:</span>
                  <span className="text-foreground font-semibold">{selectedNode.data.metadata.doc_type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted font-mono">As of Date:</span>
                  <span className="text-foreground">{selectedNode.data.metadata.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted font-mono">Author:</span>
                  <span className="text-foreground">{selectedNode.data.metadata.author || "System"}</span>
                </div>
              </div>
            )}

            {selectedNode.data.type === "variant" && (
              <div className="space-y-3">
                <div className="p-3 bg-background/50 rounded border border-border space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted font-mono">Extractor:</span>
                    <span className="text-foreground">Vision-LLM OCR</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted font-mono">Confidence:</span>
                    <ConfidenceMeter value={selectedNode.data.confidence} size={20} strokeWidth={2} showText={true} />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase text-muted">Provenance Text</span>
                  <div className="p-3 bg-accent/30 rounded border border-border text-xs italic text-muted-foreground">
                    "{selectedNode.data.metadata.text}"
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <div className="bg-background p-2 rounded border border-border text-center">
                    <span className="text-muted block">Doc Page</span>
                    <span className="text-foreground font-bold">{selectedNode.data.metadata.page}</span>
                  </div>
                  <div className="bg-background p-2 rounded border border-border text-center">
                    <span className="text-muted block">Bounding Box</span>
                    <span className="text-secondary font-bold">{selectedNode.data.metadata.bbox}</span>
                  </div>
                </div>
              </div>
            )}

            {selectedNode.data.type === "regulation" && (
              <div className="p-3 bg-background/50 rounded border border-border space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted font-mono">Clause ID:</span>
                  <span className="text-foreground font-semibold">{selectedNode.data.metadata.clause}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted font-mono">Source Reg:</span>
                  <span className="text-foreground">{selectedNode.data.metadata.doc_source}</span>
                </div>
              </div>
            )}

            {selectedNode.data.type === "incident" && (
              <div className="p-3 bg-background/50 rounded border border-border space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted font-mono">Date:</span>
                  <span className="text-foreground">{selectedNode.data.metadata.date}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-muted font-mono">Determined Cause:</span>
                  <span className="text-foreground bg-accent/40 p-2 rounded border border-border leading-relaxed mt-1">
                    {selectedNode.data.metadata.cause}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
