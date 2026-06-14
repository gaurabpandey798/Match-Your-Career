from fastapi import FastAPI, UploadFile, File, HTTPException, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import os
import shutil
from typing import List, Dict, Any, Optional
from core.config import settings
from services.rag_pipeline import RAGPipeline

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="AI-powered Career Coach & Resume RAG Analysis API",
    version="1.0.0"
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize RAG Pipeline
pipeline = RAGPipeline()

# Define Uploads directory
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Helper function to get Groq API key from headers or env
def get_api_key(x_groq_key: Optional[str] = Header(None, alias="X-Groq-Key")) -> str:
    if x_groq_key and x_groq_key.strip():
        return x_groq_key.strip()
    
    env_key = settings.GROQ_API_KEY
    if env_key and env_key.strip():
        return env_key.strip()
        
    raise HTTPException(
        status_code=401,
        detail="Groq API Key is missing. Please configure the GROQ_API_KEY environment variable in backend/.env"
    )

# Pydantic validation models
class AnalyzeRequest(BaseModel):
    job_description: str = Field(..., description="The full text of the job description to match against")

class ChatRequest(BaseModel):
    query: str = Field(..., description="The query to send to the Career Coach")

@app.get("/")
def read_root():
    return {"message": "Welcome to MYC (Match your Career) API."}

@app.post("/upload-resume")
async def upload_resume(file: UploadFile = File(...)):
    """Accepts file upload, saves to uploads directory, indexes in FAISS, returns chunk count."""
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".pdf", ".docx", ".txt"]:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Only PDF, DOCX, and TXT are supported."
        )
        
    temp_file_path = os.path.join(UPLOAD_DIR, file.filename)
    
    try:
        # Save file to temp uploads folder
        with open(temp_file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Run ingestion
        chunk_count = pipeline.ingest_resume(temp_file_path)
        
        return {
            "status": "success",
            "filename": file.filename,
            "chunk_count": chunk_count,
            "message": "Resume uploaded and indexed successfully."
        }
    except Exception as e:
        # Clean up file on failure
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)
        raise HTTPException(status_code=500, detail=f"Failed to process resume: {str(e)}")

@app.post("/analyze")
async def analyze_resume(request: AnalyzeRequest, api_key: str = Depends(get_api_key)):
    """Runs match comparison analysis between the job description and the indexed resume."""
    try:
        analysis = pipeline.analyze_job_match(request.job_description, api_key)
        return analysis
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.post("/chat")
async def chat_with_resume(request: ChatRequest, api_key: str = Depends(get_api_key)):
    """Accepts query, loads FAISS index, and returns coach answer based on resume context."""
    try:
        answer = pipeline.chat_with_resume(request.query, api_key)
        return {"answer": answer}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat query failed: {str(e)}")
