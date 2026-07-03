'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import AuthLayout from '@/components/layout/AuthLayout';
import { Lock, Mail, Loader2, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const loginFn = useAuthStore((state) => state.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      // Store in auth store
      loginFn(data.accessToken, data.user);

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Incorrect email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="font-serif text-2xl font-bold tracking-tight text-text-primary">
            Welcome back
          </h1>
          <p className="text-xs text-text-muted">
            Enter your credentials to enter your private library.
          </p>
        </div>

        {error && (
          <div className="flex items-center space-x-2 p-3 bg-danger/10 border border-danger/25 text-danger rounded-xl text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email field */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-primary" htmlFor="email">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-muted">
                <Mail className="w-4 h-4" />
              </span>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-bg-surface border border-border/80 focus:border-accent-primary text-text-primary placeholder:text-text-muted/60 pl-10 pr-4 py-2.5 rounded-xl text-xs outline-none transition-all duration-200"
                disabled={loading}
              />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-text-primary" htmlFor="password">
                Password
              </label>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-muted">
                <Lock className="w-4 h-4" />
              </span>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-bg-surface border border-border/80 focus:border-accent-primary text-text-primary placeholder:text-text-muted/60 pl-10 pr-4 py-2.5 rounded-xl text-xs outline-none transition-all duration-200"
                disabled={loading}
              />
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center px-4 py-3 bg-accent-primary hover:bg-accent-primary/95 text-bg-primary font-semibold text-xs tracking-tight rounded-xl transition-all duration-300 shadow-md shadow-accent-primary/5 hover-lift disabled:opacity-50"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Enter Reading Room</span>
            )}
          </button>
        </form>

        <div className="text-center text-xs text-text-muted">
          New reader?{' '}
          <Link href="/signup" className="text-accent-primary font-semibold hover:underline">
            Register an account
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
