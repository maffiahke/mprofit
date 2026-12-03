'use client';

import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  Server,
  ShieldCheck,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { AdminTraderUser } from '@/types/admin';

interface TraderLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (trader: AdminTraderUser) => void;
  currentAccountNumber?: string;
}

interface SampleAccount {
  accountNumber: string;
  fullName: string;
  email: string;
  brokerName: string;
  brokerServer: string;
  accountMode: 'Real' | 'Demo';
  balance: number;
  samplePassword: string;
}

export function TraderLoginModal({
  isOpen,
  onClose,
  onLoginSuccess,
  currentAccountNumber,
}: TraderLoginModalProps) {
  const [loginInput, setLoginInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('Trader@2026');
  const [serverInput, setServerInput] = useState('JustMarkets-Demo2');
  const [showPassword, setShowPassword] = useState(false);
  const [savePassword, setSavePassword] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sample accounts loaded from admin API
  const [sampleAccounts, setSampleAccounts] = useState<SampleAccount[]>([]);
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
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);

  // Fetch registered accounts and servers
  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;
    fetch('/api/trader/auth')
      .then((res) => res.json())
      .then((data: { accounts?: SampleAccount[]; brokers?: { name: string }[] }) => {
        if (!isMounted) return;
        if (Array.isArray(data.accounts) && data.accounts.length > 0) {
          setSampleAccounts(data.accounts);
          // Default to first account or current
          if (!loginInput) {
            const target = currentAccountNumber
              ? data.accounts.find((a) => a.accountNumber === currentAccountNumber) || data.accounts[0]
              : data.accounts[0];
            if (target) {
              setLoginInput(target.accountNumber);
              setPasswordInput(target.samplePassword || 'Trader@2026');
              setServerInput(target.brokerServer);
            }
          }
        }
        if (Array.isArray(data.brokers) && data.brokers.length > 0) {
          setAvailableServers(data.brokers.map((b) => b.name));
        }
      })
      .catch(() => {
        // Fallback default sample accounts
        setSampleAccounts([
          {
            accountNumber: '2002333507',
            fullName: 'Mwachala Jay',
            email: 'mwachalajay@gmail.com',
            brokerName: 'JustMarkets',
            brokerServer: 'JustMarkets-Demo2',
            accountMode: 'Demo',
            balance: 200,
            samplePassword: 'Trader@2026',
          },
          {
            accountNumber: '2002334189',
            fullName: 'Daniel Okafor',
            email: 'd.okafor@meridianfx.io',
            brokerName: 'JustMarkets',
            brokerServer: 'JustMarkets-Live',
            accountMode: 'Real',
            balance: 14850.4,
            samplePassword: 'Trader@2026',
          },
          {
            accountNumber: '51084219',
            fullName: 'Priya Nair',
            email: 'priya.nair@quantdesk.sg',
            brokerName: 'Exness',
            brokerServer: 'Exness-MT5Real12',
            accountMode: 'Real',
            balance: 19620.75,
            samplePassword: 'Trader@2026',
          },
        ]);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, currentAccountNumber, loginInput]);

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

  const handleSelectSample = (acc: SampleAccount) => {
    setLoginInput(acc.accountNumber);
    setPasswordInput(acc.samplePassword);
    setServerInput(acc.brokerServer);
    setErrorMessage(null);
  };

  const handleCopyCredentials = (acc: SampleAccount, e: React.MouseEvent) => {
    e.stopPropagation();
    const text = `Login: ${acc.accountNumber}\nPassword: ${acc.samplePassword}\nServer: ${acc.brokerServer}`;
    navigator.clipboard?.writeText(text);
    setCopiedAccount(acc.accountNumber);
    setTimeout(() => setCopiedAccount(null), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3.5 sm:p-4 overflow-y-auto"
      onClick={onClose}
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
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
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
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              <span className="text-[11px] text-slate-400">
                Default: <span className="font-mono text-slate-600">Trader@2026</span>
              </span>
            </div>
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

          {/* Remember Password Checkbox */}
          <div className="flex items-center justify-between text-xs text-slate-600">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={savePassword}
                onChange={(e) => setSavePassword(e.target.checked)}
                className="w-4 h-4 rounded text-slate-900 border-slate-300 focus:ring-slate-900"
              />
              <span>Save password</span>
            </label>
            <span className="text-[11px] text-slate-400">
              Admin-managed credentials
            </span>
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

        {/* Quick Sample Accounts (Provided by Admin) */}
        {sampleAccounts.length > 0 && (
          <div className="px-5 pb-5 pt-3 bg-slate-50/80 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                <span>Accounts Given by Admin (1-Click Test)</span>
              </span>
              <span className="text-[10px] text-slate-400">Tap to autofill</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
              {sampleAccounts.map((acc) => {
                const isSelected = loginInput === acc.accountNumber;
                return (
                  <div
                    key={acc.accountNumber}
                    onClick={() => handleSelectSample(acc)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-blue-50/80 border-blue-400 ring-1 ring-blue-300'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-100/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-xs text-slate-900 truncate">
                          {acc.fullName}
                        </span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                            acc.accountMode === 'Real'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {acc.accountMode}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-600 mt-0.5">
                        #{acc.accountNumber} · ${acc.balance.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {acc.brokerName} ({acc.brokerServer})
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleCopyCredentials(acc, e)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors shrink-0"
                      title="Copy credentials"
                    >
                      {copiedAccount === acc.accountNumber ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
