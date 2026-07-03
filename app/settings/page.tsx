'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/fetcher';
import { useAuthStore } from '@/store/useAuthStore';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { User, Volume2, Save, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

interface VoiceItem {
  id: string;
  name: string;
  description: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, loading, initialized, checkSession } = useAuthStore();

  const [name, setName] = useState('');
  const [preferredVoiceId, setPreferredVoiceId] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    checkSession().then((currentUser) => {
      if (!currentUser && initialized) {
        router.push('/login');
      } else if (currentUser) {
        setName(currentUser.name);
        setPreferredVoiceId(currentUser.preferredVoiceId || '');
      }
    });
  }, [router, checkSession, initialized]);

  // Fetch list of available ElevenLabs voices
  const { data: voicesData, isLoading: voicesLoading } = useQuery<{ voices: VoiceItem[] }>({
    queryKey: ['voices'],
    queryFn: () => apiFetch('/api/voices'),
    enabled: !!user,
  });

  const voices = voicesData?.voices || [];

  // Profile update mutation
  const updateMutation = useMutation({
    mutationFn: (payload: { name: string; preferredVoiceId: string }) =>
      apiFetch('/api/auth/me', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: (data) => {
      setSuccessMsg('Settings saved successfully!');
      // Update local state details
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      // Reload user profile in Zustand auth store
      checkSession();
      setTimeout(() => setSuccessMsg(''), 3000);
    },
    onError: (err: any) => {
      alert(err.message || 'Failed to save settings');
    },
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({ name, preferredVoiceId });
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

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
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

        <h1 className="font-serif text-3xl font-bold tracking-tight text-text-primary mb-10 pb-4 border-b border-border/60">
          Account Settings
        </h1>

        {successMsg && (
          <div className="flex items-center space-x-2 p-4 bg-success/15 border border-success/35 text-success rounded-xl text-xs mb-6">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-8">
          {/* Profile Card */}
          <div className="bg-bg-surface border border-border/80 rounded-2xl p-6 shadow-sm space-y-6">
            <h3 className="font-serif text-lg font-bold text-text-primary flex items-center space-x-2">
              <User className="w-5 h-5 text-accent-primary" />
              <span>Reader Identity</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-primary">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-bg-primary border border-border/80 focus:border-accent-primary text-text-primary px-4 py-2.5 rounded-xl text-xs outline-none transition-all duration-200"
                />
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-primary">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full bg-bg-primary/50 border border-border/65 text-text-muted px-4 py-2.5 rounded-xl text-xs outline-none cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Voice Preferences Card */}
          <div className="bg-bg-surface border border-border/80 rounded-2xl p-6 shadow-sm space-y-6">
            <h3 className="font-serif text-lg font-bold text-text-primary flex items-center space-x-2">
              <Volume2 className="w-5 h-5 text-accent-primary" />
              <span>AI Narrator Preferences</span>
            </h3>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-primary">Narrator Voice</label>
                {voicesLoading ? (
                  <div className="flex items-center space-x-2 text-xs text-text-muted">
                    <Loader2 className="w-4 h-4 animate-spin text-accent-primary" />
                    <span>Loading available voice configurations...</span>
                  </div>
                ) : (
                  <select
                    value={preferredVoiceId}
                    onChange={(e) => setPreferredVoiceId(e.target.value)}
                    className="w-full bg-bg-primary border border-border/80 focus:border-accent-primary text-text-primary px-4 py-2.5 rounded-xl text-xs outline-none transition-all duration-200 cursor-pointer"
                  >
                    <option value="">Default Vapi Rachel Voice (Recommended)</option>
                    {voices.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} — {v.description}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <p className="text-[10px] text-text-muted leading-relaxed">
                The chosen voice model will be mapped onto new Book Assistants upon PDF text extraction. Existing book configurations will preserve their original assistants.
              </p>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center justify-center px-6 py-3 bg-accent-primary hover:bg-accent-primary/95 text-bg-primary font-bold text-xs tracking-tight rounded-xl transition-all duration-300 shadow-md shadow-accent-primary/5 hover-lift disabled:opacity-50"
              disabled={updateMutation.isPending}
            >
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-1.5" />
                  <span>Save Configuration</span>
                </>
              )}
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
