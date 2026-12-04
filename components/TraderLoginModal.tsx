'use client';

import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Server,
  User,
  X,
} from 'lucide-react';
import { AdminTraderUser } from '@/types/admin';

interface TraderLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (trader: AdminTraderUser) => void;
  currentAccountNumber?: string;
  /** When true the modal cannot be dismissed — login is mandatory. */
  mandatory?: boolean;
}

export function TraderLoginModal({
  isOpen,
  onClose,
  onLoginSuccess,
  currentAccountNumber,
  mandatory = false,
}: TraderLoginModalProps) {
  const [loginInput, setLoginInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [serverInput, setServerInput] = useState('JustMarkets-Demo2');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Broker server list (fallback until the admin directory loads)
  const [availableServers, setAvailableServers] = useState<string[]>([
    'JustMarkets-Demo2',
    'JustMarkets-Live',
    'JustMarkets-Pro',
    'Exness-MT5Real12',
    'Exness-MT5Real15',
    'Exness-Trial6',
    'ICMarketsSC-Live03',
    'ICMarketsSC-Demo01',
    'XMGlobal-MT5',
    'XMGlobal-MT5 Demo',
    'Pepperstone-Live',
    'Pepperstone-Demo',
    'FBS-Real',
    'FBS-Demo',
    'HFM-LiveServer01',
    'HFM-DemoServer',
    'OctaFX-Real',
    'OctaFX-Demo',
    'Deriv-Server-01',
    'Deriv-Demo',
  ]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      const res = await fetch('/api/trader/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          login: loginInput.trim(),
          password: passwordInput.trim(),
          server: serverInput,
        }),
      });

      const result = (await res.json()) as {
        success?: boolean;
        user?: AdminTraderUser;
        error?: string;
      };

      if (!res.ok || !result.success || !result.user) {
        setErrorMessage(
          result.error || 'Login failed. Please check credentials provided by admin.'
        );
        setLoading(false);
        return;
      }

      onLoginSuccess(result.user);
      onClose();
    } catch {
      setErrorMessage('Network connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3.5 sm:p-4 overflow-y-auto"
      onClick={mandatory ? undefined : onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xl my-6 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header matching MT5 Android/Desktop Title */}
        <div className="bg-[#0F172A] px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
              MT5
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white leading-tight">
                Login to an Existing Account
              </h2>
              <p className="text-[11px] text-slate-300">
                Sign in with credentials provided by your broker administrator
              </p>
            </div>
          </div>
          {!mandatory && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Server Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Broker Server
            </label>
            <div className="relative">
              <Server className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <select
                value={serverInput}
                onChange={(e) => setServerInput(e.target.value)}
                className="w-full h-10 pl-9 pr-8 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white font-mono text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
              >
                {availableServers.map((srv) => (
                  <option key={srv} value={srv}>
                    {srv}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Account Number / Login */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Login (Account Number or Email)
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                placeholder="e.g. 2002333507 or user@example.com"
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-300 text-xs sm:text-sm font-mono text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter trader password"
                className="w-full h-10 pl-9 pr-10 rounded-xl border border-slate-300 text-xs sm:text-sm font-mono text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <LogIn className="w-4 h-4 text-emerald-400" />
            )}
            <span>Sign In to Account</span>
          </button>
        </form>
      </div>
    </div>
  );
}
