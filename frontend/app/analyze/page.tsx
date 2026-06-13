"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Sparkles, AlertTriangle, ArrowRight, CheckCircle2, ChevronRight, Loader2, Sparkle } from "lucide-react";
import { api, AnalyzeResponse } from "../../lib/api";
import ScoreCard from "../../components/ScoreCard";

export default function AnalyzePage() {
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<AnalyzeResponse | null>(null);
  // Client-side key setup removed in favor of backend GROQ_API_KEY config

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobDescription.trim()) return;

    setLoading(true);
    setError(null);
    
    try {
      const response = await api.analyze(jobDescription);
      setResults(response);
    } catch (err: any) {
      console.error(err);
      setError(
        err.message || "Analysis failed. Please check if the GROQ_API_KEY environment variable is configured on the backend and your resume was uploaded."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0F172A] py-10">
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="mb-10 text-left border-b border-border/20 pb-6">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground font-outfit">
            Resume Optimization Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
            Compare your resume against a job description to extract gaps, scores, and AI recommendations.
          </p>
        </div>

        {/* API Key Banner Removed */}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Job Description Input */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-xl">
              <h2 className="text-base font-bold text-foreground mb-4 flex items-center gap-2 tracking-tight">
                <Sparkle className="w-4 h-4 text-primary" />
                Target Job Description
              </h2>

              <form onSubmit={handleAnalyze} className="space-y-4">
                <div>
                  <textarea
                    rows={12}
                    placeholder="Paste the full job description here (skills, responsibilities, requirements)..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    className="w-full bg-slate-900/60 border border-border/60 rounded-xl p-4 text-sm text-foreground focus:outline-none focus:border-primary placeholder:text-muted-foreground/40 resize-none font-sans"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !jobDescription.trim()}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/95 transition-all disabled:opacity-50 shadow-lg shadow-primary/10 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Optimizing Resume...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      Run Match Analysis
                    </>
                  )}
                </button>
              </form>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs font-semibold text-red-400 flex items-start gap-2.5 shadow-md">
                <AlertTriangle className="w-4.5 h-4.5 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Right Panel: Results Display */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center py-24 bg-card/20 border border-dashed border-border/40 rounded-2xl p-8 text-center min-h-[500px]"
                >
                  <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                  <h3 className="text-md font-bold text-foreground">MYC RAG Pipeline In-Flight</h3>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm leading-relaxed">
                    Analyzing keywords, estimating alignment scores, extracting missing credentials, and writing bullet point suggestions.
                  </p>
                </motion.div>
              ) : results ? (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  {/* Scores Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ScoreCard
                      title="Job Description Match"
                      score={results.match_score}
                      subtitle="Fit"
                      description="Measures how well your skills, credentials, and work experience align with the job responsibilities."
                      gradientFrom="#3B82F6"
                      gradientTo="#1D4ED8"
                    />
                    <ScoreCard
                      title="ATS Compatibility"
                      score={results.ats_score}
                      subtitle="Score"
                      description="Evaluates resume optimization, parsing robustness, keyword formatting, and critical keyword density."
                      gradientFrom="#10B981"
                      gradientTo="#047857"
                    />
                  </div>

                  {/* Missing Skills Badge Cloud */}
                  <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-xl">
                    <h3 className="text-sm font-bold text-foreground mb-3 tracking-tight flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                      Critical Skills Gaps
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                      These keywords or skills are heavily emphasized in the job description but are weak or missing in your resume.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {results.missing_skills.length > 0 ? (
                        results.missing_skills.map((skill, index) => (
                          <span
                            key={index}
                            className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 select-none hover:bg-amber-500/15 transition-all"
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" /> No major skills gaps found! Excellent job.
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="bg-card border border-border/40 rounded-2xl p-6 shadow-xl">
                    <h3 className="text-sm font-bold text-foreground mb-4 tracking-tight flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-primary" />
                      Coach Recommendations
                    </h3>
                    <ul className="space-y-3">
                      {results.suggestions.map((suggestion, index) => (
                        <li key={index} className="flex items-start gap-2.5">
                          <ChevronRight className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                          <span className="text-xs text-muted-foreground leading-relaxed">
                            {suggestion}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Bullet Rewrites Side-by-Side */}
                  {results.bullet_rewrites && results.bullet_rewrites.length > 0 && (
                    <div className="space-y-4">
                      <h3 className="text-sm font-bold text-foreground tracking-tight px-1 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-emerald-400" />
                        Impactful Resume Bullet Rewrites
                      </h3>
                      
                      <div className="space-y-4">
                        {results.bullet_rewrites.map((rewrite, index) => (
                          <div
                            key={index}
                            className="bg-card border border-border/40 rounded-2xl p-5 shadow-xl space-y-3 relative overflow-hidden"
                          >
                            <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500" />
                            
                            <div className="space-y-2">
                              {/* Original */}
                              <div className="bg-slate-900/40 border border-border/20 rounded-xl p-3">
                                <span className="text-[10px] font-extrabold text-red-400 uppercase tracking-widest block mb-1">
                                  Original Bullet
                                </span>
                                <p className="text-xs text-muted-foreground leading-relaxed italic">
                                  "{rewrite.original}"
                                </p>
                              </div>

                              {/* Suggestion */}
                              <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-3">
                                <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-widest block mb-1">
                                  Optimized Version (AI Rewrite)
                                </span>
                                <p className="text-xs text-foreground font-medium leading-relaxed">
                                  "{rewrite.rewritten}"
                                </p>
                              </div>
                            </div>

                            {/* Reasoning */}
                            <div className="pt-1 text-left">
                              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block mb-0.5">
                                Optimization Reason
                              </span>
                              <p className="text-[11px] text-muted-foreground leading-relaxed">
                                {rewrite.reason}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="flex flex-col items-center justify-center py-24 bg-card/40 border border-border/20 rounded-2xl p-8 text-center min-h-[500px]">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 border border-border flex items-center justify-center mb-4 text-muted-foreground shadow-md">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="text-md font-bold text-foreground">Waiting for Job Description</h3>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm leading-relaxed">
                    Paste your target job description on the left, then trigger the analysis engine to view optimized ATS scoring and resume updates.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
