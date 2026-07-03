'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface WaveformProps {
  isPlaying: boolean;
  volumeLevel: number;
}

export default function Waveform({ isPlaying, volumeLevel }: WaveformProps) {
  // Let's render 19 vertical bars for a premium soundwave dashboard feel
  const totalBars = 19;
  const bars = Array.from({ length: totalBars });

  // Curated height coefficients to create a nice symmetric wave shape
  const waveShape = [0.15, 0.25, 0.4, 0.6, 0.8, 0.95, 1, 0.95, 0.8, 0.6, 0.4, 0.25, 0.15];
  const padShape = (index: number) => {
    const centerOffset = Math.abs(index - Math.floor(totalBars / 2));
    const shapeIndex = Math.max(0, waveShape.length - 1 - centerOffset);
    return waveShape[shapeIndex] || 0.25;
  };

  return (
    <div className="flex items-end justify-center space-x-1.5 h-16 w-full max-w-sm mx-auto">
      {bars.map((_, i) => {
        const coef = padShape(i);
        const targetHeight = isPlaying
          ? Math.max(6, 6 + volumeLevel * 48 * coef)
          : 6;

        return (
          <motion.div
            key={i}
            className="w-1.5 rounded-full bg-accent-primary"
            animate={{
              height: isPlaying ? [6, targetHeight, 6] : 6,
            }}
            transition={{
              duration: isPlaying ? 0.65 + (i % 3) * 0.12 : 0.3,
              repeat: isPlaying ? Infinity : 0,
              ease: 'easeInOut',
            }}
            style={{
              // Use a slight amber glow shadow for aesthetic premium detail
              boxShadow: isPlaying && volumeLevel > 0.05
                ? '0 0 10px rgba(217, 164, 65, 0.3)'
                : 'none',
            }}
          />
        );
      })}
    </div>
  );
}
