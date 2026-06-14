"use client";

import React, { useState, useEffect, useRef } from "react";
import { Sparkles, FileSearch, AlertCircle, Play, Loader2, AlertTriangle, ChevronRight, CheckCircle2, Compass, Send } from "lucide-react";
import FileUpload from "../components/FileUpload";
import { api, AnalyzeResponse } from "../lib/api";
import ReactMarkdown from "react-markdown";

interface Message {
  role: "user" | "assistant" | "system";
  content: string;
}

export default function WorkspacePage() {
  // state hooks
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [results, setResults] = useState<AnalyzeResponse | null>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I am your MYC Coach. Once you upload your resume and run the analysis, you can ask me questions about your profile, how to cover missing skills, or mock interview preparation.",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [loadingChat, setLoadingChat] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loadingChat]);

  // analysis handler
  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobDescription.trim()) return;

    setLoadingAnalysis(true);
    setAnalysisError(null);

    try {
      const response = await api.analyze(jobDescription);
      setResults(response);
      
      setMessages((prev) => [
        ...prev,
        {
          role: "system",
          content: `Resume compared with Job Description. ATS Score: ${response.ats_score}%. Match Rating: ${response.match_score}%.`,
        },
      ]);
    } catch (err: any) {
      console.error(err);
      setAnalysisError(err.message || "Failed to analyze resume. Make sure you uploaded a resume first.");
    } finally {
      setLoadingAnalysis(false);
    }
  };

  // chat handler
  const handleSendMessage = async (queryText: string) => {
    if (!queryText.trim() || loadingChat) return;

    const userMsg: Message = { role: "user", content: queryText };
    setMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setLoadingChat(true);

    try {
      const response = await api.chat(queryText);
      setMessages((prev) => [...prev, { role: "assistant", content: response.answer }]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `**Error:** ${err.message || "Could not reach coach. Verify server is running."}`,
        },
      ]);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "Chat cleared! Ask me anything about your career search or resume.",
      },
    ]);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      
      {/* main content container */}
      <div className="max-w-5xl w-full space-y-8">
        
        {/* title header */}
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            MYC — Match your Career
          </h1>
          <p className="text-sm text-slate-500">
            A simple tool to check resume alignment against a job description.
          </p>
        </div>

        {/* dashboard workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* left inputs panel */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* upload card */}
            <div className="bg-white border border-slate-200 p-6 rounded-lg shadow-sm space-y-4">
              <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                1. Upload Resume
              </h2>
              
              <FileUpload
                onUploadStart={() => {
                  setIsProcessing(true);
                  setUploadError(null);
                }}
                onUploadSuccess={(filename) => {
                  setUploadedFile(filename);
                  setIsProcessing(false);
                }}
                onUploadError={(err) => {
                  setUploadError(err);
                  setIsProcessing(false);
                }}
              />

              {uploadError && (
                <div className="flex items-center gap-2 text-xs font-semibold text-red-600 bg-red-50 border border-red-200 p-3 rounded-lg">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}
            </div>

            {/* job description card */}
            <div className="bg-white border border-slate-200 p-6 rounded-lg shadow-sm space-y-4">
              <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                2. Job Description
              </h2>

              <form onSubmit={handleAnalyze} className="space-y-4">
                <textarea
                  rows={8}
                  placeholder="Paste the job description text here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg p-3 text-xs text-slate-800 focus:outline-none focus:border-blue-500 placeholder:text-slate-400 resize-none font-sans"
                  required
                />

                <button
                  type="submit"
                  disabled={loadingAnalysis || !jobDescription.trim() || !uploadedFile}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition-all disabled:opacity-40 cursor-pointer shadow-sm"
                >
                  {loadingAnalysis ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      Run Analysis
                    </>
                  )}
                </button>
              </form>

              {analysisError && (
                <div className="p-3 rounded-lg bg-red-5 border border-red-200 text-xs font-semibold text-red-600 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{analysisError}</span>
                </div>
              )}
            </div>
          </div>

          {/* right dashboard results panel */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* status states */}
            {loadingAnalysis ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200 rounded-lg text-center min-h-[300px]">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-3" />
                <h3 className="text-xs font-bold text-slate-800">Processing RAG Pipeline</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                  Parsing text segments and calculating vector embeddings...
                </p>
              </div>
            ) : results ? (
              <div className="space-y-6">
                
                {/* metrics metrics */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white border border-slate-200 p-5 rounded-lg flex flex-col justify-between shadow-sm">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Job Match</span>
                    <span className="text-3xl font-extrabold text-blue-600 mt-2">{results.match_score}%</span>
                    <span className="text-[10px] text-slate-400 mt-2 leading-tight">Evaluation of experience fit.</span>
                  </div>
                  <div className="bg-white border border-slate-200 p-5 rounded-lg flex flex-col justify-between shadow-sm">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">ATS Score</span>
                    <span className="text-3xl font-extrabold text-emerald-600 mt-2">{results.ats_score}%</span>
                    <span className="text-[10px] text-slate-400 mt-2 leading-tight">Optimization score for parsers.</span>
                  </div>
                </div>

                {/* missing keyword list */}
                <div className="bg-white border border-slate-200 p-6 rounded-lg shadow-sm space-y-3">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4 text-amber-500" />
                    Missing Keywords
                  </h3>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {results.missing_skills.length > 0 ? (
                      results.missing_skills.map((skill, index) => (
                        <span
                          key={index}
                          className="text-[10px] font-semibold px-2 py-1 rounded bg-amber-50 border border-amber-200 text-amber-700"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> No missing keywords detected!
                      </span>
                    )}
                  </div>
                </div>

                {/* general suggestions */}
                <div className="bg-white border border-slate-200 p-6 rounded-lg shadow-sm space-y-3">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    Recommendations
                  </h3>
                  <ul className="space-y-1.5 pt-1">
                    {results.suggestions.map((suggestion, index) => (
                      <li key={index} className="flex items-start gap-2 text-xs text-slate-600">
                        <ChevronRight className="w-3.5 h-3.5 text-blue-600 flex-shrink-0 mt-0.5" />
                        <span>{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 bg-white border border-dashed border-slate-300 rounded-lg text-center min-h-[300px]">
                <FileSearch className="w-8 h-8 text-slate-400 mb-3" />
                <h3 className="text-xs font-bold text-slate-700">No active analysis</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
                  Upload a resume, paste the target job description, and run the analysis.
                </p>
              </div>
            )}

            {/* AI coach chat box component */}
            <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden flex flex-col h-[350px]">
              
              {/* chat panel headers */}
              <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold text-slate-700">AI Coach Chat</span>
                </div>
                <button
                  onClick={handleClearChat}
                  className="px-2 py-1 rounded bg-white border border-slate-300 hover:bg-slate-50 hover:text-red-600 text-slate-500 text-[10px] font-bold transition-all"
                  title="Clear Chat History"
                >
                  Clear
                </button>
              </div>

              {/* scrollable message list */}
              <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50/50">
                {messages.map((msg, index) => {
                  if (msg.role === "system") {
                    return (
                      <div key={index} className="text-center py-0.5">
                        <span className="text-[9px] bg-slate-200/80 px-2.5 py-0.5 rounded text-slate-500 border border-slate-300 font-mono">
                          {msg.content}
                        </span>
                      </div>
                    );
                  }
                  
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={index}
                      className={`flex gap-2.5 max-w-[85%] ${
                        isUser ? "ml-auto flex-row-reverse" : "mr-auto"
                      }`}
                    >
                      <div
                        className={`flex-shrink-0 w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold ${
                          isUser ? "bg-blue-600 text-white" : "bg-emerald-100 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {isUser ? "U" : "C"}
                      </div>
                      <div
                        className={`p-3 rounded-lg text-xs leading-relaxed space-y-1 ${
                          isUser
                            ? "bg-blue-50 border border-blue-100 text-slate-800"
                            : "bg-white border border-slate-200 text-slate-700"
                        }`}
                      >
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    </div>
                  );
                })}
                {loadingChat && (
                  <div className="flex gap-2.5 max-w-[85%] mr-auto">
                    <div className="flex-shrink-0 w-6 h-6 rounded flex items-center justify-center bg-emerald-100 text-emerald-700 animate-pulse font-bold">
                      ...
                    </div>
                    <div className="p-3 rounded-lg text-xs bg-white border border-slate-200 text-slate-400 animate-pulse w-24">
                      Loading...
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* message input field form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage(chatInput);
                }}
                className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
              >
                <input
                  type="text"
                  placeholder={uploadedFile ? "Ask follow-up questions..." : "Upload a resume first..."}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={loadingChat || !uploadedFile}
                  className="flex-1 bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500 placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  disabled={loadingChat || !chatInput.trim() || !uploadedFile}
                  className="p-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-all disabled:opacity-40 flex items-center justify-center cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 fill-current" />
                </button>
              </form>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
