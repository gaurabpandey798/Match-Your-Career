# MYC - Match Your Career

MYC is a simple tool that helps you analyze how well your resume matches a job description. It uses a local embeddings model (Sentence Transformers) to find missing keywords and runs a quick RAG analysis via the Groq LLM API to score your match and chat about improvements.

## Quick Setup

Make sure you have **Node.js (v18+)** and **Python (3.10+)** installed.

### 1. Backend

1. Open a terminal and go to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment and activate it:
   ```bash
   # Create
   python -m venv .venv

   # Activate (Windows)
   .venv\Scripts\activate

   # Activate (Mac/Linux)
   source .venv/bin/activate
   ```

3. Install requirements:
   ```bash
   pip install -r requirements.txt
   ```

4. Create a `.env` file in the `backend/` folder and add your Groq API key:
   ```env
   GROQ_API_KEY=your-api-key-here
   ```

5. Start the server:
   ```bash
   uvicorn main:app --reload
   ```
   The backend API runs on `http://localhost:8000`.

### 2. Frontend

1. Open a new terminal and go to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Next.js app:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

## How it works

1. **Upload Resume:** Upload your resume (PDF, DOCX, or TXT).
2. **Paste Job Description:** Paste the text of the job description.
3. **Get Scores & Chat:** Hit "Run Match Analysis" to see your Match rating and ATS score. Then use the coach chat at the bottom to ask follow-up questions about improving your resume.
