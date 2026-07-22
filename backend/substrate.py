import networkx as nx
import re
from typing import List, Dict, Any, Optional

class KnowledgeSubstrate:
    def __init__(self):
        self.graph = nx.DiGraph()
        self.documents = {}
        self.initialize_mock_data()

    def initialize_mock_data(self):
        # 1. Register Mock Documents with metadata
        self.documents = {
            "PID-101-FW.json": {
                "title": "Feedwater Loop P&ID Drawing",
                "type": "P&ID Drawing",
                "date": "2021-04-12",
                "author": "Engineering Dept",
                "summary": "Process and Instrumentation diagram representing the primary feedwater pipeline, including feed pumps, safety shutoffs, bypass lines, and pressure gauges.",
                "pages": 1,
            },
            "WO-2026-9882.json": {
                "title": "SAP Work Order - Bearings Vibration Anomaly",
                "type": "Maintenance Order",
                "date": "2026-07-15",
                "author": "SAP PM System",
                "summary": "Work order reporting a high-frequency vibration spike exceeding 8.2 mm/s on pump bearing housing. Scheduled for inspection.",
                "pages": 1,
            },
            "WO-2026-9883.json": {
                "title": "SAP Work Order - Mechanical Seal Replacements",
                "type": "Maintenance Order",
                "date": "2026-07-18",
                "author": "SAP PM System",
                "summary": "Work order reporting mechanical seal leak on feedwater pipeline. Scheduled seal replacement and alignment verification.",
                "pages": 1,
            },
            "SOP-PMP-START.json": {
                "title": "SOP - Feedwater Pump Startup & Shutdown Procedures",
                "type": "Standard Operating Procedure",
                "date": "2024-01-10",
                "author": "Operations Supervisor",
                "summary": "Procedural compliance checklist for isolated startup of the primary feedwater pump. Details manual alignment and startup checklists.",
                "pages": 3,
            },
            "OISD-STD-118.json": {
                "title": "OISD Standard 118 - Safety in Pumps & Compressors",
                "type": "Regulatory Compliance Standard",
                "date": "2020-08-01",
                "author": "Oil Industry Safety Directorate",
                "summary": "Safety procedures and auditing checklists for pressure relief, isolation valves, and double-seal specifications on industrial liquid pumps.",
                "pages": 15,
            },
            "INS-2026-04.json": {
                "title": "Inspection Report - Casting Thickness & Shell Integrity",
                "type": "Inspection Report",
                "date": "2026-04-02",
                "author": "Quality Assurance Team",
                "summary": "Non-destructive testing (NDT) report on casting. Identifies micro-cracking risk and localized corrosion thickness of 12.8mm on pump shell.",
                "pages": 2,
            }
        }

        # 2. Add Core Asset Node (Resolved Asset)
        self.graph.add_node(
            "PMP-101",
            type="asset",
            label="Feedwater Pump A101 (Primary)",
            tag="PMP-101",
            status="degraded",
            location="Building 3, East Wall",
            criticality="high",
            confidence=1.0,
            provenance={"doc": "PID-101-FW.json", "page": 1, "bbox": "[120, 45, 240, 90]"}
        )

        # 3. Add Document Nodes
        for doc_id, meta in self.documents.items():
            self.graph.add_node(
                doc_id,
                type="document",
                label=meta["title"],
                doc_type=meta["type"],
                date=meta["date"],
                confidence=1.0
            )

        # 4. Add Naming Variant Nodes (to demonstrate Entity Resolution)
        variants = [
            {
                "id": "variant-pid",
                "label": "PMP-101",
                "source": "PID-101-FW.json",
                "page": 1,
                "bbox": "[120, 45, 240, 90]",
                "confidence": 0.98,
                "text": "PMP-101 Feedwater pump tag inside drawing loop."
            },
            {
                "id": "variant-sap",
                "label": "Functional Location 1000-PMP-A101",
                "source": "WO-2026-9882.json",
                "page": 1,
                "bbox": "[20, 200, 300, 230]",
                "confidence": 0.85,
                "text": "Maintenance log refers to Functional Location 1000-PMP-A101."
            },
            {
                "id": "variant-sop",
                "label": "the feedwater pump near the east wall",
                "source": "SOP-PMP-START.json",
                "page": 1,
                "bbox": "[340, 110, 520, 160]",
                "confidence": 0.76,
                "text": "Operations SOP step: 'Locate the feedwater pump near the east wall'."
            },
            {
                "id": "variant-ins",
                "label": "Pump #1, Building 3",
                "source": "INS-2026-04.json",
                "page": 2,
                "bbox": "[450, 80, 520, 140]",
                "confidence": 0.62,
                "text": "Inspection report notes micro-cracks on 'Pump #1, Building 3'."
            }
        ]

        for v in variants:
            self.graph.add_node(
                v["id"],
                type="variant",
                label=v["label"],
                source=v["source"],
                page=v["page"],
                bbox=v["bbox"],
                confidence=v["confidence"],
                text=v["text"]
            )
            # Edge from Variant to Core Asset (represents Entity Linkage)
            self.graph.add_edge(
                v["id"],
                "PMP-101",
                relation="resolves_to",
                confidence=v["confidence"],
                source=v["source"],
                page=v["page"],
                bbox=v["bbox"]
            )
            # Edge from Document to Variant (represents Extraction Source)
            self.graph.add_edge(
                v["source"],
                v["id"],
                relation="contains_entity",
                confidence=1.0,
                source=v["source"],
                page=v["page"],
                bbox=v["bbox"]
            )

        # 5. Add Compliance Standard Nodes & Links
        self.graph.add_node(
            "OISD-STD-118-C4.2",
            type="regulation",
            label="OISD-STD-118 Section 4.2: Pump Isolation Requirements",
            clause="Section 4.2",
            doc_source="OISD-STD-118.json",
            confidence=1.0
        )
        self.graph.add_edge(
            "OISD-STD-118.json",
            "OISD-STD-118-C4.2",
            relation="defines_clause",
            confidence=1.0,
            source="OISD-STD-118.json",
            page=4,
            bbox="[40, 120, 550, 200]"
        )

        # Compliance Gap link (SOP fails to comply with Clause 4.2 due to single isolation valve)
        self.graph.add_edge(
            "SOP-PMP-START.json",
            "OISD-STD-118-C4.2",
            relation="non_compliant",
            gap_severity="medium",
            reason="SOP details single block isolation valve startup. OISD Standard 118 clause 4.2 mandates a double-block-and-bleed valve configuration for hydrocarbons/feedwater pipelines above 120°C.",
            confidence=0.78,
            source="SOP-PMP-START.json",
            page=2,
            bbox="[150, 240, 480, 310]"
        )

        # 6. Add Incident/Lessons Learned Nodes
        self.graph.add_node(
            "INCIDENT-2019-A114",
            type="incident",
            label="2019 Feedwater Rotor Shear Failure #A-114",
            date="2019-11-04",
            cause="Torque sequence bearing misalignment leading to cyclical fatigue",
            confidence=1.0
        )

        # Link historical incident to asset type
        self.graph.add_edge(
            "INCIDENT-2019-A114",
            "PMP-101",
            relation="failure_history_match",
            confidence=0.90,
            source="INCIDENT-2019-A114",
            page=1,
            bbox="[0,0,0,0]"
        )

    def get_graph_data(self) -> Dict[str, Any]:
        """Format the graph for React Flow visualization."""
        nodes = []
        edges = []

        # Coordinate mappings to layout the nodes beautifully in react-flow
        pos = {
            # Documents (Left layer)
            "PID-101-FW.json": {"x": 50, "y": 80},
            "WO-2026-9882.json": {"x": 50, "y": 200},
            "WO-2026-9883.json": {"x": 50, "y": 320},
            "SOP-PMP-START.json": {"x": 50, "y": 440},
            "INS-2026-04.json": {"x": 50, "y": 560},
            "OISD-STD-118.json": {"x": 50, "y": 680},

            # Naming Variants (Middle layer)
            "variant-pid": {"x": 300, "y": 80},
            "variant-sap": {"x": 300, "y": 200},
            "variant-sop": {"x": 300, "y": 440},
            "variant-ins": {"x": 300, "y": 560},

            # Regulations (Far-left bottom / right)
            "OISD-STD-118-C4.2": {"x": 300, "y": 680},

            # Core Resolved Asset (Center-Right focus)
            "PMP-101": {"x": 600, "y": 300},

            # Historical Incident (Far right)
            "INCIDENT-2019-A114": {"x": 850, "y": 300},
        }

        # Build nodes list
        for n, data in self.graph.nodes(data=True):
            coords = pos.get(n, {"x": 100, "y": 100})
            nodes.append({
                "id": n,
                "type": "custom",
                "position": coords,
                "data": {
                    "label": data.get("label", n),
                    "type": data.get("type", "unknown"),
                    "status": data.get("status", "normal"),
                    "confidence": data.get("confidence", 1.0),
                    "metadata": data
                }
            })

        # Build edges list
        edge_id_counter = 0
        for u, v, data in self.graph.edges(data=True):
            edge_id_counter += 1
            edges.append({
                "id": f"e-{edge_id_counter}",
                "source": u,
                "target": v,
                "label": data.get("relation", ""),
                "animated": data.get("relation") == "resolves_to" or data.get("relation") == "non_compliant",
                "data": data,
                "style": {
                    "stroke": "#E24B4B" if data.get("relation") == "non_compliant" 
                             else "#33C9C9" if data.get("relation") == "resolves_to" 
                             else "#8A97A8",
                    "strokeWidth": 2 if data.get("relation") == "resolves_to" else 1.5
                }
            })

        return {"nodes": nodes, "edges": edges}

    def search_substrate(self, query: str) -> List[Dict[str, Any]]:
        """Simulate vector + keyword search index."""
        query_lc = query.lower()
        results = []

        # Check in documents
        for doc_id, meta in self.documents.items():
            score = 0.0
            highlights = []
            
            # Simple keyword matching scoring
            if any(k in doc_id.lower() or k in meta["title"].lower() or k in meta["summary"].lower() 
                   for k in query_lc.split()):
                score += 0.5
                # Match specific terms
                if "vibration" in query_lc and "vibration" in meta["summary"].lower():
                    score += 0.4
                    highlights.append("vibration spike on bearings exceeding 8.2 mm/s")
                if "seal" in query_lc and "seal" in meta["summary"].lower():
                    score += 0.4
                    highlights.append("mechanical seal leak on feedwater pipeline")
                if "compliance" in query_lc or "isolation" in query_lc:
                    if "oisd" in doc_id.lower():
                        score += 0.4
                        highlights.append("auditing checklists for pressure relief, isolation valves")
                
                results.append({
                    "id": doc_id,
                    "type": "document",
                    "title": meta["title"],
                    "category": meta["type"],
                    "score": min(score + 0.1, 0.98),
                    "summary": meta["summary"],
                    "provenance": {"doc": doc_id, "page": 1, "bbox": "[50, 50, 400, 200]"},
                    "highlights": highlights
                })

        # Add specific query for PMP-101
        if "pmp-101" in query_lc or "pump" in query_lc or "east wall" in query_lc or "bearing" in query_lc:
            results.append({
                "id": "PMP-101",
                "type": "asset",
                "title": "Feedwater Pump A101 (Primary)",
                "category": "Physical Asset",
                "score": 0.99,
                "summary": "Critical boiler feedwater delivery pump located at Building 3, East Wall. Currently marked DEGRADED due to cascading bearing vibrations.",
                "provenance": {"doc": "PID-101-FW.json", "page": 1, "bbox": "[120, 45, 240, 90]"},
                "highlights": ["Located at Building 3, East Wall", "SAP: Functional Location 1000-PMP-A101"]
            })

        # Sort by score descending
        results.sort(key=lambda x: x["score"], reverse=True)
        return results

    def add_human_feedback(self, validation_id: str, corrected_tag: str):
        """Simulate retraining step by adding human-in-the-loop validation."""
        # Find which variant node it was
        variant_node_map = {
            "val-1": "variant-sop",
            "val-2": "variant-sap",
            "val-3": "variant-ins"
        }
        
        node_id = variant_node_map.get(validation_id)
        if node_id and self.graph.has_node(node_id):
            # Increase confidence to 100% since human corrected it!
            self.graph.nodes[node_id]["confidence"] = 1.0
            self.graph.nodes[node_id]["label"] = corrected_tag
            
            # Update edge confidence
            if self.graph.has_edge(node_id, "PMP-101"):
                self.graph.edges[node_id, "PMP-101"]["confidence"] = 1.0
                
            return True
        return False
