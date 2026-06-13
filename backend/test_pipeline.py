import os
import sys
from dotenv import load_dotenv
load_dotenv()
from services.rag_pipeline import RAGPipeline

def run_test():
    print("--- Starting Backend RAG Pipeline Test ---")
    
    # 1. Initialize Pipeline
    print("Initializing RAGPipeline...")
    try:
        pipeline = RAGPipeline()
        print("Pipeline initialized successfully.")
    except Exception as e:
        print(f"FAILED to initialize RAGPipeline: {e}")
        sys.exit(1)
        
    # 2. Create a Mock Resume file
    print("Creating a mock resume file...")
    mock_resume_path = "mock_resume.docx"
    
    # We will write a plain text mock file, but rename it to show pipeline ingestion.
    # Note: docx2txt will fail on plain text renamed to .docx, so let's use a dummy .pdf or .docx
    # Actually, we can write a plain txt resume and modify the pipeline/test to handle text files
    # or we can test parsing a simple PDF if we can generate one.
    # To keep it simple, let's write a mock_resume.pdf or let the pipeline ingest a mock text.
    # Wait, RAGPipeline has `extract_text`. Let's create a mock PDF or mock text.
    # Let's write a small helper to generate a valid PDF or simply test with a text file first.
    # Wait! We can just write a mock_resume.pdf. Let's see if we can create a PDF using python or a simple file.
    # Actually, we can write a simple test text file, and since PDF parsing needs a real PDF,
    # let's write a small helper in the pipeline to support .txt files as well for easy testing!
    # Let's check if we can modify the pipeline to allow .txt files, which is also a great feature for users who have text resumes!
    
    # Let's write text to test_resume.txt
    test_resume_content = """
    John Doe
    Software Engineer
    Email: john.doe@example.com | Phone: (123) 456-7890 | GitHub: github.com/johndoe
    
    Summary:
    Experienced Software Engineer with 5+ years of experience building scalable web applications.
    Specialized in Python, React, Next.js, and Cloud architectures.
    
    Skills:
    - Programming Languages: Python, JavaScript, TypeScript, Go, SQL
    - Frameworks & Libraries: FastAPI, Django, React, Next.js, Tailwind CSS
    - Databases & Devops: PostgreSQL, MongoDB, Docker, AWS (S3, EC2, Lambda), Git
    
    Experience:
    Senior Software Engineer | TechCorp Inc. | 2022 - Present
    - Designed and implemented a microservices architecture using FastAPI and Docker, reducing latency by 35%.
    - Led a team of 4 developers to build a modern dashboard with Next.js and Tailwind CSS.
    - Set up CI/CD pipelines using GitHub Actions and deployed applications to AWS ECS.
    
    Software Engineer | DevSolutions | 2020 - 2022
    - Developed and maintained RESTful APIs using Django and PostgreSQL.
    - Optimized SQL queries, improving database response times by 20%.
    - Collaborated with product designers to implement responsive UI components in React.
    
    Education:
    Bachelor of Science in Computer Science | State University | 2016 - 2020
    """
    
    # For testing, we'll write it as a .txt file, and we will update RAGPipeline to support .txt files too!
    test_txt_path = os.path.join(os.path.dirname(__file__), "data", "uploads", "test_resume.txt")
    os.makedirs(os.path.dirname(test_txt_path), exist_ok=True)
    with open(test_txt_path, "w", encoding="utf-8") as f:
        f.write(test_resume_content)
        
    print(f"Mock resume written to {test_txt_path}")
    
    # 3. Test Ingestion
    print("Testing resume ingestion...")
    try:
        # We need RAGPipeline to handle .txt files. Let's make sure it does.
        # Let's run the ingestion on test_resume.txt
        chunk_count = pipeline.ingest_resume(test_txt_path)
        print("Ingestion successful. Indexed FAISS store.")
        print(f"Total chunks indexed: {chunk_count}")
    except Exception as e:
        print(f"FAILED resume ingestion: {e}")
        sys.exit(1)
        
    # 4. Test Local FAISS Vector Store Load & Search
    print("Testing FAISS index loading and local similarity search...")
    try:
        db = pipeline.load_vector_store()
        if db is None:
            print("FAILED: Vector store not found!")
            sys.exit(1)
        docs = db.similarity_search("Python and FastAPI developer", k=2)
        print(f"Search successful. Retrieved {len(docs)} chunks.")
        for idx, doc in enumerate(docs):
            print(f" Chunk {idx+1} preview: {doc.page_content[:150]}...")
    except Exception as e:
        print(f"FAILED local vector search: {e}")
        sys.exit(1)
        
    # 5. Test Chat/Analysis if GROQ_API_KEY is present
    api_key = os.getenv("GROQ_API_KEY")
    if api_key:
        print("GROQ_API_KEY found! Testing LangChain QA and Analysis...")
        try:
            # Test Chat
            chat_answer = pipeline.chat_with_resume("What is John Doe's experience with FastAPI?", api_key)
            print(f"\nChat Answer:\n{chat_answer}\n")
            
            # Test Analysis
            job_desc = """
            We are looking for a Senior Software Engineer with strong experience in Python, FastAPI, and Docker.
            Experience with Next.js, React, and cloud platforms like AWS is highly desirable.
            Must be able to lead teams and optimize system performance.
            """
            analysis = pipeline.analyze_job_match(job_desc, api_key)
            print(f"Analysis Match Score: {analysis.get('match_score')}%")
            print(f"Analysis ATS Score: {analysis.get('ats_score')}%")
            print(f"Missing Skills: {analysis.get('missing_skills')}")
            print(f"Suggestions: {analysis.get('suggestions')}")
            print(f"Bullet Rewrites Count: {len(analysis.get('bullet_rewrites', []))}")
        except Exception as e:
            print(f"FAILED LLM integrations: {e}")
            sys.exit(1)
    else:
        print("\n[NOTE] GROQ_API_KEY not found in environment. Skipping LLM Chat and Analysis tests.")
        
    print("\n--- All Local Backend Tests PASSED! ---")

if __name__ == "__main__":
    run_test()
