# MYC - Match your Career (Groq Edition)

MYC is a production-ready web application designed to help users evaluate and optimize their resumes against job descriptions. It leverages local Retrieval-Augmented Generation (RAG) powered by Groq's high-speed LPU inference API to calculate compatibility, highlight missing keywords, rewrite low-impact resume bullets, and provide a chatbot coach interface.

---

## System Architecture

```mermaid
graph TD
    A[Next.js 15 App Client] -- 1. Upload Resume --> B[FastAPI Backend Server]
    B -- 2. Parse & Chunk --> C(Sentence Transformers)
    C -- 3. Embeddings Vector --> D[(Local FAISS Index)]
    
    A -- 4. Job Description & Query --> B
    B -- 5. Retrieval Match --> D
    D -- 6. RAG Context Chunks --> B
    B -- 7. Prompt Context & Query --> E[Groq Llama 3 API]
    E -- 8. RAG Answer / Analysis JSON --> B
    B -- 9. Return Analytics & Chat --> A
```

---

## Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons.
- **Backend**: FastAPI, Python 3.11/3.14, Pydantic, python-dotenv.
- **AI/RAG**: LangChain, FAISS (Local CPU vector database), Sentence Transformers (`all-MiniLM-L6-v2`), PyPDF, Groq API (`llama-3.1-8b-instant`).

---

## Getting Started

### 1. Backend Setup (FastAPI)

Ensure you have Python 3.11+ installed. Navigate to the backend directory:

```bash
cd careerpilot-ai/backend
```

1. **Create Virtual Environment**:
   ```bash
   python -m venv .venv
   ```

2. **Activate Virtual Environment**:
   - On Windows (PowerShell):
     ```powershell
     .\.venv\Scripts\Activate.ps1
     ```
   - On macOS/Linux:
     ```bash
     source .venv/bin/activate
     ```

3. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment Variables**:
   Create a `.env` file inside `careerpilot-ai/backend/` and insert your Groq API Key:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   ```

5. **Start API Server**:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   The API will be available at `http://localhost:8000`.

6. **Run Local Tests**:
   To test the ingestion and vector store query flow:
   ```bash
   python test_pipeline.py
   ```

---

### 2. Frontend Setup (Next.js 15)

Ensure you have Node.js 18+ installed. Navigate to the frontend directory:

```bash
cd careerpilot-ai/frontend
```

1. **Install Packages**:
   ```bash
   npm install
   ```

2. **Start Dev Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

---

## API Endpoints Reference

The backend exposes the following CORS-enabled endpoints:

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/upload-resume` | Ingests a resume file (PDF, DOCX, or TXT), chunks content, index embeddings, and writes local FAISS database. Returns chunk count. |
| `POST` | `/analyze` | Compares the job description text against the resume index using `llama-3.1-8b-instant` returning Match/ATS scores, missing skills, and rewrite recommendations. |
| `POST` | `/chat` | Sends a prompt to the RAG coach returning responses strictly informed by the context of the uploaded resume. |
