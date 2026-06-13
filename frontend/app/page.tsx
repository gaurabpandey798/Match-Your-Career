"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Compass, Sparkles, LayoutDashboard, MessageSquare, ArrowRight, BrainCircuit, FileSearch, ShieldCheck, AlertCircle } from "lucide-react";
import FileUpload from "../components/FileUpload";

export default function LandingPage() {
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring" as const, stiffness: 100, damping: 15 },
    },
  };

  return (
    <div className="relative min-h-screen bg-[#0F172A] overflow-hidden flex flex-col items-center">
      {/* Dynamic background lights */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[45%] h-[45%] rounded-full bg-blue-500/5 blur-[120px] pointer-events-none" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-16 pb-24 z-10 flex flex-col items-center">
        {/* Hero Details */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center max-w-3xl mx-auto flex flex-col items-center"
        >
          {/* Sparkle Tag */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary tracking-wide mb-6 uppercase"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Next-Gen RAG Recruiter Analytics
          </motion.div>

          {/* Heading */}
          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight text-foreground leading-[1.15] mb-6 font-outfit"
          >
            Navigate Your Career With <span className="bg-gradient-to-r from-blue-400 via-primary to-blue-600 bg-clip-text text-transparent">AI Precision</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={itemVariants}
            className="text-lg text-muted-foreground leading-relaxed max-w-2xl mb-10"
          >
            Upload your resume to instantly calculate ATS scores, uncover missing key skills, rewrite low-impact bullet points, and chat directly with your dedicated AI Career Coach.
          </motion.p>

          {/* File Upload / Dashboard Links Area */}
          <motion.div
            variants={itemVariants}
            className="w-full max-w-xl bg-card border border-border/40 p-6 rounded-2xl shadow-2xl backdrop-blur-sm mb-12"
          >
            {!uploadedFile ? (
              <div className="space-y-4">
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
                  <div className="flex items-center gap-2 text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/20 p-3.5 rounded-xl">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{uploadError}</span>
                  </div>
                )}
              </div>
            ) : (
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="space-y-6 text-left"
              >
                <div className="border-b border-border/40 pb-4">
                  <span className="text-xs font-semibold text-emerald-400 uppercase tracking-widest">Active Resume</span>
                  <h4 className="text-lg font-bold text-foreground mt-1 tracking-tight truncate">{uploadedFile}</h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Link
                    href="/analyze"
                    className="flex flex-col p-4 bg-slate-900 border border-border/50 rounded-xl hover:border-primary/50 hover:bg-slate-900/80 transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center mb-3 text-primary group-hover:scale-105 transition-all">
                      <LayoutDashboard className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-bold text-foreground flex items-center gap-1.5">
                      Analyze Resume <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                    <span className="text-xs text-muted-foreground mt-1">Get ATS scores and missing skills analysis.</span>
                  </Link>

                  <Link
                    href="/chat"
                    className="flex flex-col p-4 bg-slate-900 border border-border/50 rounded-xl hover:border-emerald-500/50 hover:bg-slate-900/80 transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-3 text-emerald-400 group-hover:scale-105 transition-all">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-bold text-foreground flex items-center gap-1.5">
                      Coach Chat <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                    <span className="text-xs text-muted-foreground mt-1">Ask questions, brainstorm cover letters, etc.</span>
                  </Link>
                </div>
              </motion.div>
            )}
          </motion.div>
        </motion.div>

        {/* Feature Grid */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mt-8"
        >
          <div className="bg-card/40 border border-border/20 rounded-2xl p-6 relative overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center mb-4 text-blue-400">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-foreground mb-1.5 tracking-tight">RAG Context Engine</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Splits your resume text into semantic chunks and creates index embeddings locally using Sentence Transformers.
            </p>
          </div>

          <div className="bg-card/40 border border-border/20 rounded-2xl p-6 relative overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center mb-4 text-violet-400">
              <FileSearch className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-foreground mb-1.5 tracking-tight">Interactive Analytics</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Evaluates match parameters against specific job descriptions to instantly score ATS performance and keywords.
            </p>
          </div>

          <div className="bg-card/40 border border-border/20 rounded-2xl p-6 relative overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-foreground mb-1.5 tracking-tight">Privacy Focused</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Vector computations run locally on your files. Key parameters can be configured with your browser-local API keys.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
