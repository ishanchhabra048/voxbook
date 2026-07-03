'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Radio, Mic, AlertCircle, Loader2 } from 'lucide-react';
import { CallStatus } from '@/store/useCallStore';

interface VoiceOrbProps {
  status: CallStatus;
  volumeLevel: number; // 0 to 1
  isMuted?: boolean;
}

export default function VoiceOrb({ status, volumeLevel, isMuted = false }: VoiceOrbProps) {
  // Volume scaling amplifier
  const volumeAmp = 1 + volumeLevel * 0.45;

  // Decide colors based on states
  const getOrbColor = () => {
    if (status === 'error') return 'bg-danger shadow-danger/25';
    if (status === 'connecting') return 'bg-accent-primary shadow-accent-primary/20 animate-pulse';
    if (status === 'connected') {
      return isMuted
        ? 'bg-text-muted shadow-text-muted/15'
        : 'bg-accent-secondary shadow-accent-secondary/30';
    }
    return 'bg-accent-primary shadow-accent-primary/20';
  };

  const getGlowColor = () => {
    if (status === 'error') return 'rgba(242, 107, 107, 0.4)';
    if (status === 'connected') {
      return isMuted ? 'rgba(154, 148, 136, 0.3)' : 'rgba(76, 110, 245, 0.5)';
    }
    return 'rgba(217, 164, 65, 0.4)';
  };

  // Check user animation preference
  const isReducedMotion = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

  const idleTransition = isReducedMotion
    ? {}
    : {
        duration: 3,
        repeat: Infinity,
        ease: 'easeInOut',
      };

  return (
    <div className="relative flex items-center justify-center w-72 h-72 mx-auto">
      {/* Outer ambient glowing canvas */}
      <motion.div
        className="absolute inset-0 rounded-full blur-[48px] opacity-45 pointer-events-none"
        style={{ backgroundColor: getGlowColor() }}
        animate={
          status === 'idle' && !isReducedMotion
            ? { scale: [0.85, 1.05, 0.85] }
            : status === 'connected' && !isMuted
            ? { scale: [1, volumeAmp * 1.15, 1] }
            : { scale: 1 }
        }
        transition={status === 'idle' ? (idleTransition as any) : { duration: 0.15 }}
      />

      {/* Connecting spinner ring */}
      {status === 'connecting' && (
        <div className="absolute inset-4 rounded-full border-2 border-accent-primary/20 border-t-accent-primary animate-spin pointer-events-none" />
      )}

      {/* Inner Glowing core orb */}
      <motion.div
        className={`w-36 h-36 rounded-full flex items-center justify-center relative cursor-pointer border border-white/10 ${getOrbColor()} shadow-2xl transition-colors duration-500`}
        animate={
          status === 'idle' && !isReducedMotion
            ? { scale: [1, 1.05, 1] }
            : status === 'connected' && !isMuted
            ? { scale: volumeAmp }
            : status === 'error'
            ? { scale: [1, 0.96, 1] }
            : { scale: 1 }
        }
        transition={
          status === 'idle'
            ? (idleTransition as any)
            : status === 'error'
            ? { duration: 1.5, repeat: Infinity }
            : { duration: 0.1 }
        }
      >
        <div className="relative z-10 text-white">
          {status === 'idle' && <Radio className="w-8 h-8 animate-pulse text-bg-primary" />}
          {status === 'connecting' && <Loader2 className="w-8 h-8 animate-spin text-bg-primary" />}
          {status === 'connected' && (
            <motion.div
              animate={!isMuted && volumeLevel > 0.05 ? { scale: [1, 1.15, 1] } : {}}
              transition={{ repeat: Infinity, duration: 0.8 }}
            >
              <Mic className="w-8 h-8 text-white" />
            </motion.div>
          )}
          {status === 'error' && <AlertCircle className="w-8 h-8 text-white" />}
        </div>

        {/* Dynamic audio waves overlaying the orb shell */}
        {status === 'connected' && !isMuted && volumeLevel > 0.02 && (
          <>
            <motion.div
              className="absolute -inset-2.5 rounded-full border border-accent-secondary/50 pointer-events-none"
              animate={{ scale: [1, 1.25, 1.05], opacity: [0.6, 0.2, 0.6] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <motion.div
              className="absolute -inset-5 rounded-full border border-accent-secondary/20 pointer-events-none"
              animate={{ scale: [1, 1.45, 1], opacity: [0.4, 0.05, 0.4] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: 0.2 }}
            />
          </>
        )}
      </motion.div>
    </div>
  );
}
