import networkx as nx
import re
import os
from typing import List, Dict, Any, Optional
from neo4j import GraphDatabase
from qdrant_client import QdrantClient
import google.generativeai as genai
import dotenv

# Load .env file
dotenv.load_dotenv()

class KnowledgeSubstrate:
    def __init__(self):
        self.graph = nx.DiGraph()
        self.documents = {}
        
        # Load environment credentials
        self.neo4j_uri = os.getenv("NEO4J_URI")
        self.neo4j_username = os.getenv("NEO4J_USERNAME", "neo4j")
        self.neo4j_password = os.getenv("NEO4J_PASSWORD")
        self.qdrant_url = os.getenv("QDRANT_URL")
        self.qdrant_api_key = os.getenv("QDRANT_API_KEY")
        self.gemini_api_key = os.getenv("GEMINI_API_KEY")

        # Programmatic correction of common Neo4j username typo (e.g. DB ID)
        if self.neo4j_username == "7ed2ca37":
            self.neo4j_username = "neo4j"

        # Initialize clients
        self.use_neo4j = False
        self.use_qdrant = False
        self.use_gemini = False

        # Configure Gemini
        if self.gemini_api_key:
            try:
                genai.configure(api_key=self.gemini_api_key)
                self.use_gemini = True
                print("Gemini API configured successfully.")
            except Exception as e:
                print(f"Error configuring Gemini API: {e}")

        # Connect to Qdrant Cloud
        if self.qdrant_url and self.qdrant_api_key:
            try:
                # Force port 443 and prefer_grpc=False to bypass blocked 6333/6334 ports in cloud env
                self.qdrant = QdrantClient(
                    url=self.qdrant_url, 
                    port=443, 
                    prefer_grpc=False, 
                    api_key=self.qdrant_api_key
                )
                
                # Check / Create collection
                collections = self.qdrant.get_collections().collections
                collection_names = [c.name for c in collections]
                if "assetmind_chunks" not in collection_names:
                    from qdrant_client.models import Distance, VectorParams
                    self.qdrant.create_collection(
                        collection_name="assetmind_chunks",
                        vectors_config=VectorParams(size=3072, distance=Distance.COSINE)
                    )
                self.use_qdrant = True
                print("Connected to Qdrant Cloud successfully.")
            except Exception as e:
                print(f"Qdrant connection failed: {e}. Falling back to mock vectors.")

        # Connect to Neo4j AuraDB (with graceful in-memory NetworkX fallback)
        if self.neo4j_uri and self.neo4j_password:
            try:
                # If network blocks port 7687, this will raise ServiceUnavailable
                self.neo4j_driver = GraphDatabase.driver(
                    self.neo4j_uri, 
                    auth=(self.neo4j_username, self.neo4j_password)
                )
                self.neo4j_driver.verify_connectivity()
                self.use_neo4j = True
                print("Connected to Neo4j AuraDB successfully.")
            except Exception as e:
                print(f"Neo4j AuraDB connection failed: {e}. Falling back to in-memory NetworkX database.")

        self.initialize_mock_data()

    def run_cypher(self, query: str, parameters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """Helper to run a Cypher query on Neo4j if available."""
        if not self.use_neo4j:
            return []
        try:
            with self.neo4j_driver.session() as session:
                result = session.run(query, parameters or {})
                return [dict(record) for record in result]
        except Exception as e:
            print(f"Neo4j Cypher query failed: {e}")
            return []

    def get_embedding(self, text: str) -> List[float]:
        """Fetch vector embedding using Gemini API."""
        if not self.use_gemini:
            return [0.0] * 3072
        try:
            result = genai.embed_content(
                model="models/gemini-embedding-2",
                content=text,
                task_type="retrieval_document"
            )
            return result['embedding']
        except Exception as e:
            print(f"Error getting embedding: {e}")
            return [0.0] * 3072

    def sync_node_to_neo4j(self, node_id: str, data: Dict[str, Any]):
        """Synchronize node creation to Neo4j AuraDB."""
        if not self.use_neo4j:
            return
        
        query = """
        MERGE (n:Entity {id: $node_id})
        SET n.label = $label,
            n.type = $type,
            n.status = $status,
            n.confidence = $confidence,
            n.location = $location,
            n.criticality = $criticality,
            n.doc_type = $doc_type,
            n.date = $date,
            n.text = $text,
            n.source = $source,
            n.page = $page,
            n.bbox = $bbox
        """
        params = {
            "node_id": node_id,
            "label": data.get("label", ""),
            "type": data.get("type", "unknown"),
            "status": data.get("status", "normal"),
            "confidence": float(data.get("confidence", 1.0)),
            "location": data.get("location", ""),
            "criticality": data.get("criticality", ""),
            "doc_type": data.get("doc_type", ""),
            "date": data.get("date", ""),
            "text": data.get("text", ""),
            "source": data.get("source", ""),
            "page": int(data.get("page", 1)) if data.get("page") is not None else None,
            "bbox": str(data.get("bbox", ""))
        }
        
        # Give specific node labels based on type
        node_type = data.get("type", "Entity").capitalize()
        if node_type in ["Asset", "Document", "Variant", "Regulation", "Incident"]:
            query = query.replace("MERGE (n:Entity {id: $node_id})", f"MERGE (n:{node_type} {{id: $node_id}})")
        
        self.run_cypher(query, params)

    def sync_edge_to_neo4j(self, u: str, v: str, u_type: str, v_type: str, data: Dict[str, Any]):
        """Synchronize relationship creation to Neo4j AuraDB."""
        if not self.use_neo4j:
            return
        
        rel = data.get("relation", "LINKS_TO").upper().replace("-", "_")
        u_label = u_type.capitalize() if u_type else "Entity"
        v_label = v_type.capitalize() if v_type else "Entity"
        
        query = f"""
        MATCH (u:{u_label} {{id: $u_id}})
        MATCH (v:{v_label} {{id: $v_id}})
        MERGE (u)-[r:{rel}]->(v)
        SET r.confidence = $confidence,
            r.source = $source,
            r.page = $page,
            r.bbox = $bbox,
            r.gap_severity = $gap_severity,
            r.reason = $reason
        """
        params = {
            "u_id": u,
            "v_id": v,
            "confidence": float(data.get("confidence", 1.0)),
            "source": data.get("source", ""),
            "page": int(data.get("page", 1)) if data.get("page") is not None else None,
            "bbox": str(data.get("bbox", "")),
            "gap_severity": data.get("gap_severity", ""),
            "reason": data.get("reason", "")
        }
        self.run_cypher(query, params)

    def sync_to_qdrant(self, chunk_id: str, text: str, payload: Dict[str, Any]):
        """Upload embedded chunk to Qdrant Cloud."""
        if not self.use_qdrant:
            return
        try:
            embedding = self.get_embedding(text)
            from qdrant_client.models import PointStruct
            import uuid
            # Generate deterministic UUID from chunk name
            point_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, chunk_id))
            self.qdrant.upsert(
                collection_name="assetmind_chunks",
                points=[
                    PointStruct(
                        id=point_id,
                        vector=embedding,
                        payload={
                            "text": text,
                            **payload
                        }
                    )
                ]
            )
        except Exception as e:
            print(f"Error syncing to Qdrant Cloud: {e}")

    def add_node(self, node_id: str, **kwargs):
        """Unified method to add node to in-memory Graph and Neo4j."""
        self.graph.add_node(node_id, **kwargs)
        if self.use_neo4j:
            self.sync_node_to_neo4j(node_id, kwargs)

    def add_edge(self, u: str, v: str, **kwargs):
        """Unified method to add edge to in-memory Graph and Neo4j."""
        self.graph.add_edge(u, v, **kwargs)
        if self.use_neo4j:
            u_type = self.graph.nodes[u].get("type", "Entity")
            v_type = self.graph.nodes[v].get("type", "Entity")
            self.sync_edge_to_neo4j(u, v, u_type, v_type, kwargs)

    def initialize_mock_data(self):
        # Clean Neo4j DB first if active to start fresh
        if self.use_neo4j:
            try:
                self.run_cypher("MATCH (n) DETACH DELETE n")
                print("Neo4j database cleared for fresh seeding.")
            except Exception as e:
                print(f"Could not clear Neo4j DB: {e}")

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
        self.add_node(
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
            self.add_node(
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
            self.add_node(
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
            self.add_edge(
                v["id"],
                "PMP-101",
                relation="resolves_to",
                confidence=v["confidence"],
                source=v["source"],
                page=v["page"],
                bbox=v["bbox"]
            )
            # Edge from Document to Variant (represents Extraction Source)
            self.add_edge(
                v["source"],
                v["id"],
                relation="contains_entity",
                confidence=1.0,
                source=v["source"],
                page=v["page"],
                bbox=v["bbox"]
            )

        # 5. Add Compliance Standard Nodes & Links
        self.add_node(
            "OISD-STD-118-C4.2",
            type="regulation",
            label="OISD-STD-118 Section 4.2: Pump Isolation Requirements",
            clause="Section 4.2",
            doc_source="OISD-STD-118.json",
            confidence=1.0
        )
        self.add_edge(
            "OISD-STD-118.json",
            "OISD-STD-118-C4.2",
            relation="defines_clause",
            confidence=1.0,
            source="OISD-STD-118.json",
            page=4,
            bbox="[40, 120, 550, 200]"
        )

        # Compliance Gap link (SOP fails to comply with Clause 4.2 due to single isolation valve)
        self.add_edge(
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
        self.add_node(
            "INCIDENT-2019-A114",
            type="incident",
            label="2019 Feedwater Rotor Shear Failure #A-114",
            date="2019-11-04",
            cause="Torque sequence bearing misalignment leading to cyclical fatigue",
            confidence=1.0
        )

        # Link historical incident to asset type
        self.add_edge(
            "INCIDENT-2019-A114",
            "PMP-101",
            relation="failure_history_match",
            confidence=0.90,
            source="INCIDENT-2019-A114",
            page=1,
            bbox="[0,0,0,0]"
        )

        # 7. Seed Qdrant Cloud if empty
        if self.use_qdrant:
            try:
                count = self.qdrant.get_collection(collection_name="assetmind_chunks").points_count
                if count == 0:
                    print("Seeding Qdrant Cloud with mock data...")
                    for doc_id, meta in self.documents.items():
                        self.sync_to_qdrant(
                            chunk_id=doc_id,
                            text=f"{meta['title']}: {meta['summary']}",
                            payload={
                                "document_id": doc_id,
                                "type": "document",
                                "title": meta["title"],
                                "category": meta["type"],
                                "provenance": {"doc": doc_id, "page": 1, "bbox": "[50, 50, 400, 200]"}
                            }
                        )
                    self.sync_to_qdrant(
                        chunk_id="PMP-101",
                        text="Feedwater Pump A101 (Primary). Critical boiler feedwater delivery pump located at Building 3, East Wall. Currently marked DEGRADED due to cascading bearing vibrations.",
                        payload={
                            "document_id": "PMP-101",
                            "type": "asset",
                            "title": "Feedwater Pump A101 (Primary)",
                            "category": "Physical Asset",
                            "provenance": {"doc": "PID-101-FW.json", "page": 1, "bbox": "[120, 45, 240, 90]"}
                        }
                    )
            except Exception as e:
                print(f"Error seeding Qdrant: {e}")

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
                    "stroke": "#C05C5C" if data.get("relation") == "non_compliant" 
                             else "#D4AF37" if data.get("relation") == "resolves_to" 
                             else "#A8A096",
                    "strokeWidth": 2 if data.get("relation") == "resolves_to" else 1.5
                }
            })

        return {"nodes": nodes, "edges": edges}

    def search_substrate(self, query: str) -> List[Dict[str, Any]]:
        """Perform hybrid vector search on Qdrant Cloud or fallback to keyword match."""
        if not self.use_qdrant:
            return self.mock_search(query)

        try:
            query_vector = self.get_embedding(query)
            import requests
            url = f"{self.qdrant_url}/collections/assetmind_chunks/points/search"
            headers = {
                "api-key": self.qdrant_api_key,
                "Content-Type": "application/json"
            }
            payload = {
                "vector": query_vector,
                "limit": 5,
                "with_payload": True
            }
            res = requests.post(url, json=payload, headers=headers)
            if res.status_code == 200:
                search_results = res.json().get("result", [])
                results = []
                for hit in search_results:
                    payload = hit.get("payload", {})
                    results.append({
                        "id": payload.get("document_id", payload.get("id")),
                        "type": payload.get("type", "document"),
                        "title": payload.get("title", "Untitled Chunks"),
                        "category": payload.get("category", "General"),
                        "score": hit.get("score", 0.0),
                        "summary": payload.get("text", ""),
                        "provenance": payload.get("provenance", {"doc": payload.get("document_id"), "page": 1, "bbox": "[0,0,0,0]"}),
                        "highlights": [payload.get("text", "")[:150] + "..."]
                    })
                return results
            else:
                print(f"Qdrant REST API search returned status {res.status_code}: {res.text}")
                return self.mock_search(query)
        except Exception as e:
            print(f"Qdrant search failed: {e}. Falling back to mock search.")
            return self.mock_search(query)

    def mock_search(self, query: str) -> List[Dict[str, Any]]:
        """Fallback keyword and rule-based search engine."""
        query_lc = query.lower()
        results = []

        # Check in documents
        for doc_id, meta in self.documents.items():
            score = 0.0
            highlights = []
            
            if any(k in doc_id.lower() or k in meta["title"].lower() or k in meta["summary"].lower() 
                   for k in query_lc.split()):
                score += 0.5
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

        results.sort(key=lambda x: x["score"], reverse=True)
        return results

    def add_human_feedback(self, validation_id: str, corrected_tag: str):
        """Update confidence to 100% and rename the node upon human input validation."""
        variant_node_map = {
            "val-1": "variant-sop",
            "val-2": "variant-sap",
            "val-3": "variant-ins"
        }
        
        node_id = variant_node_map.get(validation_id)
        if node_id and self.graph.has_node(node_id):
            self.graph.nodes[node_id]["confidence"] = 1.0
            self.graph.nodes[node_id]["label"] = corrected_tag
            
            # Sync to Neo4j if active
            if self.use_neo4j:
                try:
                    # Update Variant node confidence
                    query = """
                    MATCH (v:Variant {id: $node_id})
                    SET v.confidence = 1.0, v.label = $corrected_tag
                    """
                    self.run_cypher(query, {"node_id": node_id, "corrected_tag": corrected_tag})
                    
                    # Update edge confidence
                    query_edge = """
                    MATCH (v:Variant {id: $node_id})-[r:RESOLVES_TO]->(a:Asset)
                    SET r.confidence = 1.0
                    """
                    self.run_cypher(query_edge, {"node_id": node_id})
                except Exception as e:
                    print(f"Error syncing human feedback to Neo4j: {e}")

            if self.graph.has_edge(node_id, "PMP-101"):
                self.graph.edges[node_id, "PMP-101"]["confidence"] = 1.0
                
            return True
        return False
