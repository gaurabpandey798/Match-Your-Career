"use client";

import React from "react";
import { User, Compass, Server } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface ChatMessageProps {
  role: "user" | "assistant" | "system";
  content: string;
}

export default function ChatMessage({ role, content }: ChatMessageProps) {
  const isUser = role === "user";
  const isSystem = role === "system";

  if (isSystem) {
    return (
      <div className="flex items-center justify-center gap-2 py-3 px-4 my-2 rounded-xl bg-slate-950/40 border border-slate-800/40 max-w-2xl mx-auto">
        <Server className="w-4 h-4 text-primary" />
        <span className="text-xs text-muted-foreground font-mono">{content}</span>
      </div>
    );
  }

  return (
    <div
      className={`flex w-full gap-4 py-6 px-4 md:px-6 border-b border-border/20 ${
        isUser ? "bg-slate-900/10" : "bg-slate-900/40"
      }`}
    >
      <div className="max-w-4xl mx-auto flex gap-4 w-full">
        {/* Avatar */}
        <div
          className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center border ${
            isUser
              ? "bg-primary/20 border-primary/30 text-primary"
              : "bg-emerald-500/20 border-emerald-500/30 text-emerald-400"
          }`}
        >
          {isUser ? <User className="w-4 h-4" /> : <Compass className="w-4 h-4" />}
        </div>

        {/* Content Bubble */}
        <div className="flex-grow overflow-hidden space-y-1">
          <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">
            {isUser ? "You" : "MYC Coach"}
          </div>
          <div className="prose prose-invert max-w-none text-slate-300 space-y-2 text-sm leading-relaxed">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}
