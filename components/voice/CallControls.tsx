'use client';

import React from 'react';
import { Mic, MicOff, PhoneOff, Phone, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { CallStatus } from '@/store/useCallStore';
import { formatDuration } from '@/lib/utils';

interface CallControlsProps {
  status: CallStatus;
  isMuted: boolean;
  duration: number; // in seconds
  onMuteToggle: () => void;
  onCallStart: () => void;
  onCallEnd: () => void;
}

export default function CallControls({
  status,
  isMuted,
  duration,
  onMuteToggle,
  onCallStart,
  onCallEnd,
}: CallControlsProps) {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 w-full">
      {/* Call Timer Display */}
      {(status === 'connected' || status === 'connecting') && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs font-mono tracking-widest text-text-muted bg-bg-elevated px-3 py-1 rounded-full border border-border"
        >
          {status === 'connecting' ? 'CONNECTING...' : formatDuration(duration)}
        </motion.div>
      )}

      {/* Control Actions Row */}
      <div className="flex items-center justify-center space-x-6">
        {status === 'idle' ? (
          <motion.button
            onClick={onCallStart}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center space-x-2.5 px-7 py-3.5 bg-accent-primary hover:bg-accent-primary/95 text-bg-primary font-serif font-bold text-sm tracking-tight rounded-xl shadow-lg shadow-accent-primary/10 hover-lift"
          >
            <Phone className="w-4 h-4 fill-current" />
            <span>Discuss Book Out Loud</span>
          </motion.button>
        ) : (
          <>
            {/* Mute button */}
            <motion.button
              onClick={onMuteToggle}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`p-3.5 rounded-full border transition-all duration-300 ${
                isMuted
                  ? 'bg-danger/10 border-danger/40 text-danger hover:bg-danger/20'
                  : 'bg-bg-elevated border-border text-text-primary hover:bg-bg-primary'
              }`}
              title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
              disabled={status === 'connecting'}
            >
              {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </motion.button>

            {/* End Call button */}
            <motion.button
              onClick={onCallEnd}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-4 rounded-full bg-danger text-white border border-danger/30 hover:bg-danger/90 hover:shadow-lg hover:shadow-danger/15 transition-all duration-300 flex items-center justify-center"
              title="End session"
            >
              <PhoneOff className="w-6 h-6" />
            </motion.button>
          </>
        )}
      </div>
    </div>
  );
}
