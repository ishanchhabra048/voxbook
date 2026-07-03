'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen, Calendar, Trash2, Mic, AlertCircle, Loader2 } from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';

export interface BookItem {
  _id: string;
  title: string;
  author?: string;
  fileUrl: string;
  fileSizeBytes: number;
  pageCount: number;
  status: 'uploading' | 'processing' | 'ready' | 'failed';
  createdAt: string;
  updatedAt: string;
}

interface BookCardProps {
  book: BookItem;
  onDelete?: (bookId: string) => void;
  index: number;
}

export default function BookCard({ book, onDelete, index }: BookCardProps) {
  // Generate a premium gradient color pair based on the first letter of the book title
  const getGradient = (char: string) => {
    const code = char.toLowerCase().charCodeAt(0) || 0;
    const gradients = [
      'from-[#3E251C] to-[#6A3F2C]', // warm rust
      'from-[#1A2536] to-[#2E4360]', // deep ocean
      'from-[#13322B] to-[#215E51]', // emerald forest
      'from-[#2D1F38] to-[#513666]', // deep violet
      'from-[#4A3B12] to-[#80661F]', // antique brass
    ];
    return gradients[code % gradients.length];
  };

  const firstLetter = book.title.charAt(0).toUpperCase() || 'B';
  const coverGradient = getGradient(firstLetter);

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete "${book.title}"?`)) {
      onDelete?.(book._id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.05,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative flex flex-col bg-bg-surface hover:bg-bg-surface/90 border border-border/80 rounded-2xl overflow-hidden shadow-md transition-all duration-300 hover:translate-y-[-4px] hover:shadow-xl hover:shadow-accent-primary/5"
    >
      <Link href={book.status === 'ready' ? `/book/${book._id}` : '#'} className="flex flex-col flex-1 p-4">
        {/* Cover placeholder */}
        <div className={cn(
          "w-full h-44 rounded-xl flex flex-col justify-between p-4 relative overflow-hidden shadow-inner bg-gradient-to-br mb-4",
          coverGradient
        )}>
          {/* Subtle noise pattern overlay */}
          <div className="absolute inset-0 bg-white/[0.02] mix-blend-overlay" />
          <BookOpen className="w-5 h-5 text-white/50" />
          <span className="font-serif text-5xl font-black text-white/15 select-none align-middle self-center">
            {firstLetter}
          </span>
          <div className="flex justify-between items-end">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-white/80 bg-black/25 px-2 py-0.5 rounded-md backdrop-blur-sm">
              {book.pageCount ? `${book.pageCount} pgs` : 'PDF'}
            </span>
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 flex flex-col">
          <h4 className="font-serif text-base font-bold text-text-primary group-hover:text-accent-primary line-clamp-1 transition-colors duration-200">
            {book.title}
          </h4>
          {book.author && (
            <p className="text-xs text-text-muted mt-0.5 line-clamp-1">{book.author}</p>
          )}

          {/* Date and Badges */}
          <div className="flex items-center justify-between mt-auto pt-4 text-[11px] text-text-muted">
            <div className="flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5 text-text-muted/70" />
              <span>{formatDate(book.createdAt)}</span>
            </div>

            {/* Status indicator badge */}
            <div>
              {book.status === 'ready' && (
                <span className="inline-flex items-center space-x-1 text-[10px] font-medium text-accent-primary bg-accent-primary/10 px-2 py-0.5 rounded-full border border-accent-primary/20">
                  <Mic className="w-3 h-3" />
                  <span>Ready</span>
                </span>
              )}
              {book.status === 'processing' && (
                <span className="inline-flex items-center space-x-1 text-[10px] font-medium text-accent-secondary bg-accent-secondary/10 px-2 py-0.5 rounded-full border border-accent-secondary/20">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Processing</span>
                </span>
              )}
              {book.status === 'uploading' && (
                <span className="inline-flex items-center space-x-1 text-[10px] font-medium text-text-muted bg-bg-elevated px-2 py-0.5 rounded-full border border-border">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Uploading</span>
                </span>
              )}
              {book.status === 'failed' && (
                <span className="inline-flex items-center space-x-1 text-[10px] font-medium text-danger bg-danger/10 px-2 py-0.5 rounded-full border border-danger/20">
                  <AlertCircle className="w-3 h-3" />
                  <span>Failed</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>

      {/* Hover overlay delete action button */}
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <button
          onClick={handleDelete}
          className="p-1.5 rounded-lg bg-bg-elevated/90 hover:bg-danger text-text-muted hover:text-white border border-border/80 hover:border-danger transition-all duration-300 shadow-md backdrop-blur-sm"
          title="Delete book"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
