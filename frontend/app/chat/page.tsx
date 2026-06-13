"use client";

import React, { useState, useEffect, useRef } from "react";
import { Send, Sparkles, Trash2, Cpu, Loader2, ArrowUpCircle, Compass, HelpCircle, FileCheck2 } from "lucide-react";
import { api } from "../../lib/api";
import ChatMessage from "../../components/ChatMessage";

interface Message {
  role: "user" | "assistant" | "system";
  content: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I am your MYC Coach. Ask me anything about your resume, such as:\n\n- **Write a cover letter intro** matching my profile.\n- **List my top 3 skills** with evidence from my work.\n- **Give me mock interview questions** based on my experience.\n- **Explain what gap areas** exist in my career history.\n\nHow can I help you take your career to the next level today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Quick Action prompts
  const quickActions = [
    { label: "Summarize top skills", prompt: "Summarize my top 5 skills based on my resume, including where I used them." },
    { label: "Draft cover letter hook", prompt: "Write a high-converting cover letter introduction hook matching my work experience." },
    { label: "Mock interview questions", prompt: "Generate 3 behavioral interview questions I should prepare for based on my experience." },
    { label: "Resume optimization tips", prompt: "Identify 3 areas of improvement in my resume structure or details." },
  ];

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Client-side key configuration checks removed

  const handleSendMessage = async (queryText: string) => {
    if (!queryText.trim() || loading) return;

    // Add user message to state
    const userMsg: Message = { role: "user", content: queryText };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      // Call backend chat API
      const response = await api.chat(queryText);
      const assistantMsg: Message = { role: "assistant", content: response.answer };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      const errorMsg: Message = {
        role: "assistant",
        content: `**Error:** ${err.message || "Failed to query the Career Coach. Please check if the backend server is running and a resume was uploaded."}`,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "Chat cleared! How can I help you analyze or improve your resume next?",
      },
    ]);
  };

  return (
    <div className="relative flex-1 flex flex-col bg-[#0F172A] overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 w-[60%] h-[60%] rounded-full bg-emerald-500/5 blur-[120px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

      {/* Main chat window */}
      <div className="flex-1 flex flex-col relative z-10 w-full overflow-hidden max-w-5xl mx-auto border-x border-border/20 bg-slate-950/20 backdrop-blur-sm">
        {/* Top Header */}
        <div className="h-14 border-b border-border/20 px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-4.5 h-4.5 text-emerald-400" />
            <h1 className="text-sm font-bold text-foreground tracking-tight">MYC Coach Chat</h1>
          </div>
          <button
            onClick={handleClearChat}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-border/40 hover:bg-slate-900/80 hover:text-red-400 text-muted-foreground text-xs font-semibold transition-all"
            title="Clear Chat History"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Chat
          </button>
        </div>

        {/* Message timeline */}
        <div className="flex-1 overflow-y-auto">
          {messages.map((msg, index) => (
            <ChatMessage key={index} role={msg.role} content={msg.content} />
          ))}
          {loading && (
            <div className="flex gap-4 py-6 px-4 md:px-6 border-b border-border/20 bg-slate-900/40">
              <div className="max-w-4xl mx-auto flex gap-4 w-full">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center border bg-emerald-500/20 border-emerald-500/30 text-emerald-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
                <div className="flex-grow space-y-1.5 pt-1.5">
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    MYC Coach
                  </div>
                  <div className="h-4 bg-slate-800 rounded w-1/4 animate-pulse" />
                  <div className="h-3 bg-slate-800 rounded w-2/3 animate-pulse" />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Bottom Input Console */}
        <div className="p-4 md:p-6 border-t border-border/20 bg-slate-950/60 backdrop-blur-md">
          {/* Quick actions panel */}
          {messages.length === 1 && (
            <div className="max-w-4xl mx-auto mb-4">
              <span className="text-[10px] font-extrabold text-muted-foreground uppercase tracking-widest block mb-2 px-1">
                Suggested Actions
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {quickActions.map((action, index) => (
                  <button
                    key={index}
                    onClick={() => handleSendMessage(action.prompt)}
                    className="text-left text-xs bg-slate-900 border border-border/50 rounded-xl p-3 hover:border-emerald-500/50 hover:bg-slate-900/80 text-muted-foreground hover:text-foreground font-medium transition-all flex items-center justify-between group cursor-pointer"
                  >
                    <span>{action.label}</span>
                    <Sparkles className="w-3.5 h-3.5 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex items-center gap-2">
            <input
              type="text"
              placeholder="Ask your coach (e.g. 'What projects show my python skill?')..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="flex-1 bg-slate-900/80 border border-border/60 rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none focus:border-emerald-500 placeholder:text-muted-foreground/40"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-3 rounded-xl bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-all disabled:opacity-40 flex items-center justify-center cursor-pointer shadow-lg shadow-emerald-500/5"
            >
              <Send className="w-4 h-4 fill-current" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
