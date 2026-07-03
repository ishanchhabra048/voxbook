'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/fetcher';
import { useAuthStore } from '@/store/useAuthStore';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import BookCard, { BookItem } from '@/components/book/BookCard';
import { Plus, BookOpen, Upload, Loader2, Sparkles } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, loading, initialized, checkSession } = useAuthStore();

  useEffect(() => {
    checkSession().then((currentUser) => {
      if (!currentUser && initialized) {
        router.push('/login');
      }
    });
  }, [router, checkSession, initialized]);

  // Fetch user's books collection
  const { data, isLoading, error } = useQuery<{ books: BookItem[] }>({
    queryKey: ['books'],
    queryFn: () => apiFetch('/api/books'),
    enabled: !!user,
  });

  const books = data?.books || [];

  // Mutation to delete a book
  const deleteMutation = useMutation({
    mutationFn: (bookId: string) =>
      apiFetch(`/api/books/${bookId}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });

  const handleDeleteBook = (bookId: string) => {
    deleteMutation.mutate(bookId);
  };

  if (loading || !initialized) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-accent-primary animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex flex-col min-h-screen bg-bg-primary">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        {/* Header summary bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0 mb-10 pb-6 border-b border-border/60">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-text-primary">
              Private Library
            </h1>
            <p className="text-xs text-text-muted mt-1">
              Select an uploaded text to launch a spoken voice session.
            </p>
          </div>

          <Link
            href="/dashboard/upload"
            className="inline-flex items-center justify-center px-4.5 py-2.5 bg-accent-primary hover:bg-accent-primary/95 text-bg-primary font-semibold text-xs tracking-tight rounded-xl transition-all duration-300 shadow-md shadow-accent-primary/5 hover-lift"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Upload New Book</span>
          </Link>
        </div>

        {/* Loading / Error states */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-accent-primary animate-spin mb-4" />
            <span className="text-xs text-text-muted">Fetching library collection...</span>
          </div>
        )}

        {error && (
          <div className="text-center py-20 border border-border/80 rounded-2xl bg-bg-surface text-danger text-xs font-mono">
            An error occurred while loading books. Please try refreshing.
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !error && books.length === 0 && (
          <div className="max-w-md mx-auto text-center py-20 px-6 border-2 border-dashed border-border/80 rounded-2xl bg-bg-surface/50">
            <BookOpen className="w-12 h-12 text-text-muted/65 mx-auto mb-4 animate-pulse" />
            <h3 className="font-serif text-lg font-bold text-text-primary mb-2">
              Library is Empty
            </h3>
            <p className="text-xs text-text-muted mb-6 leading-relaxed">
              No works uploaded yet. Ingest your first PDF book or document to start discussions with it.
            </p>
            <Link
              href="/dashboard/upload"
              className="inline-flex items-center justify-center px-5 py-3 bg-bg-elevated border border-border hover:border-accent-primary/55 text-text-primary font-semibold text-xs rounded-xl transition-colors duration-300 shadow-sm"
            >
              <Upload className="w-4 h-4 mr-2 text-accent-primary" />
              <span>Import First PDF</span>
            </Link>
          </div>
        )}

        {/* Books Grid */}
        {!isLoading && !error && books.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {books.map((book, i) => (
              <BookCard
                key={book._id}
                book={book}
                index={i}
                onDelete={handleDeleteBook}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
