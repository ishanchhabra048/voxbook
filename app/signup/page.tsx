'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AuthLayout from '@/components/layout/AuthLayout';
import { Lock, Mail, User, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="font-serif text-2xl font-bold tracking-tight text-text-primary">
            Create an account
          </h1>
          <p className="text-xs text-text-muted">
            Register your reading profile to start digitizing and discussing your library.
          </p>
        </div>

        {error && (
          <div className="flex items-center space-x-2 p-3 bg-danger/10 border border-danger/25 text-danger rounded-xl text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-center space-x-2 p-3 bg-success/10 border border-success/25 text-success rounded-xl text-xs animate-pulse">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>Registration successful! Redirecting to login...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name field */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-primary" htmlFor="name">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-text-muted">
                <User className="w-4 h-4" />
              </span>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-bg-surface border border-border/80 focus:border-accent-primary text-text-primary placeholder:text-text-muted/60 pl-10 pr-4 py-2.5 rounded-xl text-xs outline-none transition-all duration-200"
                disabled={loading || success}
              />
            </div>
          </div>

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
                disabled={loading || success}
              />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-primary" htmlFor="password">
              Password
            </label>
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
                placeholder="At least 6 characters"
                className="w-full bg-bg-surface border border-border/80 focus:border-accent-primary text-text-primary placeholder:text-text-muted/60 pl-10 pr-4 py-2.5 rounded-xl text-xs outline-none transition-all duration-200"
                disabled={loading || success}
              />
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center px-4 py-3 bg-accent-primary hover:bg-accent-primary/95 text-bg-primary font-semibold text-xs tracking-tight rounded-xl transition-all duration-300 shadow-md shadow-accent-primary/5 hover-lift disabled:opacity-50"
            disabled={loading || success}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <span>Register Account</span>
            )}
          </button>
        </form>

        <div className="text-center text-xs text-text-muted">
          Already a reader?{' '}
          <Link href="/login" className="text-accent-primary font-semibold hover:underline">
            Sign in instead
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
