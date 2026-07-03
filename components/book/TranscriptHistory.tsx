'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/fetcher';
import { ChevronDown, ChevronUp, MessageSquare, Clock, Calendar, CheckSquare, History } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn, formatDate, formatDuration } from '@/lib/utils';

interface TranscriptHistoryProps {
  bookId: string;
}

interface ConversationItem {
  _id: string;
  vapiCallId: string;
  startedAt: string;
  endedAt?: string;
  durationSeconds?: number;
  status: 'active' | 'completed' | 'error';
}

export default function TranscriptHistory({ bookId }: TranscriptHistoryProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Fetch all conversation records for this book
  const { data, isLoading, error } = useQuery<{ conversations: ConversationItem[] }>({
    queryKey: ['conversations', bookId],
    queryFn: () => apiFetch(`/api/conversations?bookId=${bookId}`),
  });

  const conversations = data?.conversations || [];

  const toggleExpand = (id: string) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
    }
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center space-x-2 pb-2 border-b border-border/60">
        <History className="w-4 h-4 text-accent-primary" />
        <h3 className="font-serif text-lg font-bold text-text-primary">
          Conversation Archive
        </h3>
      </div>

      {isLoading && (
        <div className="text-center py-8 text-xs text-text-muted">
          Loading discussion archive...
        </div>
      )}

      {error && (
        <div className="text-center py-8 text-xs text-danger">
          Failed to load archive details.
        </div>
      )}

      {!isLoading && conversations.length === 0 && (
        <div className="text-center py-10 bg-bg-surface border border-border/80 rounded-2xl text-xs text-text-muted">
          No conversation history found for this work yet. Start your first voice session above!
        </div>
      )}

      <div className="space-y-3">
        {conversations.map((conv, index) => {
          const isExpanded = expandedId === conv._id;
          const isLatest = index === 0;

          return (
            <div
              key={conv._id}
              className="bg-bg-surface border border-border/80 rounded-xl overflow-hidden shadow-sm transition-all duration-300"
            >
              {/* Accordion Header */}
              <button
                onClick={() => toggleExpand(conv._id)}
                className="w-full flex items-center justify-between p-4 hover:bg-bg-elevated/45 text-left transition-colors duration-200"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <div className="p-2 bg-bg-elevated rounded-lg text-accent-primary border border-border">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-text-primary flex items-center space-x-2">
                      <span>Session on {formatDate(conv.startedAt)}</span>
                      {isLatest && (
                        <span className="text-[9px] uppercase tracking-wider font-semibold text-accent-primary bg-accent-primary/10 border border-accent-primary/20 px-1.5 py-0.5 rounded">
                          Resume Target
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 text-[10px] text-text-muted mt-0.5">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{conv.durationSeconds ? formatDuration(conv.durationSeconds) : '0:00'}</span>
                      </div>
                      <span>•</span>
                      <span className="capitalize">{conv.status}</span>
                    </div>
                  </div>
                </div>

                <div>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-text-muted" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-text-muted" />
                  )}
                </div>
              </button>

              {/* Accordion Content Panel */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                    className="overflow-hidden border-t border-border/60"
                  >
                    <ConversationMessagesPanel conversationId={conv._id} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Inner component to fetch messages lazily on accordion expand
interface MessagesPanelProps {
  conversationId: string;
}

interface MessageItem {
  _id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

function ConversationMessagesPanel({ conversationId }: MessagesPanelProps) {
  const { data, isLoading, error } = useQuery<{ messages: MessageItem[] }>({
    queryKey: ['conversation', conversationId],
    queryFn: () => apiFetch(`/api/conversations/${conversationId}`),
  });

  const messages = data?.messages || [];

  if (isLoading) {
    return <div className="text-center p-6 text-[11px] text-text-muted animate-pulse">Loading transcripts...</div>;
  }

  if (error) {
    return <div className="text-center p-6 text-[11px] text-danger">Failed to load transcripts.</div>;
  }

  if (messages.length === 0) {
    return (
      <div className="p-6 text-center text-[11px] text-text-muted">
        No utterances recorded in this session.
      </div>
    );
  }

  return (
    <div className="p-4 bg-bg-primary/30 space-y-4 max-h-[350px] overflow-y-auto">
      {messages.map((msg) => {
        const isUser = msg.role === 'user';
        return (
          <div
            key={msg._id}
            className={cn(
              'flex flex-col max-w-[80%]',
              isUser ? 'ml-auto items-end' : 'mr-auto items-start'
            )}
          >
            <div
              className={cn(
                'rounded-2xl p-3 text-xs leading-relaxed shadow-sm',
                isUser
                  ? 'bg-accent-secondary/10 text-text-primary border border-accent-secondary/20 rounded-tr-none'
                  : 'bg-bg-surface text-text-primary border-l-2 border-l-accent-primary border-t border-r border-b border-border/60 rounded-tl-none'
              )}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
            <span className="text-[9px] text-text-muted mt-1 px-1">
              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        );
      })}
    </div>
  );
}
