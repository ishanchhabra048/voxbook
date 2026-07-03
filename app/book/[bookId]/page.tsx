'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/fetcher';
import { useAuthStore } from '@/store/useAuthStore';
import { useCallStore, CallStatus } from '@/store/useCallStore';
import { getVapiClient } from '@/lib/vapi-client';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import VoiceOrb from '@/components/voice/VoiceOrb';
import Waveform from '@/components/voice/Waveform';
import CallControls from '@/components/voice/CallControls';
import { ArrowLeft, History, Loader2, Sparkles, BookOpen, VolumeX, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function VoiceChatPage() {
  const router = useRouter();
  const params = useParams();
  const bookId = params.bookId as string;
  const queryClient = useQueryClient();

  const { user, loading: authLoading, initialized: authInitialized, checkSession } = useAuthStore();
  const {
    status,
    isMuted,
    volumeLevel,
    transcriptBuffer,
    conversationId,
    setStatus,
    setMuted,
    setVolumeLevel,
    addTranscriptMessage,
    setTranscriptBuffer,
    clearTranscript,
    setConversationId,
  } = useCallStore();

  const [callDuration, setCallDuration] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const durationCounterRef = useRef<number>(0);

  // Fetch book metadata
  const { data: bookData, isLoading: bookLoading, error: bookError } = useQuery({
    queryKey: ['book', bookId],
    queryFn: () => apiFetch(`/api/books/${bookId}`),
    enabled: !!user,
  });

  const book = bookData?.book;

  useEffect(() => {
    checkSession().then((currentUser) => {
      if (!currentUser && authInitialized) {
        router.push('/login');
      }
    });

    // Reset transcripts on mount
    clearTranscript();
    setStatus('idle');
    setMuted(false);
    setVolumeLevel(0);
    setConversationId(null);

    return () => {
      // Clean up Vapi call on unmount
      const vapi = getVapiClient();
      if (vapi) {
        vapi.stop();
        vapi.removeAllListeners();
      }
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [router, checkSession, authInitialized, clearTranscript, setStatus, setMuted, setVolumeLevel, setConversationId]);

  // Auto-scroll transcripts
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcriptBuffer]);

  // Handle call start
  const handleStartCall = async () => {
    try {
      setStatus('connecting');
      clearTranscript();
      setCallDuration(0);
      durationCounterRef.current = 0;

      // 1. Fetch book assistant details from backend
      const assistantConfig = await apiFetch(`/api/books/${bookId}/assistant`);
      const { vapiAssistantId } = assistantConfig;

      const vapi = getVapiClient();
      if (!vapi) {
        throw new Error('Vapi Web SDK failed to initialize');
      }

      // 2. Start Vapi SDK session
      await vapi.start(vapiAssistantId);

      // Setup listeners
      vapi.on('call-start', async () => {
        setStatus('connected');

        const callId = (vapi as any).getCallId() || `vapi-call-${Date.now()}`;

        // 3. Register Conversation record in Database
        try {
          const convRes = await apiFetch('/api/conversations', {
            method: 'POST',
            body: JSON.stringify({ bookId, vapiCallId: callId }),
          });
          setConversationId(convRes.conversation._id);
        } catch (dbErr) {
          console.error('Failed to create DB conversation record:', dbErr);
        }

        // Start call duration timer
        timerRef.current = setInterval(() => {
          setCallDuration((prev) => {
            durationCounterRef.current = prev + 1;
            return prev + 1;
          });
        }, 1000);
      });

      vapi.on('volume-level', (level) => {
        // Safe check for mute level
        setVolumeLevel(level);
      });

      vapi.on('message', async (msg: any) => {
        if (msg.type === 'transcript' && msg.transcriptType === 'final') {
          const role = msg.role === 'user' ? 'user' : 'assistant';
          const text = msg.transcript;

          // Append to local store
          addTranscriptMessage(role, text);

          // Save transcript segment to DB if conversationId exists
          const activeConvId = useCallStore.getState().conversationId;
          if (activeConvId) {
            try {
              await apiFetch(`/api/conversations/${activeConvId}/messages`, {
                method: 'POST',
                body: JSON.stringify({ role, content: text }),
              });
            } catch (saveErr) {
              console.error('Failed to persist transcript segment:', saveErr);
            }
          }
        }
      });

      vapi.on('call-end', async () => {
        setStatus('idle');
        setVolumeLevel(0);

        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }

        // Finalize conversation duration in DB
        const activeConvId = useCallStore.getState().conversationId;
        if (activeConvId) {
          try {
            await apiFetch(`/api/conversations/${activeConvId}/end`, {
              method: 'PATCH',
              body: JSON.stringify({ durationSeconds: durationCounterRef.current }),
            });
            // Invalidate conversations list queries to show latest in history
            queryClient.invalidateQueries({ queryKey: ['conversations', bookId] });
          } catch (endErr) {
            console.error('Failed to finalize conversation:', endErr);
          }
        }
      });

      vapi.on('error', (err) => {
        console.error('Vapi SDK connection error:', err);
        setStatus('error');
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      });

    } catch (err: any) {
      console.error(err);
      setStatus('error');
    }
  };

  // Handle call end
  const handleEndCall = () => {
    const vapi = getVapiClient();
    if (vapi) {
      vapi.stop();
    }
  };

  // Handle mute toggle
  const handleMuteToggle = () => {
    const vapi = getVapiClient();
    if (vapi) {
      const nextMuteState = !isMuted;
      vapi.setMuted(nextMuteState);
      setMuted(nextMuteState);
    }
  };

  if (authLoading || !authInitialized || bookLoading) {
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

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 relative z-10 flex flex-col lg:grid lg:grid-cols-12 lg:gap-8 h-[calc(100vh-64px-56px)]">
        {/* Left Side: Interface Controls (8 cols on lg) */}
        <div className="lg:col-span-7 flex flex-col justify-between py-4 space-y-6">
          {/* Header metadata details */}
          <div className="flex items-center justify-between pb-4 border-b border-border/60">
            <div className="flex items-center space-x-3">
              <Link
                href="/dashboard"
                className="p-2 rounded-lg bg-bg-surface hover:bg-bg-elevated text-text-muted hover:text-text-primary border border-border"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <h1 className="font-serif text-xl font-bold text-text-primary line-clamp-1">
                  {book.title}
                </h1>
                <p className="text-[10px] text-text-muted uppercase tracking-wider font-mono mt-0.5">
                  {book.author || 'AI COMPANION SESSION'}
                </p>
              </div>
            </div>

            <Link
              href={`/book/${bookId}/history`}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold text-text-primary bg-bg-surface border border-border hover:bg-bg-elevated rounded-xl transition-all duration-300 shadow-sm"
            >
              <History className="w-4 h-4 text-accent-primary" />
              <span>Transcripts</span>
            </Link>
          </div>

          {/* Voice Orb Area */}
          <div className="flex-1 flex flex-col items-center justify-center py-6">
            <VoiceOrb status={status} volumeLevel={volumeLevel} isMuted={isMuted} />
          </div>

          {/* Controls & Waveform */}
          <div className="space-y-6 pt-4 border-t border-border/60">
            {status === 'connected' && (
              <Waveform isPlaying={status === 'connected'} volumeLevel={volumeLevel} />
            )}
            <CallControls
              status={status}
              isMuted={isMuted}
              duration={callDuration}
              onMuteToggle={handleMuteToggle}
              onCallStart={handleStartCall}
              onCallEnd={handleEndCall}
            />
          </div>
        </div>

        {/* Right Side: Live Transcript Stream (5 cols on lg) */}
        <div className="mt-8 lg:mt-0 lg:col-span-5 border border-border/85 bg-bg-surface/50 rounded-2xl p-5 flex flex-col h-[400px] lg:h-full shadow-inner relative overflow-hidden">
          {/* Shading blur spot inside transcript */}
          <div className="absolute top-0 inset-x-0 h-10 bg-gradient-to-b from-bg-surface to-transparent pointer-events-none z-10" />

          <div className="flex items-center space-x-2 pb-3 border-b border-border/60 mb-4 z-10 relative">
            <Sparkles className="w-4 h-4 text-accent-primary animate-pulse" />
            <span className="text-xs font-semibold text-text-primary">Live Transcription</span>
          </div>

          {/* Timeline Feed Container */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-1 relative z-0">
            {transcriptBuffer.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <BookOpen className="w-8 h-8 text-text-muted/50 mb-3 animate-bounce" />
                <span className="text-[11px] text-text-muted leading-relaxed max-w-[200px]">
                  Audio utterances will stream here in real-time once the call establishes.
                </span>
              </div>
            ) : (
              transcriptBuffer.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex flex-col max-w-[85%] animate-[fadeIn_0.3s_ease-out]',
                      isUser ? 'ml-auto items-end' : 'mr-auto items-start'
                    )}
                  >
                    <div
                      className={cn(
                        'rounded-2xl p-3 text-xs leading-relaxed shadow-sm',
                        isUser
                          ? 'bg-accent-secondary/15 text-text-primary border border-accent-secondary/20 rounded-tr-none'
                          : 'bg-bg-surface text-text-primary border-l-2 border-l-accent-primary border-t border-r border-b border-border/60 rounded-tl-none'
                      )}
                    >
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={scrollRef} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
