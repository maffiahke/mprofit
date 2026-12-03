'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';

function scorePassword(password: string): { score: number; label: string } {
  // 0..4 — length + character variety, tuned for the 8-char minimum policy
  if (!password) return { score: 0, label: '' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;
  const labels = ['WEAK', 'FAIR', 'GOOD', 'STRONG'] as const;
  return { score, label: labels[Math.min(score, 4) - 1] ?? 'WEAK' };
}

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
  const strength = useMemo(
    () => (isFirstRunSetup ? scorePassword(password) : { score: 0, label: '' }),
    [isFirstRunSetup, password]
  );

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
    <div className="min-h-screen bg-[#060A13] text-white grid lg:grid-cols-[45fr_55fr]">
      {/* ── Left: operations status panel ─────────────────────────────── */}
      <aside
        className="relative hidden lg:flex flex-col justify-between p-12 xl:p-16"
        style={{
          backgroundImage:
            'linear-gradient(rgba(148,163,184,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.04) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-1/3 h-[480px] w-[480px] rounded-full"
          style={{
            background:
              'radial-gradient(closest-side, rgba(46,99,233,0.16), transparent)',
          }}
        />

        <div className="relative">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[13px] text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Trading Terminal</span>
          </Link>
        </div>

        <div className="relative max-w-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#2E63E9] flex items-center justify-center text-[13px] font-bold tracking-tight shrink-0">
              JM
            </div>
            <div>
              <div className="text-[15px] font-semibold tracking-tight">
                JustMarkets Operations
              </div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
                  Sys Operational
                </span>
              </div>
            </div>
          </div>

          <h1 className="mt-10 text-[32px] xl:text-[36px] font-semibold tracking-tight leading-[1.15] text-balance">
            Brokerage Administration &amp; Risk Console
          </h1>
          <p className="mt-4 text-[14px] leading-relaxed text-slate-400">
            Centralized control plane for trader onboarding, KYC compliance, payment gateway
            routing, execution server topology, and platform governance.
          </p>
        </div>

        <div className="relative">
          <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
                Access Policy
              </div>
              <div className="mt-1.5 text-[13px] font-medium text-slate-200">
                Signed Bearer Auth
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
                Credential Storage
              </div>
              <div className="mt-1.5 text-[13px] font-medium text-slate-200">
                Server-Side Scrypt
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
                Audit Trail
              </div>
              <div className="mt-1.5 text-[13px] font-medium text-slate-200">
                Persistent Event Log
              </div>
            </div>
          </div>
          <div className="mt-5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-slate-600">
            Session TTL 8h · TLS Required · All Actions Logged
          </div>
        </div>
      </aside>

      {/* ── Right: authentication ─────────────────────────────────────── */}
      <main className="relative flex flex-col bg-[#060A13]">
        {/* mobile brand header */}
        <div className="lg:hidden border-b border-white/10 px-5 py-4 flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-[#2E63E9] flex items-center justify-center text-[11px] font-bold shrink-0">
            JM
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold tracking-tight truncate">
              JustMarkets Operations
            </div>
            <div className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-500 truncate">
              Brokerage Administration Console
            </div>
          </div>
          <Link
            href="/"
            className="ml-auto shrink-0 inline-flex items-center gap-1.5 text-[12px] text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Terminal
          </Link>
        </div>

        <div className="flex-1 flex items-center justify-center p-5 sm:p-10">
          <div
            aria-hidden="true"
            className="lg:hidden pointer-events-none absolute inset-x-0 top-0 h-64"
            style={{
              background:
                'radial-gradient(60% 100% at 50% 0%, rgba(46,99,233,0.14), transparent)',
            }}
          />

          <div className="relative w-full max-w-[440px] bg-[#0B1220] border border-white/10 rounded-xl p-7 sm:p-9 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#2E63E9]/10 border border-[#2E63E9]/25 flex items-center justify-center text-[#6C93F5] shrink-0">
                {isFirstRunSetup ? (
                  <KeyRound className="w-[18px] h-[18px]" />
                ) : (
                  <ShieldCheck className="w-[18px] h-[18px]" />
                )}
              </div>
              <div>
                <h2 className="text-[17px] font-semibold tracking-tight">
                  {isFirstRunSetup ? 'Initialize Admin Access' : 'Admin Sign In'}
                </h2>
                <p className="mt-0.5 text-[12px] text-slate-500">
                  {isFirstRunSetup
                    ? 'First-run setup · Claim your administrator credentials'
                    : 'Authorized brokerage personnel only'}
                </p>
              </div>
            </div>

            {checkingStatus ? (
              <div className="mt-8 space-y-3.5" aria-hidden="true">
                <div className="h-11 rounded-lg bg-white/5 animate-pulse" />
                <div className="h-11 rounded-lg bg-white/5 animate-pulse" />
                <div className="h-11 rounded-lg bg-white/5 animate-pulse" />
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                {isFirstRunSetup && (
                  <div className="p-3.5 rounded-lg bg-[#2E63E9]/10 border border-[#2E63E9]/25 text-[12px] leading-relaxed text-blue-200">
                    No server passcode is configured yet. Create the initial administrator
                    password to lock and access the console, or set{' '}
                    <span className="font-mono">ADMIN_PASSCODE</span> in server secrets.
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-[12.5px] font-medium text-red-300"
                  >
                    {error}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-[12px] font-medium text-slate-300 mb-1.5"
                  >
                    Administrator Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@justmarkets-terminal.com"
                      className="w-full h-11 pl-10 pr-3.5 rounded-lg bg-[#0E1626] border border-white/10 text-[13.5px] text-white placeholder:text-slate-600 focus:outline-none focus:border-[#2E63E9] focus:ring-2 focus:ring-[#2E63E9]/20 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-[12px] font-medium text-slate-300 mb-1.5"
                  >
                    {isFirstRunSetup
                      ? 'Create Password (min. 8 characters)'
                      : 'Password'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete={isFirstRunSetup ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={isFirstRunSetup ? 'Minimum 8 characters' : 'Enter password'}
                      className="w-full h-11 pl-10 pr-10 rounded-lg bg-[#0E1626] border border-white/10 text-[13.5px] text-white placeholder:text-slate-600 focus:outline-none focus:border-[#2E63E9] focus:ring-2 focus:ring-[#2E63E9]/20 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-md text-slate-500 hover:text-slate-300 transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {isFirstRunSetup && (
                  <>
                    <div aria-hidden="true" className="flex items-center gap-2 -mt-1">
                      <div className="flex gap-1 flex-1">
                        {[1, 2, 3, 4].map((seg) => (
                          <span
                            key={seg}
                            className="h-1 flex-1 rounded-full"
                            style={{
                              backgroundColor:
                                strength.score >= seg
                                  ? strength.score >= 4
                                    ? '#34D399'
                                    : strength.score >= 3
                                    ? '#FBBF24'
                                    : '#F87171'
                                  : 'rgba(148,163,184,0.18)',
                            }}
                          />
                        ))}
                      </div>
                      {strength.label && (
                        <span
                          className="font-mono text-[10px] uppercase tracking-[0.14em]"
                          style={{
                            color:
                              strength.score >= 4
                                ? '#34D399'
                                : strength.score >= 3
                                ? '#FBBF24'
                                : '#F87171',
                          }}
                        >
                          {strength.label}
                        </span>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="admin-confirm-password"
                        className="block text-[12px] font-medium text-slate-300 mb-1.5"
                      >
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="admin-confirm-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter password"
                          className="w-full h-11 pl-10 pr-3.5 rounded-lg bg-[#0E1626] border border-white/10 text-[13.5px] text-white placeholder:text-slate-600 focus:outline-none focus:border-[#2E63E9] focus:ring-2 focus:ring-[#2E63E9]/20 transition-colors"
                        />
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 !mt-6 rounded-lg bg-[#2E63E9] hover:bg-[#3B76F5] disabled:opacity-50 disabled:cursor-not-allowed text-white text-[13.5px] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:hover:bg-[#2E63E9]"
                >
                  <span>
                    {submitting
                      ? 'Verifying…'
                      : isFirstRunSetup
                      ? 'Claim Admin Account & Continue'
                      : 'Sign In to Console'}
                  </span>
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </button>
              </form>
            )}

            <div className="mt-7 pt-5 border-t border-white/[0.07] flex items-center justify-between">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-slate-600">
                TLS Encrypted Session
              </span>
              <Link
                href="/"
                className="text-[12px] font-medium text-[#6C93F5] hover:text-[#8CA9F7] hover:underline transition-colors"
              >
                Open Trading Terminal
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
