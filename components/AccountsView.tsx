'use client';

import React, { useId, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Info,
  Menu,
  MoreVertical,
  Plus,
  PlusCircle,
  QrCode,
  RotateCcw,
  X,
  ArrowRight,
  LogOut,
  Trash2,
} from 'lucide-react';

// Postage-stamp style certificate with a star rosette, matching the MT5 reference icon.
function CertificateIcon({ className }: { className?: string }) {
  const maskId = `cert-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          {/* Everything white is painted, everything black is knocked out. */}
          <rect width="24" height="24" fill="#000" />
          {/* Certificate sheet */}
          <rect x="1.5" y="2.1" width="21" height="16.5" rx="1.7" fill="#fff" />
          {/* Ribbon tails */}
          <path d="M8.7 18 L14.1 18 L13.08 23.4 Z" fill="#fff" />
          <path d="M15.3 18 L20.7 18 L16.02 23.4 Z" fill="#fff" />
          {/* Stamp perforations along every edge */}
          {[5.4, 8.7, 12.3, 15.9, 19.5].map((x) => (
            <g key={x}>
              <circle cx={x} cy="2.1" r="0.66" fill="#000" />
              <circle cx={x} cy="18.6" r="0.66" fill="#000" />
            </g>
          ))}
          {[4.8, 8.4, 12, 15.6].map((y) => (
            <g key={y}>
              <circle cx="1.5" cy={y} r="0.66" fill="#000" />
              <circle cx="22.5" cy={y} r="0.66" fill="#000" />
            </g>
          ))}
          {/* Text lines */}
          <rect x="4.8" y="4.2" width="12.6" height="1.9" rx="0.95" fill="#000" />
          <rect x="4.8" y="7.9" width="3.4" height="1.8" rx="0.9" fill="#000" />
          {/* Rosette ring */}
          <circle cx="14.1" cy="14" r="5.4" fill="#000" />
          <circle cx="14.1" cy="14" r="4.2" fill="#fff" />
          {/* Star */}
          <path d="M14.1 11.58 L14.806 13.147 L16.383 13.24 L15.072 14.293 L15.515 15.921 L14.1 14.937 L12.685 15.921 L13.128 14.293 L11.817 13.24 L13.394 13.147 Z" fill="#000" />
        </mask>
      </defs>
      <rect width="24" height="24" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
}

export interface AccountProfile {
  id: string;
  clientName: string;
  brokerCompany: string;
  accountNumber: string;
  server: string;
  regionLabel: string;
  accountType: 'Demo' | 'Real';
  leverage: string;
  currency: string;
  /** Balance from the admin-registered account (set when logging in with credentials). */
  balance?: number;
  /** Admin win-rate control (percentage of trades rigged to win). */
  winRate?: number | null;
}

interface AccountsViewProps {
  accounts: AccountProfile[];
  activeAccountNumber: string;
  balance: number;
  equity: number;
  onOpenDrawer: () => void;
  onOpenBrokers: () => void;
  onSwitchAccount: (account: AccountProfile) => void;
  onDeleteAccount?: (account: AccountProfile) => void;
  onDeposit: (amount: number) => void;
  onResetAccount: () => void;
  isDesktopPanel?: boolean;
}

export const DEFAULT_ACCOUNTS: AccountProfile[] = [
  {
    id: 'acc-1',
    clientName: 'JustMarkets Client',
    brokerCompany: 'Just Global Markets Ltd.',
    accountNumber: '2002333507',
    server: 'JustMarkets-Demo',
    regionLabel: 'UK1, Hedge',
    accountType: 'Demo',
    leverage: '1:500',
    currency: 'USD',
  },
  {
    id: 'acc-2',
    clientName: 'JustMarkets Client',
    brokerCompany: 'Just Global Markets Ltd.',
    accountNumber: '1550516252',
    server: 'JustMarkets-Demo2',
    regionLabel: '0 , Hedging',
    accountType: 'Demo',
    leverage: '1:500',
    currency: 'USD',
  },
];

export function AccountsView({
  accounts,
  activeAccountNumber,
  balance,
  equity,
  onOpenDrawer,
  onOpenBrokers,
  onSwitchAccount,
  onDeleteAccount,
  onDeposit,
  onResetAccount,
  isDesktopPanel = false,
}: AccountsViewProps) {
  const normalizedActive = activeAccountNumber;

  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [modalMode, setModalMode] = useState<
    null | 'deposit' | 'qr' | 'info' | 'alerts'
  >(null);
  const [inspectedAccount, setInspectedAccount] = useState<AccountProfile | null>(null);
  const [depositAmount, setDepositAmount] = useState('100');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showCertificates, setShowCertificates] = useState(false);
  const [sheetAcc, setSheetAcc] = useState<AccountProfile | null>(null);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pressStart = useRef<{ x: number; y: number } | null>(null);

  const clearPress = () => {
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
    pressStart.current = null;
  };

  const handlePressStart = (acc: AccountProfile) => (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pressStart.current = { x: e.clientX, y: e.clientY };
    clearPress();
    pressTimer.current = setTimeout(() => {
      pressStart.current = null;
      pressTimer.current = null;
      setSheetAcc(acc);
    }, 450);
  };

  const handlePressMove = (e: React.PointerEvent) => {
    if (!pressStart.current) return;
    const dx = Math.abs(e.clientX - pressStart.current.x);
    const dy = Math.abs(e.clientY - pressStart.current.y);
    if (dx > 8 || dy > 8) clearPress();
  };
  const [certificateNames, setCertificateNames] = useState<string[]>([]);
  const certificateInputRef = useRef<HTMLInputElement | null>(null);

  // Never undefined: if no profile matches (session restoring, deleted
  // account, fresh state) render a safe placeholder card instead of crashing.
  const activeAccount =
    accounts.find((a) => a.accountNumber === normalizedActive) ||
    accounts[0] || ({
      id: 'acc-fallback',
      clientName: 'Trader',
      brokerCompany: 'Just Global Markets Ltd.',
      accountNumber: normalizedActive || '—',
      server: '—',
      regionLabel: 'Global',
      accountType: 'Real',
      leverage: '1:500',
      currency: 'USD',
    } as AccountProfile);
  const secondaryAccounts = accounts.filter(
    (a) => a.accountNumber !== activeAccount.accountNumber
  );

  const handleOpenDetails = (acc: AccountProfile, mode: 'qr' | 'info') => {
    setInspectedAccount(acc);
    setModalMode(mode);
  };

  if (showCertificates) {
    return (
      <div
        className={
          isDesktopPanel
            ? 'flex flex-col h-full bg-white'
            : 'fixed inset-0 z-50 flex flex-col bg-white'
        }
      >
        <header className="sticky top-0 z-20 flex items-center justify-between h-14 px-2.5 bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowCertificates(false)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 active:bg-slate-200 transition-colors text-[#111827]"
              aria-label="Back to accounts"
            >
              <ArrowLeft className="w-6 h-6 stroke-[2]" />
            </button>
            <h1 className="text-[20px] font-normal text-[#111827] tracking-[-0.01em]">
              Certificates
            </h1>
          </div>

          <button
            type="button"
            onClick={() => certificateInputRef.current?.click()}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 active:bg-slate-200 text-[#424242] transition-colors"
            aria-label="Add certificate"
            title="Add certificate"
          >
            <Plus className="w-[24px] h-[24px] stroke-[1.8]" />
          </button>
          <input
            ref={certificateInputRef}
            type="file"
            multiple
            accept=".pfx,.p12,.cer,.crt,.pem"
            className="hidden"
            onChange={(e) => {
              const picked = Array.from(e.target.files ?? []).map((f) => f.name);
              if (picked.length > 0) {
                setCertificateNames((prev) => Array.from(new Set([...prev, ...picked])));
              }
              e.target.value = '';
            }}
          />
        </header>

        <div className="flex-1 overflow-y-auto">
          {certificateNames.length === 0 ? (
            <p className="pt-[70px] px-6 text-center text-[13.5px] text-[#4b5563]">
              No installed certificates
            </p>
          ) : (
            <ul className="px-3 pt-3 space-y-2">
              {certificateNames.map((name) => (
                <li
                  key={name}
                  className="flex items-center gap-3.5 rounded-[14px] border border-slate-100 bg-white px-4 py-3 shadow-[0_2px_10px_rgba(15,23,42,0.05)]"
                >
                  <span className="w-[40px] h-[40px] rounded-[10px] bg-[#eef4ff] text-[#1976d2] flex items-center justify-center shrink-0">
                    <CertificateIcon className="w-[22px] h-[22px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium text-[#111827]">
                      {name}
                    </span>
                    <span className="block text-[13px] text-[#757575]">
                      Installed certificate
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#fafafa]">
      {/* Top App Bar matching Screenshot */}
      <header className="sticky top-0 z-20 flex items-center justify-between h-14 px-2.5 bg-white shrink-0">
        <div className="flex items-center gap-3">
          {!isDesktopPanel && (
            <button
              type="button"
              onClick={onOpenDrawer}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 active:bg-slate-200 transition-colors text-[#111827]"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6 stroke-[2]" />
            </button>
          )}
          <h1
            className={`text-[20px] font-normal text-[#111827] tracking-[-0.01em] ${
              isDesktopPanel ? 'pl-2' : ''
            }`}
          >
            Accounts
          </h1>
        </div>

        <div className="flex items-center gap-0.5 pr-0.5 relative">
          <button
            type="button"
            onClick={() => setShowCertificates(true)}
            className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-full hover:bg-slate-100 text-[#424242] transition-colors"
            aria-label="Broker certificates"
            title="Certificates"
          >
            <CertificateIcon className="w-[22px] h-[22px]" />
          </button>
          <button
            type="button"
            onClick={onOpenBrokers}
            className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-full hover:bg-slate-100 text-[#424242] transition-colors"
            aria-label="Add or open account"
            title="Find broker"
          >
            <Plus className="w-[24px] h-[24px] stroke-[1.8]" />
          </button>
          <button
            type="button"
            onClick={() => setShowMoreMenu((v) => !v)}
            className="min-w-[40px] min-h-[42px] flex items-center justify-center rounded-full hover:bg-slate-100 text-[#424242] transition-colors"
            aria-label="Account options"
          >
            <MoreVertical className="w-[22px] h-[22px] stroke-[1.8]" />
          </button>

          {showMoreMenu && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setShowMoreMenu(false)}
              />
              <div className="absolute right-1 top-12 z-30 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 min-w-[200px] text-[14px]">
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreMenu(false);
                    setModalMode('deposit');
                  }}
                  className="w-full px-4 py-2.5 text-left text-slate-800 hover:bg-slate-50"
                >
                  Deposit Demo Funds
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreMenu(false);
                    onResetAccount();
                  }}
                  className="w-full px-4 py-2.5 text-left text-slate-800 hover:bg-slate-50"
                >
                  Reset Demo ($200.00)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreMenu(false);
                    handleOpenDetails(activeAccount, 'info');
                  }}
                  className="w-full px-4 py-2.5 text-left text-slate-800 hover:bg-slate-50"
                >
                  Account Properties
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Scrollable Accounts Cards */}
      <div className="flex-1 overflow-y-auto px-3 pt-3 pb-6 space-y-3.5">
        {/* Primary Active Account Hero Card */}
        <div className="bg-white rounded-[16px] shadow-[0_2px_12px_rgba(15,23,42,0.06)] border border-slate-100/90 px-4 pt-4 pb-4 relative">
          {/* Top-right Demo Pill */}
          <div className="flex justify-end">
            <span
              className={`px-3.5 py-0.5 rounded-full text-[12.5px] font-medium leading-tight ${
                activeAccount.accountType === 'Demo'
                  ? 'bg-[#e6f7ed] text-[#15803d]'
                  : 'bg-blue-50 text-[#1976d2]'
              }`}
            >
              {activeAccount.accountType}
            </span>
          </div>

          {/* Centered JM Logo */}
          <div className="flex justify-center -mt-2">
            <div className="w-[46px] h-[46px] rounded-[8px] bg-[#0b63f6] flex items-center justify-center text-white font-medium text-[20px] tracking-tight shadow-xs">
              JM
            </div>
          </div>

          {/* Centered Client & Server Details */}
          <div className="text-center mt-2.5">
            <div className="text-[20px] font-bold text-[#111827] leading-snug">
              {activeAccount.clientName}
            </div>
            <div className="text-[14px] font-medium text-[#1976d2] mt-1 leading-snug">
              {activeAccount.brokerCompany}
            </div>
            <div className="text-[15px] font-normal text-[#757575] mt-2 inline-flex items-center justify-center gap-1.5">
              <span>
                {activeAccount.accountNumber} — {activeAccount.server}
              </span>
              <button
                type="button"
                onClick={() => handleOpenDetails(activeAccount, 'info')}
                className="text-[#757575] hover:text-[#111827] inline-flex items-center"
                aria-label="Account details"
              >
                <Info className="w-4 h-4 stroke-[1.8]" />
              </button>
            </div>
            <div className="text-[14.5px] font-normal text-[#757575] mt-0.5">
              {activeAccount.regionLabel}
            </div>
          </div>

          {/* Bottom Row: QR Code | Balance/Equity USD | Bell */}
          <div className="mt-4 pt-1 flex items-center justify-between">
            <button
              type="button"
              onClick={() => handleOpenDetails(activeAccount, 'qr')}
              className="p-2 -ml-1 rounded-full hover:bg-slate-100 text-[#6b7280] transition-colors"
              aria-label="Account QR code"
            >
              <QrCode className="w-[22px] h-[22px] stroke-[1.8]" />
            </button>

            <button
              type="button"
              onClick={() => setModalMode('deposit')}
              className="inline-flex items-baseline hover:opacity-80 transition-opacity cursor-pointer"
              title="Tap to deposit or manage demo balance"
            >
              <span className="text-[26px] font-normal text-[#111827] tabular-nums tracking-tight leading-none">
                {equity.toFixed(2)}
              </span>
              <span className="text-[14px] font-normal text-[#757575] ml-1.5">
                {activeAccount.currency}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setModalMode('alerts')}
              className="p-2 -mr-1 rounded-full hover:bg-slate-100 text-[#6b7280] transition-colors"
              aria-label="Account alerts"
            >
              <Bell className="w-[22px] h-[22px] stroke-[1.8]" />
            </button>
          </div>
        </div>

        {/* Secondary Saved Accounts Cards */}
        {secondaryAccounts.map((acc) => (
          <div
            key={acc.id}
            onClick={() => onSwitchAccount(acc)}
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={handlePressStart(acc)}
            onPointerMove={handlePressMove}
            onPointerUp={clearPress}
            onPointerCancel={clearPress}
            onPointerLeave={clearPress}
            className="bg-white rounded-[16px] shadow-[0_2px_10px_rgba(15,23,42,0.05)] border border-slate-100/90 px-4 py-3.5 cursor-pointer hover:border-blue-200 transition-colors select-none"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-[42px] h-[42px] rounded-[4px] bg-[#0b63f6] flex items-center justify-center text-white font-medium text-[18px] tracking-tight shrink-0">
                JM
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[16px] font-bold text-[#111827] truncate">
                    {acc.brokerCompany}
                  </span>
                  <span
                    className={`px-3 py-0.5 rounded-full text-[12px] font-medium shrink-0 ${
                      acc.accountType === 'Demo'
                        ? 'bg-[#e6f7ed] text-[#15803d]'
                        : 'bg-blue-50 text-[#1976d2]'
                    }`}
                  >
                    {acc.accountType}
                  </span>
                </div>

                <div className="mt-1 flex items-center gap-1.5 text-[14px] text-[#757575]">
                  <span className="truncate">
                    {acc.accountNumber} — {acc.server}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenDetails(acc, 'info');
                    }}
                    className="text-[#757575] hover:text-[#111827] shrink-0"
                    aria-label="Account info"
                  >
                    <Info className="w-4 h-4 stroke-[1.8]" />
                  </button>
                </div>

                <div className="mt-0.5 flex items-center justify-between text-[14px] text-[#757575]">
                  <span>{acc.regionLabel}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenDetails(acc, 'qr');
                    }}
                    className="p-1 -mr-1 rounded-full hover:bg-slate-100 text-[#6b7280]"
                    aria-label="Show account QR code"
                  >
                    <QrCode className="w-[20px] h-[20px] stroke-[1.8]" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Long-press account action sheet (MT5: Login / Properties / Delete) */}
      {sheetAcc && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end justify-center"
          onClick={() => setSheetAcc(null)}
        >
          <div
            role="dialog"
            aria-label={`Account options for ${sheetAcc.accountNumber}`}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl sm:mb-auto sm:mt-[12vh] overflow-hidden shadow-2xl"
          >
            {/* drag handle */}
            <div className="flex justify-center pt-2.5">
              <div className="w-10 h-1 rounded-full bg-slate-300" />
            </div>

            {/* header */}
            <div className="px-5 pt-3 pb-4 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded bg-[#0b63f6] flex items-center justify-center text-white font-medium text-[16px] tracking-tight shrink-0">
                  {(sheetAcc.clientName || 'JM').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-[16px] font-bold text-[#111827] truncate">
                    {sheetAcc.clientName}
                  </div>
                  <div className="text-[13px] text-[#1976d2] truncate">
                    {sheetAcc.brokerCompany}
                  </div>
                  <div className="mt-0.5 text-[13px] text-[#757575] truncate">
                    {sheetAcc.accountNumber} - {sheetAcc.server}{' '}
                    {sheetAcc.accountType === 'Demo' && (
                      <span className="ml-1 px-1.5 py-px rounded bg-[#e6f7ed] text-[#15803d] text-[11px]">
                        Demo
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSheetAcc(null)}
                className="p-1.5 -mr-1 rounded-full hover:bg-slate-100 text-[#6b7280] shrink-0"
                aria-label="Close account options"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* actions */}
            <div className="pb-4">
              <button
                type="button"
                onClick={() => {
                  onSwitchAccount(sheetAcc);
                  setSheetAcc(null);
                }}
                className="w-full px-5 h-[52px] flex items-center gap-6 hover:bg-slate-50 active:bg-slate-100 text-left transition-colors"
              >
                <ArrowRight className="w-[22px] h-[22px] text-[#5f6368] stroke-[1.8] shrink-0" />
                <span className="text-[15.5px] font-medium text-[#111827]">Login</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const acc = sheetAcc;
                  setSheetAcc(null);
                  handleOpenDetails(acc, 'info');
                }}
                className="w-full px-5 h-[52px] flex items-center gap-6 hover:bg-slate-50 active:bg-slate-100 text-left transition-colors"
              >
                <Info className="w-[22px] h-[22px] text-[#5f6368] stroke-[1.8] shrink-0" />
                <span className="text-[15.5px] font-medium text-[#111827]">Properties</span>
              </button>
              {onDeleteAccount && (
                <button
                  type="button"
                  onClick={() => {
                    const acc = sheetAcc;
                    setSheetAcc(null);
                    onDeleteAccount(acc);
                  }}
                  className="w-full px-5 h-[52px] flex items-center gap-6 hover:bg-red-50 active:bg-red-100/60 text-left transition-colors"
                >
                  <Trash2 className="w-[22px] h-[22px] text-[#d32f2f] stroke-[1.8] shrink-0" />
                  <span className="text-[15.5px] font-medium text-[#d32f2f]">Delete</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Deposit / Balance Action Modal */}
      {modalMode === 'deposit' && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center"
          onClick={() => setModalMode(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">
                Manage Demo Balance
              </h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between text-[13.5px] bg-slate-50 rounded-xl px-3.5 py-2.5">
                <span className="text-slate-600">
                  Balance: <strong className="text-slate-900">{balance.toFixed(2)}</strong>
                </span>
                <span className="text-slate-600">
                  Equity: <strong className="text-slate-900">{equity.toFixed(2)}</strong>
                </span>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const amt = parseFloat(depositAmount);
                  if (!Number.isNaN(amt) && amt > 0) {
                    onDeposit(amt);
                    setModalMode(null);
                  }
                }}
                className="space-y-2"
              >
                <label className="text-[13px] font-medium text-slate-700 block">
                  Deposit Demo Funds (USD)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="10"
                    step="10"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-[14px] tabular-nums focus:outline-none focus:border-[#1976d2]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#1976d2] text-white text-[13.5px] font-semibold flex items-center gap-1.5 hover:bg-blue-700"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Deposit</span>
                  </button>
                </div>
              </form>

              <button
                type="button"
                onClick={() => {
                  onResetAccount();
                  setModalMode(null);
                }}
                className="w-full py-2.5 rounded-xl border border-slate-200 text-[13.5px] font-medium text-slate-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 flex items-center justify-center gap-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Demo Account ($200.00)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Account Properties Modal */}
      {modalMode === 'info' && inspectedAccount && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setModalMode(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">
                Account Properties
              </h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-2.5 text-[13.5px]">
              <div className="flex justify-between">
                <span className="text-slate-500">Name</span>
                <span className="font-medium text-slate-900">{inspectedAccount.clientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Company</span>
                <span className="font-medium text-slate-900">{inspectedAccount.brokerCompany}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Login</span>
                <span className="font-condensed font-medium tabular-nums text-slate-900">{inspectedAccount.accountNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Server</span>
                <span className="font-medium text-slate-900">{inspectedAccount.server}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Type / Leverage</span>
                <span className="font-medium text-slate-900">
                  {inspectedAccount.accountType} · {inspectedAccount.leverage}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Margin Mode</span>
                <span className="font-medium text-slate-900">{inspectedAccount.regionLabel}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Account QR Modal */}
      {modalMode === 'qr' && inspectedAccount && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setModalMode(null)}
        >
          <div
            className="w-full max-w-xs bg-white rounded-2xl p-5 shadow-2xl text-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">Account QR</h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="w-36 h-36 mx-auto rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center">
              <QrCode className="w-24 h-24 text-slate-900 stroke-[1.5]" />
            </div>
            <div className="text-[13.5px] font-medium text-slate-800">
              {inspectedAccount.accountNumber} — {inspectedAccount.server}
            </div>
          </div>
        </div>
      )}

      {/* Account Alerts Modal */}
      {modalMode === 'alerts' && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setModalMode(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">
                Account Alerts
              </h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 text-[13.5px] text-slate-700 space-y-3">
              <button
                type="button"
                onClick={() => setNotificationsEnabled((v) => !v)}
                className="w-full flex items-center justify-between text-left"
              >
                <span>Push notifications for #{activeAccount.accountNumber}</span>
                <span
                  className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                    notificationsEnabled ? 'bg-[#1976d2] justify-end' : 'bg-slate-200 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
