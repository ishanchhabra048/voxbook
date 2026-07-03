'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const bars = [4, 6, 8, 10, 8, 6, 4];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-bg-primary transition-all duration-300">
      {/* Left Column: Form */}
      <div className="lg:col-span-5 flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-12 relative">
        <div className="absolute top-8 left-8">
          <Link href="/" className="flex items-center space-x-2">
            <BookOpen className="w-6 h-6 text-accent-primary" />
            <span className="font-serif text-lg font-bold text-text-primary">Voxbook</span>
          </Link>
        </div>
        <div className="max-w-md w-full mx-auto mt-8">
          {children}
        </div>
      </div>

      {/* Right Column: Visual illustration panel */}
      <div className="hidden lg:col-span-7 lg:flex flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-[#0F1115] via-[#151922] to-[#12141A] border-l border-border/45">
        {/* Decorative Radial glow spots */}
        <div className="absolute top-1/4 right-1/4 w-[350px] h-[350px] bg-accent-secondary/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] bg-accent-primary/5 rounded-full blur-[90px] pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center max-w-lg text-center px-8">
          {/* Animated floating Book element */}
          <motion.div
            className="w-48 h-56 rounded-2xl bg-bg-surface border border-border/80 shadow-2xl flex flex-col items-center justify-center p-6 mb-8 relative"
            animate={{
              y: [0, -14, 0],
              rotate: [0, 1.5, 0, -1.5, 0],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <div className="w-14 h-14 rounded-full bg-accent-primary/10 flex items-center justify-center mb-4">
              <BookOpen className="w-7 h-7 text-accent-primary" />
            </div>
            <div className="w-24 h-2 bg-text-primary/20 rounded mb-2" />
            <div className="w-16 h-2 bg-text-primary/10 rounded mb-2" />
            <div className="w-20 h-2 bg-text-primary/10 rounded mb-4" />

            {/* Simulated soundwave rising from the book */}
            <div className="flex space-x-1.5 justify-center items-end h-8 mt-2">
              {bars.map((maxVal, index) => (
                <motion.div
                  key={index}
                  className="w-1 bg-accent-secondary rounded-full"
                  animate={{
                    height: [4, maxVal * 3.5, 4],
                  }}
                  transition={{
                    duration: 1.2 + index * 0.15,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </div>
          </motion.div>

          <h2 className="font-serif text-3xl font-bold tracking-tight text-text-primary mb-4">
            Step into the dialogue.
          </h2>
          <p className="text-text-muted text-sm leading-relaxed max-w-sm">
            Read with your ears, speak with your books. Experience a scholarly conversational companion tailored directly to your library.
          </p>
        </div>
      </div>
    </div>
  );
}
