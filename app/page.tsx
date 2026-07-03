'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen, ArrowRight, Mic, ShieldAlert, Sparkles, MessageSquareCode } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function LandingPage() {
  const features = [
    {
      icon: <Mic className="w-5 h-5 text-accent-primary" />,
      title: 'Spoken Voice Dialogue',
      description: 'Discuss themes, chapters, and characters out loud with a highly responsive low-latency voice assistant.',
    },
    {
      icon: <Sparkles className="w-5 h-5 text-accent-primary" />,
      title: 'Scholarly AI Context',
      description: 'The assistant reads the entire text and references the direct contents to provide precise, text-grounded responses.',
    },
    {
      icon: <MessageSquareCode className="w-5 h-5 text-accent-primary" />,
      title: 'Session Transcripts',
      description: 'Keep track of all prior sessions, review historical transcripts, and easily resume prior context details.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-bg-primary overflow-hidden">
      {/* Background radial overlays */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-accent-secondary/5 rounded-full blur-[110px] pointer-events-none" />

      <Navbar />

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center w-full">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-accent-primary/10 border border-accent-primary/20 text-xs font-semibold text-accent-primary"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Voice-first Literary Companion</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-text-primary leading-[1.1]"
            >
              Have a conversation <br />
              with <span className="text-accent-primary">your books.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="text-text-muted text-base sm:text-lg leading-relaxed max-w-xl"
            >
              Upload any PDF book or literary work to instantly provision a dedicated AI voice assistant. Discuss themes, query chapters, and converse naturally in real-time.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col sm:flex-row gap-4 pt-4"
            >
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center px-6 py-3.5 border border-transparent text-sm font-semibold rounded-xl text-bg-primary bg-accent-primary hover:bg-accent-primary/95 transition-all duration-300 shadow-lg shadow-accent-primary/10 hover-lift w-full sm:w-auto"
                >
                  <span>Start Discussing Free</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </motion.div>
              <Link
                href="/login"
                className="inline-flex items-center justify-center px-6 py-3.5 border border-border bg-bg-surface hover:bg-bg-elevated text-sm font-semibold rounded-xl text-text-primary transition-all duration-300 w-full sm:w-auto"
              >
                Sign In
              </Link>
            </motion.div>
          </div>

          {/* Hero Right Visuals (Voice Orb + Soundwaves) */}
          <div className="lg:col-span-5 flex justify-center relative py-12 lg:py-0">
            {/* Pulsing ambient radial overlay */}
            <div className="absolute w-[300px] h-[300px] bg-accent-primary/5 rounded-full blur-[80px] pointer-events-none" />

            <div className="relative flex items-center justify-center">
              {/* Spinning orbit rings */}
              <div className="absolute w-80 h-80 rounded-full border border-border/40 border-dashed animate-[spin_40s_linear_infinite]" />
              <div className="absolute w-64 h-64 rounded-full border border-border/20 animate-[spin_20s_linear_infinite_reverse]" />

              {/* Breathing mock Voice Orb */}
              <motion.div
                className="w-40 h-40 rounded-full bg-accent-primary shadow-2xl shadow-accent-primary/20 border border-white/10 flex items-center justify-center relative cursor-pointer"
                animate={{
                  scale: [1, 1.05, 1],
                  boxShadow: [
                    '0 0 25px rgba(217, 164, 65, 0.2)',
                    '0 0 45px rgba(217, 164, 65, 0.4)',
                    '0 0 25px rgba(217, 164, 65, 0.2)',
                  ],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <div className="absolute inset-2.5 rounded-full bg-[#13161C] flex items-center justify-center">
                  <Mic className="w-8 h-8 text-accent-primary animate-pulse" />
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Feature Grid */}
        <section className="w-full mt-24 lg:mt-32">
          <div className="text-center max-w-xl mx-auto mb-16">
            <h3 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
              Re-imagine the reading experience
            </h3>
            <p className="text-xs text-text-muted mt-2">
              Combining classic typography with real-time vocal reasoning interfaces.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: 'easeOut' }}
                className="p-6 rounded-2xl bg-bg-surface border border-border/80 shadow-md hover:shadow-lg transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-xl bg-bg-elevated border border-border/60 flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h4 className="font-serif text-base font-bold text-text-primary mb-2">
                  {feature.title}
                </h4>
                <p className="text-xs text-text-muted leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
