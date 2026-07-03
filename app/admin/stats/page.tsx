'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/fetcher';
import { useAuthStore } from '@/store/useAuthStore';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Users, BookOpen, Clock, Loader2, ShieldAlert } from 'lucide-react';

interface StatsResponse {
  stats: {
    totalUsers: number;
    totalBooks: number;
    totalConversationMinutes: number;
  };
}

export default function AdminStatsPage() {
  const router = useRouter();
  const { user, loading, initialized, checkSession } = useAuthStore();

  useEffect(() => {
    checkSession().then((currentUser) => {
      if (!currentUser && initialized) {
        router.push('/login');
      } else if (currentUser && currentUser.role !== 'admin') {
        // Enforce RBAC client-side
        router.push('/dashboard');
      }
    });
  }, [router, checkSession, initialized]);

  // Fetch admin stats
  const { data, isLoading, error } = useQuery<StatsResponse>({
    queryKey: ['admin-stats'],
    queryFn: () => apiFetch('/api/admin/stats'),
    enabled: !!user && user.role === 'admin',
  });

  if (loading || !initialized) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-accent-primary animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') return null;

  const stats = data?.stats;

  return (
    <div className="flex flex-col min-h-screen bg-bg-primary">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-text-primary mb-2">
          Administrator Dashboard
        </h1>
        <p className="text-xs text-text-muted mb-10 pb-4 border-b border-border/60">
          Global analytics and resource monitoring metrics.
        </p>

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-accent-primary animate-spin mb-4" />
            <span className="text-xs text-text-muted">Analyzing resource metrics...</span>
          </div>
        )}

        {error && (
          <div className="flex items-center space-x-2 p-4 bg-danger/10 border border-danger/25 text-danger rounded-xl text-xs">
            <ShieldAlert className="w-5 h-5 flex-shrink-0" />
            <span>Unauthorized access or server metrics collection failed.</span>
          </div>
        )}

        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total Users */}
            <div className="bg-bg-surface border border-border/80 rounded-2xl p-6 shadow-sm flex items-center space-x-4">
              <div className="p-4 bg-accent-secondary/10 text-accent-secondary rounded-xl border border-accent-secondary/15">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-text-muted font-medium">Total Registered Readers</span>
                <h3 className="text-2xl font-bold text-text-primary font-mono mt-0.5">
                  {stats.totalUsers}
                </h3>
              </div>
            </div>

            {/* Total Books */}
            <div className="bg-bg-surface border border-border/80 rounded-2xl p-6 shadow-sm flex items-center space-x-4">
              <div className="p-4 bg-accent-primary/10 text-accent-primary rounded-xl border border-accent-primary/15">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-text-muted font-medium">Total Ingested Books</span>
                <h3 className="text-2xl font-bold text-text-primary font-mono mt-0.5">
                  {stats.totalBooks}
                </h3>
              </div>
            </div>

            {/* Discussion Minutes */}
            <div className="bg-bg-surface border border-border/80 rounded-2xl p-6 shadow-sm flex items-center space-x-4">
              <div className="p-4 bg-success/10 text-success rounded-xl border border-success/15">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-text-muted font-medium">Aggregated Dialogue Minutes</span>
                <h3 className="text-2xl font-bold text-text-primary font-mono mt-0.5">
                  {stats.totalConversationMinutes} mins
                </h3>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
