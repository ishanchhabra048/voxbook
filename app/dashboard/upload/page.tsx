'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import PDFUploader from '@/components/book/PDFUploader';
import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function UploadPage() {
  const router = useRouter();
  const { user, loading, initialized, checkSession } = useAuthStore();

  useEffect(() => {
    checkSession().then((currentUser) => {
      if (!currentUser && initialized) {
        router.push('/login');
      }
    });
  }, [router, checkSession, initialized]);

  const handleUploadSuccess = (bookId: string) => {
    // Redirect to dashboard where processing states will update
    router.push('/dashboard');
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

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        {/* Back Link */}
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center space-x-1 text-xs text-text-muted hover:text-accent-primary transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Library</span>
          </Link>
        </div>

        {/* Content Wrapper */}
        <div className="py-8 flex items-center justify-center">
          <PDFUploader onUploadSuccess={handleUploadSuccess} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
