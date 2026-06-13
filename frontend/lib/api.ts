const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export interface AnalyzeResponse {
  match_score: number;
  ats_score: number;
  missing_skills: string[];
  suggestions: string[];
  bullet_rewrites: Array<{
    original: string;
    rewritten: string;
    reason: string;
  }>;
}

export interface ChatResponse {
  answer: string;
}

export interface UploadResponse {
  status: string;
  filename: string;
  message: string;
}

// Helper to get headers
function getHeaders(extraHeaders: Record<string, string> = {}): Record<string, string> {
  return { ...extraHeaders };
}

export const api = {
  async uploadResume(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${BACKEND_URL}/upload-resume`, {
      method: "POST",
      body: formData,
      headers: getHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: "Unknown upload error" }));
      throw new Error(errorData.detail || `Upload failed with status ${response.status}`);
    }

    return response.json();
  },

  async analyze(jobDescription: string): Promise<AnalyzeResponse> {
    const response = await fetch(`${BACKEND_URL}/analyze`, {
      method: "POST",
      headers: getHeaders({
        "Content-Type": "application/json",
      }),
      body: JSON.stringify({ job_description: jobDescription }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: "Unknown analysis error" }));
      throw new Error(errorData.detail || `Analysis failed with status ${response.status}`);
    }

    return response.json();
  },

  async chat(query: string): Promise<ChatResponse> {
    const response = await fetch(`${BACKEND_URL}/chat`, {
      method: "POST",
      headers: getHeaders({
        "Content-Type": "application/json",
      }),
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: "Unknown chat error" }));
      throw new Error(errorData.detail || `Chat query failed with status ${response.status}`);
    }

    return response.json();
  },
};
