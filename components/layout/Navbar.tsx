'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { BookOpen, Settings, LogOut, BarChart2, Menu, X, Sun, Moon } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/lib/utils';

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, checkSession } = useAuthStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    // Check initial user session
    checkSession();

    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [checkSession]);

  // Handle theme toggle
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    const htmlElement = document.documentElement;
    if (nextTheme === 'light') {
      htmlElement.classList.remove('dark');
      htmlElement.classList.add('light');
    } else {
      htmlElement.classList.remove('light');
      htmlElement.classList.add('dark');
    }
  };

  const soundwaveBars = [1, 2, 3, 4, 3, 2, 1];

  return (
    <nav
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-300',
        scrolled
          ? 'backdrop-blur-md bg-bg-surface/80 border-b border-border shadow-lg shadow-black/5'
          : 'bg-transparent border-b border-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2.5 group">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-bg-elevated border border-border group-hover:border-accent-primary transition-all duration-300">
              <BookOpen className="w-5 h-5 text-accent-primary group-hover:scale-105 transition-transform" />
              {/* Animated Soundwave overlay */}
              <div className="absolute bottom-1.5 flex space-x-0.5 justify-center items-end h-2">
                {soundwaveBars.map((bar, i) => (
                  <motion.div
                    key={i}
                    className="w-0.5 rounded-full bg-accent-primary"
                    animate={{ height: [2, bar * 3, 2] }}
                    transition={{
                      repeat: Infinity,
                      duration: 1 + i * 0.15,
                      ease: 'easeInOut',
                    }}
                  />
                ))}
              </div>
            </div>
            <span className="font-serif text-lg font-bold tracking-tight text-text-primary group-hover:text-accent-primary transition-colors">
              Voxbook <span className="font-sans font-light text-xs text-text-muted">Book AI</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className={cn(
                    'text-sm font-medium transition-colors hover:text-accent-primary',
                    pathname === '/dashboard' ? 'text-accent-primary font-semibold' : 'text-text-muted'
                  )}
                >
                  My Library
                </Link>

                {user.role === 'admin' && (
                  <Link
                    href="/admin/stats"
                    className={cn(
                      'flex items-center space-x-1 text-sm font-medium transition-colors hover:text-accent-primary',
                      pathname === '/admin/stats' ? 'text-accent-primary font-semibold' : 'text-text-muted'
                    )}
                  >
                    <BarChart2 className="w-4 h-4" />
                    <span>Admin Stats</span>
                  </Link>
                )}

                <Link
                  href="/settings"
                  className={cn(
                    'flex items-center space-x-1 text-sm font-medium transition-colors hover:text-accent-primary',
                    pathname === '/settings' ? 'text-accent-primary font-semibold' : 'text-text-muted'
                  )}
                >
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </Link>

                {/* Theme toggle */}
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg hover:bg-bg-elevated text-text-muted hover:text-text-primary transition-all duration-300"
                  aria-label="Toggle Theme"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>

                {/* Profile indicator & Logout */}
                <div className="flex items-center space-x-4 pl-4 border-l border-border">
                  <div className="flex flex-col items-end">
                    <span className="text-sm font-semibold text-text-primary leading-tight">
                      {user.name}
                    </span>
                    <span className="text-xs text-text-muted capitalize">
                      {user.role}
                    </span>
                  </div>
                  <button
                    onClick={() => logout()}
                    className="p-2 rounded-lg bg-bg-elevated border border-border text-danger hover:bg-danger hover:text-white transition-all duration-300 flex items-center justify-center"
                    title="Log Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-lg hover:bg-bg-elevated text-text-muted hover:text-text-primary transition-all duration-300"
                  aria-label="Toggle Theme"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                <Link
                  href="/login"
                  className="text-sm font-medium text-text-muted hover:text-accent-primary transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center px-4.5 py-2 text-sm font-medium text-bg-primary bg-accent-primary hover:bg-accent-primary/95 rounded-xl transition-all duration-300 shadow-md shadow-accent-primary/10 hover-lift font-semibold"
                >
                  Register Free
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-bg-elevated text-text-muted hover:text-text-primary transition-all duration-300"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-bg-elevated text-text-primary hover:bg-bg-surface border border-border"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-bg-surface border-b border-border py-4 px-4 space-y-3">
          {user ? (
            <>
              <div className="flex items-center space-x-3 pb-3 border-b border-border">
                <div className="w-9 h-9 rounded-full bg-accent-primary flex items-center justify-center text-bg-primary font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-semibold text-text-primary">{user.name}</div>
                  <div className="text-xs text-text-muted leading-tight">{user.email}</div>
                </div>
              </div>
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-medium text-text-primary hover:text-accent-primary"
              >
                My Library
              </Link>
              {user.role === 'admin' && (
                <Link
                  href="/admin/stats"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 py-2 text-sm font-medium text-text-primary hover:text-accent-primary"
                >
                  <BarChart2 className="w-4 h-4" />
                  <span>Admin Stats</span>
                </Link>
              )}
              <Link
                href="/settings"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-medium text-text-primary hover:text-accent-primary"
              >
                Settings
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full flex items-center space-x-2 py-2 text-sm font-medium text-danger hover:text-danger/80 text-left"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-medium text-text-primary text-center border border-border rounded-xl hover:bg-bg-elevated"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-semibold text-bg-primary bg-accent-primary text-center rounded-xl hover:bg-accent-primary/95 shadow-md shadow-accent-primary/10"
              >
                Register Free
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
