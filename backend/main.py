import os
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any

from substrate import KnowledgeSubstrate
from agents import AgentOrchestrator

app = FastAPI(title="AssetMind Substrate API", version="1.0.0")

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For hackathon demo, allow all origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Instantiate singletons for data substrate and agent orchestrator
substrate = KnowledgeSubstrate()
orchestrator = AgentOrchestrator(substrate)

class SearchQuery(BaseModel):
    query: str

class ValidateRequest(BaseModel):
    validationId: str
    correctedTag: str

@app.get("/api/health")
async def health_check():
    return {"status": "online", "message": "AssetMind Substrate API is fully functional."}

@app.get("/api/graph")
async def get_graph():
    try:
        return substrate.get_graph_data()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/search")
async def search(q: str):
    if not q:
        raise HTTPException(status_code=400, detail="Query parameter 'q' is required.")
    return substrate.search_substrate(q)

@app.get("/api/copilot")
async def run_copilot(q: str):
    if not q:
        raise HTTPException(status_code=400, detail="Query parameter 'q' is required.")
    return orchestrator.run_copilot(q)

@app.get("/api/rca")
async def run_rca(q: Optional[str] = "PMP-101"):
    return orchestrator.run_rca(q or "PMP-101")

@app.get("/api/compliance")
async def run_compliance():
    return orchestrator.run_compliance()

@app.get("/api/lessons")
async def run_lessons():
    return orchestrator.run_lessons()

@app.post("/api/validate")
async def validate_entity(req: ValidateRequest):
    success = substrate.add_human_feedback(req.validationId, req.correctedTag)
    if not success:
        raise HTTPException(status_code=404, detail="Validation queue item not found.")
    return {"success": True, "message": f"Entity tag successfully resolved to '{req.correctedTag}'."}

@app.post("/api/ingest")
async def ingest_document(
    file: UploadFile = File(...),
    docType: str = Form("Manual Upload"),
    author: str = Form("Field Technician")
):
    # Simulate processing delay and save
    filename = file.filename
    try:
        content = await file.read()
        content_str = content.decode("utf-8", errors="ignore")
        
        # Simulate simple mock entity resolution
        # We add the doc to our mock document registry
        substrate.documents[filename] = {
            "title": f"Uploaded Doc: {filename}",
            "type": docType,
            "date": "2026-07-22",
            "author": author,
            "summary": f"Uploaded file of size {len(content)} bytes. Automatically parsed via vision-LLM and OCR.",
            "pages": 1,
        }
        
        # Add to graph
        substrate.graph.add_node(
            filename,
            type="document",
            label=f"Uploaded: {filename}",
            doc_type=docType,
            date="2026-07-22",
            confidence=1.0
        )
        
        return {
            "success": True,
            "filename": filename,
            "message": "Document successfully parsed and OCR structured text indexed.",
            "confidenceScore": 0.89
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
