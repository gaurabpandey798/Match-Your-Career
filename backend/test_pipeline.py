import os
from dotenv import load_dotenv
from services.rag_pipeline import RAGPipeline

load_dotenv()

def run_test():
    pipeline = RAGPipeline()
    
    # Simple inline mock resume
    test_resume_content = "Gaurab Pandey\nSoftware Engineer\nSkills: Python, FastAPI, React"
    test_txt_path = os.path.join(os.path.dirname(__file__), "data", "uploads", "test_resume.txt")
    os.makedirs(os.path.dirname(test_txt_path), exist_ok=True)
    with open(test_txt_path, "w", encoding="utf-8") as f:
        f.write(test_resume_content)
        
    print("Ingesting resume...")
    chunks = pipeline.ingest_resume(test_txt_path)
    print(f"Chunks indexed: {chunks}")
    
    # Test local vector store search
    db = pipeline.load_vector_store()
    if db:
        docs = db.similarity_search("Python", k=1)
        print(f"Search match: {docs[0].page_content}")
        
    # Test LLM chat if GROQ_API_KEY is configured
    api_key = os.getenv("GROQ_API_KEY")
    if api_key:
        print("\nChat Response:")
        print(pipeline.chat_with_resume("What are the candidate's skills?", api_key))
    else:
        print("\n[NOTE] GROQ_API_KEY not found. Skipping Chat test.")

if __name__ == "__main__":
    run_test()

