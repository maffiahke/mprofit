'use client';

import React, { useState } from 'react';
import { Check, KeyRound, Save } from 'lucide-react';
import { AdminSettings } from '@/types/admin';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';

interface SettingsSectionProps {
  settings: AdminSettings;
  busy: boolean;
  onAction: (action: string, payload: Record<string, unknown>) => Promise<void>;
}

export function SettingsSection({ settings, busy, onAction }: SettingsSectionProps) {
  const { token, envConfigured } = useAdminAuth();

  const [platformName, setPlatformName] = useState(settings.platformName);
  const [supportEmail, setSupportEmail] = useState(settings.supportEmail);
  const [defaultDemoBalance, setDefaultDemoBalance] = useState(String(settings.defaultDemoBalance));
  const [defaultLeverage, setDefaultLeverage] = useState(settings.defaultLeverage);
  const [marginCallLevel, setMarginCallLevel] = useState(String(settings.marginCallLevel));
  const [stopOutLevel, setStopOutLevel] = useState(String(settings.stopOutLevel));
  const [requireKyc, setRequireKyc] = useState(settings.requireKycForWithdrawal);
  const [allowReg, setAllowReg] = useState(settings.allowNewRegistrations);
  const [maintenanceMode, setMaintenanceMode] = useState(settings.maintenanceMode);
  const [twoFactorEnforced, setTwoFactorEnforced] = useState(settings.twoFactorEnforced);
  const [savedNotice, setSavedNotice] = useState(false);

  // Security password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMessage, setPwMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pwBusy, setPwBusy] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(false);
    await onAction('updateSettings', {
      platformName,
      supportEmail,
      defaultDemoBalance: parseFloat(defaultDemoBalance) || 200,
      defaultLeverage,
      marginCallLevel: parseFloat(marginCallLevel) || 100,
      stopOutLevel: parseFloat(stopOutLevel) || 20,
      requireKycForWithdrawal: requireKyc,
      allowNewRegistrations: allowReg,
      maintenanceMode,
      twoFactorEnforced,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2600);
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMessage(null);
    if (newPassword.length < 8) {
      setPwMessage({ type: 'err', text: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwMessage({ type: 'err', text: 'New passwords do not match.' });
      return;
    }
    setPwBusy(true);
    try {
      const res = await fetch('/api/admin/auth/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setPwMessage({ type: 'err', text: json.error || 'Could not update password.' });
      } else {
        setPwMessage({ type: 'ok', text: 'Administrator password updated.' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch {
      setPwMessage({ type: 'err', text: 'Network error while updating password.' });
    } finally {
      setPwBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1.35fr_1fr] gap-6 items-start">
      {/* Platform Governance Form */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Platform &amp; Risk Parameters
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Global defaults applied to new client accounts and brokerage operations
            </p>
          </div>
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <Check className="w-3.5 h-3.5" />
              Saved
            </span>
          )}
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Brokerage Platform Name
              </label>
              <input
                type="text"
                required
                value={platformName}
                onChange={(e) => setPlatformName(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Operations Support Email
              </label>
              <input
                type="email"
                required
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Default Demo Balance (USD)
              </label>
              <input
                type="number"
                min="10"
                step="10"
                value={defaultDemoBalance}
                onChange={(e) => setDefaultDemoBalance(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Default Account Leverage
              </label>
              <select
                value={defaultLeverage}
                onChange={(e) => setDefaultLeverage(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
              >
                {['1:30', '1:100', '1:200', '1:300', '1:500', '1:1000'].map((lev) => (
                  <option key={lev} value={lev}>
                    {lev}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Margin Call Level (%)
              </label>
              <input
                type="number"
                min="20"
                value={marginCallLevel}
                onChange={(e) => setMarginCallLevel(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Stop Out Level (%)
              </label>
              <input
                type="number"
                min="5"
                value={stopOutLevel}
                onChange={(e) => setStopOutLevel(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 divide-y divide-slate-100">
            {[
              {
                label: 'Require KYC Before Withdrawal',
                desc: 'Block outbound settlement until identity verification passes.',
                value: requireKyc,
                toggle: () => setRequireKyc((v) => !v),
              },
              {
                label: 'Allow New Client Registrations',
                desc: 'Permit self-service onboarding on Demo and Live servers.',
                value: allowReg,
                toggle: () => setAllowReg((v) => !v),
              },
              {
                label: 'Enforce 2FA on Admin Actions',
                desc: 'Require verified session token checks for high-risk mutations.',
                value: twoFactorEnforced,
                toggle: () => setTwoFactorEnforced((v) => !v),
              },
              {
                label: 'Platform Maintenance Mode',
                desc: 'Suspend new order entry during scheduled liquidity upgrades.',
                value: maintenanceMode,
                toggle: () => setMaintenanceMode((v) => !v),
              },
            ].map((item) => (
              <div key={item.label} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-slate-900">{item.label}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                </div>
                <button
                  type="button"
                  onClick={item.toggle}
                  aria-pressed={item.value}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 cursor-pointer ${
                    item.value ? 'bg-[#1D4ED8] justify-end' : 'bg-slate-200 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-2xs" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={busy}
              className="h-10 px-5 rounded-lg bg-[#0F172A] hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Configuration</span>
            </button>
          </div>
        </div>
      </form>

      {/* Admin Security Credentials Panel */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2.5">
          <KeyRound className="w-4 h-4 text-slate-500" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">Administrator Credentials</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Rotate console login password on the server
            </p>
          </div>
        </div>

        <div className="p-6">
          {envConfigured ? (
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs leading-relaxed text-slate-600">
              Admin authentication is currently controlled by the{' '}
              <span className="font-mono font-semibold text-slate-900">ADMIN_PASSCODE</span>{' '}
              environment variable. Update it in your Secrets settings to rotate access.
            </div>
          ) : (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              {pwMessage && (
                <div
                  className={`p-3 rounded-lg text-xs font-medium border ${
                    pwMessage.type === 'ok'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}
                >
                  {pwMessage.text}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  New Password (min. 8 characters)
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <button
                type="submit"
                disabled={pwBusy}
                className="w-full h-10 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 text-sm font-medium transition-colors cursor-pointer"
              >
                {pwBusy ? 'Updating...' : 'Update Admin Password'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
