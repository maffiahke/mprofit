'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';

export default function AdminLoginPage() {
  const router = useRouter();
  const {
    token,
    initialized,
    envConfigured,
    checkingStatus,
    login,
    setupAdmin,
  } = useAdminAuth();

  const [email, setEmail] = useState('mwachalajay@gmail.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (token) {
      router.replace('/admin');
    }
  }, [token, router]);

  const isFirstRunSetup = !checkingStatus && !initialized && !envConfigured;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isFirstRunSetup) {
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      const res = await setupAdmin(email, password);
      setSubmitting(false);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.push('/admin');
      return;
    }

    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    router.push('/admin');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] grid lg:grid-cols-[1.05fr_1fr]">
      {/* Left Executive Panel */}
      <aside className="bg-[#0F172A] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Trading Terminal</span>
          </Link>

          <div className="mt-14 max-w-md">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#1D4ED8] rounded-md flex items-center justify-center font-bold text-sm tracking-tight text-white shrink-0">
                JM
              </div>
              <span className="text-lg font-semibold tracking-tight text-white">
                JustMarkets Operations
              </span>
            </div>

            <h1 className="mt-8 text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-tight text-balance">
              Brokerage Administration &amp; Risk Console
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-300">
              Centralized control plane for trader onboarding, KYC compliance, payment gateway
              routing, execution server topology, and platform governance.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div>
            <div className="text-slate-400">Access Policy</div>
            <div className="mt-1 font-medium text-white">Signed Bearer Auth</div>
          </div>
          <div>
            <div className="text-slate-400">Credential Hashing</div>
            <div className="mt-1 font-medium text-white">Server-Side Scrypt</div>
          </div>
          <div>
            <div className="text-slate-400">Audit Trail</div>
            <div className="mt-1 font-medium text-white">Real-Time Event Log</div>
          </div>
        </div>
      </aside>

      {/* Right Authentication Form */}
      <main className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-[420px] bg-white border border-slate-200 rounded-xl p-8">
          <div className="flex items-center gap-2.5 text-slate-900">
            <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-[#1D4ED8]">
              {isFirstRunSetup ? <KeyRound className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                {isFirstRunSetup ? 'Initialize Admin Access' : 'Admin Sign In'}
              </h2>
              <p className="text-xs text-slate-500">
                {isFirstRunSetup
                  ? 'First-run setup · Claim your administrator credentials'
                  : 'Authorized brokerage personnel only'}
              </p>
            </div>
          </div>

          {checkingStatus ? (
            <div className="mt-8 space-y-4">
              <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
              <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
              <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              {isFirstRunSetup && (
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-700">
                  No server passcode is configured yet. Create your initial administrator password
                  below to lock and access the console, or configure <span className="font-mono font-medium">ADMIN_PASSCODE</span> in server secrets.
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Administrator Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@justmarkets-terminal.com"
                    className="w-full h-11 pl-10 pr-3.5 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  {isFirstRunSetup ? 'Create Password (min. 8 characters)' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={isFirstRunSetup ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isFirstRunSetup ? 'Minimum 8 characters' : 'Enter password'}
                    className="w-full h-11 pl-10 pr-10 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {isFirstRunSetup && (
                <div>
                  <label
                    htmlFor="admin-confirm-password"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full h-11 pl-10 pr-3.5 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 mt-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>
                  {submitting
                    ? 'Verifying...'
                    : isFirstRunSetup
                    ? 'Claim Admin Account & Continue'
                    : 'Sign In to Console'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Protected Session</span>
            <Link href="/" className="text-[#1D4ED8] hover:underline font-medium">
              Open Trading Terminal
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
