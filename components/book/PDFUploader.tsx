'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, FileText, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { apiFetch } from '@/lib/fetcher';

interface PDFUploaderProps {
  onUploadSuccess?: (bookId: string) => void;
}

type UploadState = 'idle' | 'uploading' | 'processing' | 'success' | 'error';

export default function PDFUploader({ onUploadSuccess }: PDFUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [progress, setProgress] = useState(0);
  const [processingStep, setProcessingStep] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [fileName, setFileName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      uploadFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  const uploadFile = async (file: File) => {
    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
      setErrorMessage('Please upload a PDF file only.');
      setUploadState('error');
      return;
    }

    // Check size limit: 25MB
    if (file.size > 25 * 1024 * 1024) {
      setErrorMessage('File exceeds the maximum 25MB limit.');
      setUploadState('error');
      return;
    }

    setFileName(file.name);
    setUploadState('uploading');
    setProgress(10);

    const formData = new FormData();
    formData.append('file', file);

    try {
      // Step 1: Upload file to server
      setProgress(40);
      const uploadRes = await apiFetch('/api/books', {
        method: 'POST',
        body: formData,
      });

      const bookId = uploadRes.book._id;
      setProgress(100);

      // Step 2: Trigger text extraction + Vapi assistant creation
      setUploadState('processing');
      setProcessingStep('Extracting text contents...');

      // Update processing text steps sequentially for rich skeleton feeling
      const interval = setInterval(() => {
        setProcessingStep((prev) => {
          if (prev === 'Extracting text contents...') return 'Chunking segments & parsing pages...';
          if (prev === 'Chunking segments & parsing pages...') return 'Provisioning Vapi AI Assistant voice...';
          return 'Finalizing assistant connection...';
        });
      }, 3500);

      const processRes = await apiFetch(`/api/books/${bookId}/process`, {
        method: 'POST',
      });

      clearInterval(interval);
      setUploadState('success');

      // Trigger success callback
      setTimeout(() => {
        if (onUploadSuccess) {
          onUploadSuccess(bookId);
        }
      }, 1500);

    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'An error occurred during file ingestion');
      setUploadState('error');
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-bg-surface border border-border/80 rounded-2xl p-6 shadow-xl transition-all duration-300">
      <h3 className="font-serif text-xl font-bold text-text-primary mb-2 text-center">
        Upload Literary Work
      </h3>
      <p className="text-xs text-text-muted text-center mb-6">
        Supports PDF books up to 25MB. Text extraction and voice routing will be processed automatically.
      </p>

      <form
        onDragEnter={handleDrag}
        onSubmit={(e) => e.preventDefault()}
        className="relative"
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept=".pdf"
          onChange={handleChange}
        />

        <AnimatePresence mode="wait">
          {uploadState === 'idle' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={onButtonClick}
              className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 cursor-pointer transition-all duration-300 ${
                dragActive
                  ? 'border-accent-primary bg-accent-primary/5 scale-[1.02]'
                  : 'border-border/80 hover:border-accent-primary/55 bg-bg-primary/40 hover:bg-bg-primary/80'
              }`}
            >
              <div className="p-4 rounded-full bg-bg-elevated border border-border/80 text-accent-primary mb-4 group-hover:scale-105 transition-transform duration-300">
                <UploadCloud className="w-8 h-8" />
              </div>
              <span className="text-sm font-semibold text-text-primary mb-1">
                Drag & drop your PDF file
              </span>
              <span className="text-xs text-text-muted">
                or click to browse your storage
              </span>
            </motion.div>
          )}

          {uploadState === 'uploading' && (
            <motion.div
              key="uploading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center border border-border/80 bg-bg-primary/20 rounded-xl p-8"
            >
              <FileText className="w-10 h-10 text-accent-primary mb-4 animate-pulse" />
              <span className="text-sm font-semibold text-text-primary mb-2">
                Uploading {fileName.substring(0, 30)}...
              </span>
              {/* Progress bar container */}
              <div className="w-full bg-bg-elevated h-2.5 rounded-full overflow-hidden border border-border">
                <motion.div
                  className="bg-accent-primary h-full"
                  initial={{ width: '0%' }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <span className="text-xs text-text-muted mt-2">{progress}% completed</span>
            </motion.div>
          )}

          {uploadState === 'processing' && (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center border border-border/80 bg-bg-primary/20 rounded-xl p-8 relative overflow-hidden"
            >
              {/* Shimmer skeleton bar absolute effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-accent-primary/5 to-transparent -translate-x-full animate-[shimmer_2s_infinite] pointer-events-none" />

              <Loader2 className="w-10 h-10 text-accent-secondary mb-4 animate-spin" />
              <span className="text-sm font-semibold text-text-primary mb-2">
                AI Processing Pipeline Active
              </span>
              <span className="text-xs text-accent-primary animate-pulse font-mono">
                {processingStep}
              </span>

              {/* Skeleton visual block */}
              <div className="w-full space-y-2.5 mt-6">
                <div className="h-3.5 bg-bg-elevated rounded-full w-3/4 mx-auto animate-pulse" />
                <div className="h-3 bg-bg-elevated rounded-full w-1/2 mx-auto animate-pulse" />
                <div className="h-2.5 bg-bg-elevated rounded-full w-2/3 mx-auto animate-pulse" />
              </div>
            </motion.div>
          )}

          {uploadState === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center border border-success/30 bg-success/5 rounded-xl p-8"
            >
              {/* SVG path draw checked animation */}
              <motion.svg
                className="w-12 h-12 text-success mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <motion.path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
              </motion.svg>
              <span className="text-sm font-semibold text-text-primary mb-1">
                Ingested Successfully!
              </span>
              <span className="text-xs text-text-muted">
                Assistant created and ready for spoken conversation.
              </span>
            </motion.div>
          )}

          {uploadState === 'error' && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center border border-danger/30 bg-danger/5 rounded-xl p-8 text-center"
            >
              <AlertTriangle className="w-10 h-10 text-danger mb-4" />
              <span className="text-sm font-semibold text-text-primary mb-1">
                Upload Interrupted
              </span>
              <span className="text-xs text-danger mb-4 font-mono">
                {errorMessage}
              </span>
              <button
                onClick={() => setUploadState('idle')}
                className="px-4.5 py-2 text-xs font-semibold bg-bg-elevated hover:bg-bg-primary text-text-primary border border-border rounded-lg transition-colors duration-300"
              >
                Try Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
}
