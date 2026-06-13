import os
from typing import List, Dict, Any
from langchain_community.document_loaders import PyPDFLoader
import docx2txt
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_groq import ChatGroq
from langchain_classic.chains import RetrievalQA
from langchain_core.prompts import PromptTemplate
from langchain_core.documents import Document
import json
from core.config import settings

# Define Vectorstore directory
VECTORSTORE_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "vectorstore")

class RAGPipeline:
    def __init__(self, groq_api_key: str = ""):
        # Load local Sentence Transformers model
        self.embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
        
        self.llm = ChatGroq(
            api_key=os.environ.get("GROQ_API_KEY"),
            model_name="llama-3.1-8b-instant",
            temperature=0.2
        )
        
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=50
        )

    def load_documents(self, file_path: str) -> List[Document]:
        """Loads PDF using PyPDFLoader or Word using docx2txt, converting to LangChain Documents."""
        ext = os.path.splitext(file_path)[1].lower()
        
        if ext == ".pdf":
            loader = PyPDFLoader(file_path)
            return loader.load()
            
        elif ext == ".docx":
            text = docx2txt.process(file_path)
            if not text.strip():
                raise ValueError("Word document is empty or could not be parsed.")
            return [Document(page_content=text, metadata={"source": file_path})]
            
        elif ext == ".txt":
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                text = f.read()
            if not text.strip():
                raise ValueError("Text document is empty.")
            return [Document(page_content=text, metadata={"source": file_path})]
            
        else:
            raise ValueError("Unsupported file format. Only PDF, DOCX, and TXT are supported.")

    def ingest_resume(self, file_path: str) -> int:
        """Parses resume documents, chunks them, creates embeddings, and saves FAISS locally."""
        documents = self.load_documents(file_path)
        if not documents:
            raise ValueError("No content was loaded from the file.")
            
        chunks = self.text_splitter.split_documents(documents)
        if not chunks:
            raise ValueError("Document text splitting generated 0 chunks.")
            
        # Build local FAISS vector store
        db = FAISS.from_documents(chunks, self.embeddings)
        
        # Create output directories if needed
        os.makedirs(VECTORSTORE_DIR, exist_ok=True)
        db.save_local(VECTORSTORE_DIR)
        
        # Save raw text of resume for complete context in direct comparisons
        raw_text = "\n\n".join([doc.page_content for doc in documents])
        raw_text_path = os.path.join(VECTORSTORE_DIR, "raw_resume.txt")
        with open(raw_text_path, "w", encoding="utf-8") as f:
            f.write(raw_text)
            
        return len(chunks)

    def load_vector_store(self):
        """Loads FAISS index from local storage."""
        if not os.path.exists(VECTORSTORE_DIR) or not os.path.exists(os.path.join(VECTORSTORE_DIR, "index.faiss")):
            return None
        return FAISS.load_local(VECTORSTORE_DIR, self.embeddings, allow_dangerous_deserialization=True)

    def load_raw_resume(self) -> str:
        """Loads the raw resume text."""
        raw_text_path = os.path.join(VECTORSTORE_DIR, "raw_resume.txt")
        if os.path.exists(raw_text_path):
            with open(raw_text_path, "r", encoding="utf-8") as f:
                return f.read()
        return ""

    def chat_with_resume(self, query: str, groq_api_key: str = "") -> str:
        """Loads vector store and runs RetrievalQA against the resume."""
        db = self.load_vector_store()
        if not db:
            return "No resume has been uploaded yet. Please upload a resume first."
            
        api_key = groq_api_key if groq_api_key.strip() else settings.GROQ_API_KEY
        if not api_key:
            return "Groq API Key is missing. Please configure it to chat."

        retriever = db.as_retriever(search_kwargs={"k": 4})
        llm = ChatGroq(
            model_name="llama-3.1-8b-instant",
            temperature=0.2,
            api_key=os.environ.get("GROQ_API_KEY")
        )
        
        prompt_template = """You are MYC (Match your Career), an elite career coach.
Use the following pieces of context from the user's resume to answer the question.
If the context doesn't contain the answer, say "I couldn't find that information in the uploaded resume. However, based on general best practices..." and provide a helpful career-focused answer.
Do not make up facts or pretend the candidate has experience they don't have.

Context:
{context}

Question: {question}
Answer in a professional, encouraging, and clear markdown format:"""

        PROMPT = PromptTemplate(
            template=prompt_template, input_variables=["context", "question"]
        )
        
        qa_chain = RetrievalQA.from_chain_type(
            llm=llm,
            chain_type="stuff",
            retriever=retriever,
            chain_type_kwargs={"prompt": PROMPT}
        )
        
        response = qa_chain.invoke({"query": query})
        return response["result"]

    def analyze_job_match(self, job_description: str, groq_api_key: str = "") -> Dict[str, Any]:
        """Compares the indexed resume against the job description to calculate metrics & suggestions."""
        resume_text = self.load_raw_resume()
        
        if not resume_text:
            # Fallback to similarity search chunks if raw text file isn't available
            db = self.load_vector_store()
            if not db:
                raise ValueError("No resume has been uploaded yet. Please upload a resume first.")
            docs = db.similarity_search("", k=15)
            resume_text = "\n\n".join([doc.page_content for doc in docs])

        api_key = groq_api_key if groq_api_key.strip() else settings.GROQ_API_KEY
        if not api_key:
            raise ValueError("Groq API Key is missing. Please configure it in your environment.")

        llm = ChatGroq(
            model_name="llama-3.1-8b-instant",
            temperature=0.1,
            api_key=os.environ.get("GROQ_API_KEY"),
            model_kwargs={"response_format": {"type": "json_object"}}
        )

        prompt = f"""You are an expert ATS (Applicant Tracking System) optimizer and Senior Career Coach.
Analyze the candidate's Resume against the Job Description.

Resume Content:
{resume_text}

Job Description:
{job_description}

You must return a JSON object with the following fields:
- "match_score": Integer between 0 and 100, representing overall fit based on experience, education, and credentials.
- "ats_score": Integer between 0 and 100, representing how well the resume is optimized for parsing algorithms, formatting, keyword density, and key elements.
- "missing_skills": A list of strings representing critical skills, technologies, or keywords present in the Job Description but missing or weak in the Resume.
- "suggestions": A list of actionable suggestions (maximum 4) to improve the resume or prepare for the role.
- "bullet_rewrites": A list of objects, each containing:
  - "original": A specific bullet point or sentence from the candidate's resume that could be stronger.
  - "rewritten": A rewritten version of that bullet point incorporating impact, action verbs, and matching keywords.
  - "reason": A brief explanation of why the rewrite is better.

Provide only the raw JSON.
"""

        response = llm.invoke(prompt)
        try:
            result = json.loads(response.content)
            # Ensure correct keys are present
            keys = ["match_score", "ats_score", "missing_skills", "suggestions", "bullet_rewrites"]
            for k in keys:
                if k not in result:
                    result[k] = [] if k in ["missing_skills", "suggestions", "bullet_rewrites"] else 0
            return result
        except Exception as e:
            return {
                "match_score": 50,
                "ats_score": 50,
                "missing_skills": ["Parsing Error"],
                "suggestions": [f"Could not parse analysis JSON: {str(e)}"],
                "bullet_rewrites": []
            }
