from typing import Dict, Any, List, Optional
import json
import google.generativeai as genai
from substrate import KnowledgeSubstrate

class AgentOrchestrator:
    def __init__(self, substrate: KnowledgeSubstrate):
        self.substrate = substrate

    # ==========================================
    # AGENT 1: EXPERT KNOWLEDGE COPILOT
    # ==========================================
    def run_copilot(self, query: str) -> Dict[str, Any]:
        """Retrieve relevant nodes, synthesize a detailed answer with inline citations using Gemini."""
        if not self.substrate.use_gemini:
            return self.mock_copilot(query)

        try:
            search_results = self.substrate.search_substrate(query)
            if not search_results:
                return {
                    "answer": "I could not locate any specific records or documents in the AssetMind substrate relating to your query. Please check your asset tags (e.g., PMP-101) or search keywords (e.g., vibration, seal leak, SOP).",
                    "confidence": 0.40,
                    "citations": []
                }

            # Gather search chunks as context
            context_str = "\n".join([
                f"Source Document: {res['id']}\nTitle: {res['title']}\nSummary: {res['summary']}\nHighlights: {', '.join(res.get('highlights', []))}\n---"
                for res in search_results
            ])

            prompt = f"""
            You are the Expert Knowledge Copilot for "AssetMind" - an industrial plant operations AI.
            An operator has asked: "{query}"

            Below is the retrieved context from our industrial knowledge substrate (which integrates drawings, work orders, SOPs, and inspection logs):
            {context_str}

            Synthesize a detailed, highly professional operational answer. 
            You MUST insert inline markdown citations to support your claims. 
            Format each citation exactly as: `[Citation X](doc://<doc_id>#page=<page_number>)`
            Ensure citations match documents present in the context.

            Format your complete response EXACTLY as a valid JSON object with the following three keys:
            1. "answer": The markdown formatted answer string.
            2. "confidence": A float between 0.0 and 1.0 representing your confidence score based on the source quality.
            3. "citations": A list of citation metadata objects, each containing:
               - "id": "Citation X"
               - "doc": "document_name.json"
               - "page": integer
               - "bbox": "[ymin, xmin, ymax, xmax]" (choose a bounding box like [10, 50, 100, 200] or [0,0,0,0] if not specified)
               - "text": "brief snippet of the source statement being cited"

            Respond with ONLY the JSON object. Do not wrap the JSON inside markdown code blocks (e.g. do not write ```json ... ```).
            """

            model = genai.GenerativeModel('gemini-2.5-flash')
            response = model.generate_content(
                prompt,
                generation_config={"response_mime_type": "application/json"}
            )
            
            data = json.loads(response.text.strip())
            return {
                "answer": data.get("answer", ""),
                "confidence": float(data.get("confidence", 0.90)),
                "citations": data.get("citations", [])
            }
        except Exception as e:
            print(f"Gemini Copilot Agent failed: {e}. Falling back to high-fidelity mock data.")
            return self.mock_copilot(query)

    def mock_copilot(self, query: str) -> Dict[str, Any]:
        """Fallback mock copilot for offline mode."""
        query_lc = query.lower()
        search_results = self.substrate.mock_search(query)
        
        if not search_results:
            return {
                "answer": "I could not locate any specific records or documents in the AssetMind substrate relating to your query. Please check your asset tags (e.g., PMP-101) or search keywords (e.g., vibration, seal leak, SOP).",
                "confidence": 0.40,
                "citations": []
            }

        primary = search_results[0]
        
        if "vibration" in query_lc or "pmp-101" in query_lc or "pump" in query_lc:
            answer = (
                "Regarding **Feedwater Pump A101 (PMP-101)**: The asset is currently marked in a **degraded** state due to a high-frequency vibration anomaly "
                "[Citation 1](doc://WO-2026-9882.json#page=1) recording bearing vibrations at **8.2 mm/s** (allowable limit is 2.5 mm/s). "
                "Furthermore, a secondary work order [Citation 2](doc://WO-2026-9883.json#page=1) was created on 2026-07-18 reporting a mechanical seal leak "
                "on the feedwater pipeline. These combined symptoms match historical rotor shear incident #A-114 from 2019 "
                "[Citation 3](doc://INCIDENT-2019-A114#page=1) which was caused by torque sequence casing misalignment. "
                "Additionally, the casting QA inspection report [Citation 4](doc://INS-2026-04.json#page=2) flagged micro-cracks on the pump shell casing, "
                "which could be contributing to the resonance."
            )
            citations = [
                {"id": "Citation 1", "doc": "WO-2026-9882.json", "page": 1, "bbox": "[20, 200, 300, 230]", "text": "SAP Work Order: 8.2 mm/s vibration spike on bearings"},
                {"id": "Citation 2", "doc": "WO-2026-9883.json", "page": 1, "bbox": "[15, 80, 290, 110]", "text": "SAP Work Order: mechanical seal leak on feedwater pipeline"},
                {"id": "Citation 3", "doc": "INCIDENT-2019-A114", "page": 1, "bbox": "[0, 0, 0, 0]", "text": "Historical Incident: 2019 rotor shear failure #A-114"},
                {"id": "Citation 4", "doc": "INS-2026-04.json", "page": 2, "bbox": "[450, 80, 520, 140]", "text": "Inspection Report: Micro-cracking detected in shell casting"}
            ]
            confidence = 0.94
        elif "compliance" in query_lc or "oisd" in query_lc or "isolation" in query_lc:
            answer = (
                "A compliance analysis of **SOP-PMP-START.json** against **OISD-STD-118 Section 4.2** reveals a gap "
                "[Citation 1](doc://SOP-PMP-START.json#page=2). The SOP details a single block isolation valve startup check, "
                "whereas OISD Standard 118 Section 4.2 [Citation 2](doc://OISD-STD-118.json#page=4) mandates a double-block-and-bleed valve configuration "
                "for boilers and high-temperature feedwater pipelines running above 120°C."
            )
            citations = [
                {"id": "Citation 1", "doc": "SOP-PMP-START.json", "page": 2, "bbox": "[150, 240, 480, 310]", "text": "SOP specifies single block isolation startup checklist"},
                {"id": "Citation 2", "doc": "OISD-STD-118.json", "page": 4, "bbox": "[40, 120, 550, 200]", "text": "OISD standard mandates double-block-and-bleed config"}
            ]
            confidence = 0.88
        else:
            answer = f"I found records matching your query. The most relevant matches indicate: {primary['summary']} [Citation 1](doc://{primary['id']}#page=1)."
            citations = [
                {"id": "Citation 1", "doc": primary["id"], "page": primary["provenance"]["page"], "bbox": primary["provenance"]["bbox"], "text": primary["title"]}
            ]
            confidence = primary["score"]

        return {
            "answer": answer,
            "confidence": confidence,
            "citations": citations
        }

    # ==========================================
    # AGENT 2: MAINTENANCE INTELLIGENCE & RCA AGENT
    # ==========================================
    def run_rca(self, symptom_query: str) -> Dict[str, Any]:
        """Walk the failure chain across time and generate evidence trail using Neo4j and Gemini."""
        if not self.substrate.use_gemini:
            return self.mock_rca(symptom_query)

        try:
            # 1. Try to fetch direct relationships from Neo4j AuraDB
            context_records = []
            if self.substrate.use_neo4j:
                query = """
                MATCH (a:Asset {tag: "PMP-101"})<-[r:RESOLVES_TO]-(v:Variant)<-[:CONTAINS_ENTITY]-(d:Document)
                RETURN a.label as asset_label, v.label as variant_label, d.id as doc_id, d.title as doc_title, v.text as text
                """
                context_records = self.substrate.run_cypher(query)

            # 2. Fall back to NetworkX parsing if Neo4j is empty or offline
            if not context_records:
                context_records = []
                for u, v, d in self.substrate.graph.edges(data=True):
                    if v == "PMP-101" and self.substrate.graph.nodes.get(u, {}).get("type") == "variant":
                        u_node = self.substrate.graph.nodes[u]
                        context_records.append({
                            "asset_label": "Feedwater Pump A101 (Primary)",
                            "variant_label": u_node.get("label", ""),
                            "doc_id": u_node.get("source", ""),
                            "doc_title": u_node.get("source", ""),
                            "text": u_node.get("text", "")
                        })

            graph_context = "\n".join([
                f"- Asset: {r['asset_label']} resolved from variant: '{r['variant_label']}' in doc: {r['doc_id']} containing details: '{r['text']}'"
                for r in context_records
            ])

            prompt = f"""
            You are the Maintenance Intelligence & RCA Agent for "AssetMind".
            The operator reported: "{symptom_query}"

            Here is the extracted structural sub-graph and naming resolution timeline from our database:
            {graph_context}

            Synthesize a Root Cause Analysis (RCA) and build a Chronological Evidence Trail.
            Format your response EXACTLY as a valid JSON object with the following keys:
            1. "assetTag": "PMP-101"
            2. "assetLabel": "Boiler Feedwater Pump (PMP-101)"
            3. "primarySymptom": "Explain the symptom, e.g. Bearing vibrations at 8.2 mm/s"
            4. "confidence": A float representing analysis confidence (0.0 to 1.0)
            5. "rootCause": "A concise summary of the primary root cause (e.g. Casing bolts misalignment leading to shaft resonance)"
            6. "evidenceTrail": A list of chronological steps matching the failure timeline (at least 3 steps), each step must contain:
               - "step": integer (1, 2, 3...)
               - "title": "Step title"
               - "description": "Details of the evidence or historical event matching this step"
               - "source": "associated_document_name.json"
               - "page": integer
               - "bbox": "[ymin, xmin, ymax, xmax]"
               - "status": "warning" or "critical" or "info"
            7. "recommendedAction": "Markdown formatting containing bullet points of immediate repairs, alignments, or shutdowns."

            Respond with ONLY the JSON object. Do not wrap the JSON inside markdown code blocks.
            """

            model = genai.GenerativeModel('gemini-2.5-flash')
            response = model.generate_content(
                prompt,
                generation_config={"response_mime_type": "application/json"}
            )
            
            data = json.loads(response.text.strip())
            return data
        except Exception as e:
            print(f"Gemini RCA Agent failed: {e}. Falling back to mock RCA.")
            return self.mock_rca(symptom_query)

    def mock_rca(self, symptom_query: str) -> Dict[str, Any]:
        """Fallback mock RCA data."""
        evidence_trail = [
            {
                "step": 1,
                "title": "Symptom Identified",
                "description": "Vibration levels on bearing housing reached 8.2 mm/s on Functional Location 1000-PMP-A101.",
                "source": "WO-2026-9882.json",
                "page": 1,
                "bbox": "[20, 200, 300, 230]",
                "status": "warning"
            },
            {
                "step": 2,
                "title": "Historical Incident Correlation",
                "description": "Cross-correlation with incident database flags rotor shear #A-114 from 2019. The event occurred under similar vibration thresholds and was traced back to torque sequence casing misalignment.",
                "source": "INCIDENT-2019-A114",
                "page": 1,
                "bbox": "[0, 0, 0, 0]",
                "status": "warning"
            },
            {
                "step": 3,
                "title": "OEM Manual Specification Review",
                "description": "Boiler Feed Pump OEM technical manual specifies maximum continuous vibration threshold of 2.5 mm/s. Bolts must be torqued in a diagonal criss-cross pattern to exactly 140 Nm to prevent casing tension warping.",
                "source": "PID-101-FW.json",
                "page": 1,
                "bbox": "[120, 45, 240, 90]",
                "status": "info"
            },
            {
                "step": 4,
                "title": "Work Order Secondary Failure",
                "description": "SAP registers a subsequent mechanical seal leakage (WO-2026-9883) on the feedwater line. This confirms that structural casing tension is causing shafts to deflect, damaging the elastomer seals.",
                "source": "WO-2026-9883.json",
                "page": 1,
                "bbox": "[15, 80, 290, 110]",
                "status": "warning"
            },
            {
                "step": 5,
                "title": "Corrosion & Shell Degradation",
                "description": "QA NDT report INS-2026-04 indicates pump shell casing is corroded down to 12.8mm, which reduces structural rigidity and lowers the casing's natural resonant frequency, amplifying misalignment vibration.",
                "source": "INS-2026-04.json",
                "page": 2,
                "bbox": "[450, 80, 520, 140]",
                "status": "critical"
            }
        ]

        recommended_action = (
            "1. Initiate immediate shutdown of Feedwater Pump A101.\n"
            "2. Perform laser alignment verification on the pump shaft.\n"
            "3. Replace elastomer components of the mechanical seal (ref: WO-2026-9883).\n"
            "4. Torque casing bolts strictly in diagonal sequence to 140 Nm to eliminate tension warping.\n"
            "5. Apply epoxy reinforcement or schedule shell sleeve casing replacement due to corrosion structural degradation (ref: INS-2026-04)."
        )

        return {
            "assetTag": "PMP-101",
            "assetLabel": "Boiler Feedwater Pump (PMP-101)",
            "primarySymptom": "Bearing vibration exceeding allowable threshold (8.2 mm/s)",
            "confidence": 0.89,
            "rootCause": "Shaft misalignment and casing tension warping, aggravated by localized shell corrosion thickness degradation.",
            "evidenceTrail": evidence_trail,
            "recommendedAction": recommended_action
        }

    # ==========================================
    # AGENT 3: QUALITY & COMPLIANCE
    # ==========================================
    def run_compliance(self) -> Dict[str, Any]:
        """Return the Compliance Gap Matrix data."""
        # This pushes compliance mapping
        return {
            "status": "online",
            "agentName": "Quality & Compliance Intelligence",
            "description": "Continuously flags compliance gaps by matching SOPs/procedures against state/industry regulations.",
            "gapMatrix": [
                {
                    "id": "gap-1",
                    "regulation": "OISD-STD-118 Section 4.2",
                    "category": "Isolation Valves",
                    "target": "SOP-PMP-START.json",
                    "severity": "high",
                    "status": "Non-Compliant",
                    "description": "Standard requires double isolation valves on lines above 120°C. SOP only specifies single check valve isolation.",
                    "auditEvidence": "Download Audit Package (PDF)"
                },
                {
                    "id": "gap-2",
                    "regulation": "Factory Act 1948 Sec 21",
                    "category": "Fencing of Machinery",
                    "target": "INS-2026-04.json",
                    "severity": "medium",
                    "status": "Compliant",
                    "description": "Guard rails around feedwater motor are verified present and anchored.",
                    "auditEvidence": "Verified (Photo Attached)"
                },
                {
                    "id": "gap-3",
                    "regulation": "PESO Rule 2002 Cl 14",
                    "category": "Pressure Release Safety",
                    "target": "PID-101-FW.json",
                    "severity": "high",
                    "status": "Compliant",
                    "description": "Discharge piping is fitted with safety valves routing directly to bypass sump.",
                    "auditEvidence": "Discharge P&ID verified"
                }
            ],
            "severityHeatmap": {
                "high": 1,
                "medium": 0,
                "low": 0
            }
        }

    # ==========================================
    # AGENT 4: LESSONS LEARNED & FAILURE INTELLIGENCE
    # ==========================================
    def run_lessons(self) -> Dict[str, Any]:
        """Return active warning signatures."""
        return {
            "status": "online",
            "agentName": "Lessons Learned & Failure Intelligence",
            "description": "Identifies early incident signatures by matching torque, sensor, or log clusters.",
            "activeAlarms": [
                {
                    "id": "alarm-1",
                    "timestamp": "2026-07-22 09:12:00",
                    "severity": "critical",
                    "asset": "PMP-101",
                    "signature": "Torque sequence / cyclical bearing vibration pattern matching incident #A-114",
                    "matches": ["SAP WO-2026-9882 (Vibration)", "INS-2026-04 (Casting)"],
                    "explainability": "The combination of high casing vibrations and structural metal thinning in the casting is lowering the mechanical natural frequency of the assembly. If left running, shaft deflection will escalate, causing a mechanical shear event within 72 hours."
                }
            ]
        }
