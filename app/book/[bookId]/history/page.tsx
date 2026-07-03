'use client';

import React, { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/fetcher';
import { useAuthStore } from '@/store/useAuthStore';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import TranscriptHistory from '@/components/book/TranscriptHistory';
import { ArrowLeft, Loader2, BookOpen, ShieldAlert } from 'lucide-react';
import Link from 'next/link';

export default function BookHistoryPage() {
  const router = useRouter();
  const params = useParams();
  const bookId = params.bookId as string;
  const { user, loading, initialized, checkSession } = useAuthStore();

  useEffect(() => {
    checkSession().then((currentUser) => {
      if (!currentUser && initialized) {
        router.push('/login');
      }
    });
  }, [router, checkSession, initialized]);

  // Fetch book details
  const { data, isLoading: bookLoading, error: bookError } = useQuery({
    queryKey: ['book', bookId],
    queryFn: () => apiFetch(`/api/books/${bookId}`),
    enabled: !!user,
  });

  const book = data?.book;

  if (loading || !initialized || bookLoading) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-accent-primary animate-spin" />
      </div>
    );
  }

  if (bookError || !book) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center text-center p-6">
          <ShieldAlert className="w-12 h-12 text-danger mb-4" />
          <h3 className="font-serif text-lg font-bold text-text-primary mb-2">Book Not Found</h3>
          <p className="text-xs text-text-muted mb-6">Failed to retrieve book metadata or unauthorized.</p>
          <Link href="/dashboard" className="text-accent-primary text-xs font-semibold hover:underline">
            Back to Library
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-bg-primary">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        {/* Back Link */}
        <div className="mb-6">
          <Link
            href={`/book/${bookId}`}
            className="inline-flex items-center space-x-1 text-xs text-text-muted hover:text-accent-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Voice Chat</span>
          </Link>
        </div>

        {/* Section Header */}
        <div className="mb-10 pb-4 border-b border-border/60">
          <span className="text-[10px] text-text-muted uppercase tracking-widest font-mono font-semibold">
            {book.author || 'AI COMPANION HISTORY'}
          </span>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-text-primary mt-1">
            "{book.title}" Archive
          </h1>
          <p className="text-xs text-text-muted mt-1">
            Browse through full conversation timeline segments and review transcripts of past discussion sessions.
          </p>
        </div>

        {/* Accordion History List */}
        <div className="bg-bg-surface border border-border/80 rounded-2xl p-6 shadow-sm">
          <TranscriptHistory bookId={bookId} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
