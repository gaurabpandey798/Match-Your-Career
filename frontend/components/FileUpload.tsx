"use client";

import React, { useState, useRef, DragEvent } from "react";
import { UploadCloud, FileText, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { api } from "../lib/api";

interface FileUploadProps {
  onUploadStart?: () => void;
  onUploadSuccess: (filename: string) => void;
  onUploadError: (error: string) => void;
}

export default function FileUpload({
  onUploadStart,
  onUploadSuccess,
  onUploadError,
}: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  const processFile = async (selectedFile: File) => {
    const validExtensions = [".pdf", ".docx", ".txt"];
    const fileExt = selectedFile.name.substring(selectedFile.name.lastIndexOf(".")).toLowerCase();
    
    if (!validExtensions.includes(fileExt)) {
      onUploadError("Unsupported file type. Please upload a PDF, DOCX, or TXT file.");
      return;
    }

    setFile(selectedFile);
    setIsUploading(true);
    setSuccess(false);
    if (onUploadStart) onUploadStart();

    try {
      await api.uploadResume(selectedFile);
      setSuccess(true);
      onUploadSuccess(selectedFile.name);
    } catch (err: any) {
      console.error("Upload error details:", err);
      onUploadError(err.message || "Failed to process and index the resume. Ensure the backend is running.");
      setFile(null);
    } finally {
      setIsUploading(false);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      onClick={onButtonClick}
      className={`relative border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center transition-all duration-300 cursor-pointer text-center select-none overflow-hidden ${
        dragActive
          ? "border-primary bg-primary/10 shadow-lg shadow-primary/5 scale-[1.01]"
          : "border-border/60 hover:border-primary/50 hover:bg-slate-900/40"
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".pdf,.docx,.txt"
        onChange={handleChange}
        disabled={isUploading}
      />

      {/* Decorative backdrop shapes */}
      <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-primary/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

      {isUploading ? (
        <div className="space-y-4 py-4 z-10">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
          <div>
            <p className="text-sm font-semibold text-foreground">Processing Resume...</p>
            <p className="text-xs text-muted-foreground mt-1">Parsing content and indexing in FAISS vector database</p>
          </div>
        </div>
      ) : success && file ? (
        <div className="space-y-4 py-4 z-10">
          <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" />
          <div>
            <p className="text-sm font-semibold text-foreground">Ingested Successfully!</p>
            <p className="text-xs text-muted-foreground mt-1 flex items-center justify-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> {file.name}
            </p>
          </div>
          <button
            type="button"
            className="text-xs font-semibold text-primary hover:underline"
            onClick={(e) => {
              e.stopPropagation();
              onButtonClick();
            }}
          >
            Upload a different file
          </button>
        </div>
      ) : (
        <div className="space-y-4 py-4 z-10">
          <div className="w-12 h-12 rounded-xl bg-slate-900 border border-border flex items-center justify-center mx-auto shadow-md">
            <UploadCloud className="w-6 h-6 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              <span className="text-primary">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-muted-foreground mt-1">PDF, DOCX, or TXT up to 10MB</p>
          </div>
        </div>
      )}
    </div>
  );
}
