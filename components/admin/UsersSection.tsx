'use client';

import React, { useMemo, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  KeyRound,
  Minus,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  Target,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import {
  AccountTier,
  AdminTraderUser,
  BrokerServer,
  TraderAccountMode,
  TraderAccountStatus,
} from '@/types/admin';

interface UsersSectionProps {
  users: AdminTraderUser[];
  brokers: BrokerServer[];
  busy: boolean;
  onAction: (action: string, payload: Record<string, unknown>) => Promise<void>;
}

const TIERS: AccountTier[] = ['Demo', 'Standard', 'Pro ECN', 'Raw Spread'];
const LEVERAGES = ['1:30', '1:100', '1:200', '1:300', '1:500', '1:1000'];

function formatUSD(val: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val);
}

interface BrokerGroup {
  brokerName: string;
  realUsers: AdminTraderUser[];
  demoUsers: AdminTraderUser[];
  totalEquity: number;
  realEquity: number;
  demoEquity: number;
}

export function UsersSection({ users, brokers, busy, onAction }: UsersSectionProps) {
  const [query, setQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<'all' | TraderAccountMode>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | TraderAccountStatus>('all');
  const [collapsedBrokers, setCollapsedBrokers] = useState<Record<string, boolean>>({});
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminTraderUser | null>(null);

  const uniqueBrokerNames = useMemo(() => {
    const names = new Set<string>();
    brokers.forEach((b) => names.add(b.brokerName));
    users.forEach((u) => names.add(u.brokerName));
    return Array.from(names);
  }, [brokers, users]);

  // Create form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newCountry, setNewCountry] = useState('Kenya');
  const [newBrokerName, setNewBrokerName] = useState(uniqueBrokerNames[0] || 'JustMarkets');
  const [newAccountMode, setNewAccountMode] = useState<TraderAccountMode>('Real');
  const [newTier, setNewTier] = useState<AccountTier>('Standard');
  const [newBrokerServer, setNewBrokerServer] = useState(
    brokers.find((b) => b.brokerName === 'JustMarkets' && !b.isDemo)?.name ||
      brokers[0]?.name ||
      'JustMarkets-Live'
  );
  const [newBalance, setNewBalance] = useState('1000');
  const [newLeverage, setNewLeverage] = useState('1:500');
  const [newKyc, setNewKyc] = useState(true);
  const [newPassword, setNewPassword] = useState('Trader@2026');

  // Edit form state
  const [editFullName, setEditFullName] = useState('');
  const [editBrokerName, setEditBrokerName] = useState('JustMarkets');
  const [editAccountMode, setEditAccountMode] = useState<TraderAccountMode>('Real');
  const [editBalance, setEditBalance] = useState('0');
  const [editTier, setEditTier] = useState<AccountTier>('Standard');
  const [editLeverage, setEditLeverage] = useState('1:500');
  const [editBrokerServer, setEditBrokerServer] = useState('JustMarkets-Demo2');
  const [editStatus, setEditStatus] = useState<TraderAccountStatus>('active');
  const [editKyc, setEditKyc] = useState(true);
  const [editPassword, setEditPassword] = useState('Trader@2026');
  const [editWinRate, setEditWinRate] = useState('');
  const [adjustMode, setAdjustMode] = useState<'add' | 'subtract'>('add');
  const [adjustAmount, setAdjustAmount] = useState('');
  const [adjustNote, setAdjustNote] = useState<string | null>(null);
  const [copiedUserId, setCopiedUserId] = useState<string | null>(null);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (modeFilter !== 'all' && u.accountMode !== modeFilter) return false;
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.accountNumber.toLowerCase().includes(q) ||
        u.brokerName.toLowerCase().includes(q) ||
        u.brokerServer.toLowerCase().includes(q) ||
        u.country.toLowerCase().includes(q)
      );
    });
  }, [users, query, modeFilter, statusFilter]);

  const brokerGroups = useMemo<BrokerGroup[]>(() => {
    const map = new Map<string, BrokerGroup>();

    for (const user of filteredUsers) {
      const bName = user.brokerName || 'Unassigned';
      let group = map.get(bName);
      if (!group) {
        group = {
          brokerName: bName,
          realUsers: [],
          demoUsers: [],
          totalEquity: 0,
          realEquity: 0,
          demoEquity: 0,
        };
        map.set(bName, group);
      }
      if (user.accountMode === 'Real') {
        group.realUsers.push(user);
        group.realEquity += user.equity;
      } else {
        group.demoUsers.push(user);
        group.demoEquity += user.equity;
      }
      group.totalEquity += user.equity;
    }

    return Array.from(map.values()).sort((a, b) => {
      if (a.brokerName === 'JustMarkets') return -1;
      if (b.brokerName === 'JustMarkets') return 1;
      return (
        b.realUsers.length +
        b.demoUsers.length -
        (a.realUsers.length + a.demoUsers.length)
      );
    });
  }, [filteredUsers]);

  const toggleBrokerCollapse = (brokerName: string) => {
    setCollapsedBrokers((prev) => ({
      ...prev,
      [brokerName]: !prev[brokerName],
    }));
  };

  const syncNewServerForBrokerMode = (bName: string, mode: TraderAccountMode) => {
    const match = brokers.find(
      (b) => b.brokerName === bName && b.isDemo === (mode === 'Demo')
    );
    const fallback = brokers.find((b) => b.brokerName === bName) || brokers[0];
    if (match) setNewBrokerServer(match.name);
    else if (fallback) setNewBrokerServer(fallback.name);
    if (mode === 'Demo') setNewTier('Demo');
    else if (newTier === 'Demo') setNewTier('Standard');
  };

  const syncEditServerForBrokerMode = (bName: string, mode: TraderAccountMode) => {
    const match = brokers.find(
      (b) => b.brokerName === bName && b.isDemo === (mode === 'Demo')
    );
    const fallback = brokers.find((b) => b.brokerName === bName) || brokers[0];
    if (match) setEditBrokerServer(match.name);
    else if (fallback) setEditBrokerServer(fallback.name);
    if (mode === 'Demo') setEditTier('Demo');
    else if (editTier === 'Demo') setEditTier('Standard');
  };

  const openEdit = (user: AdminTraderUser) => {
    setEditingUser(user);
    setEditFullName(user.fullName);
    setEditBrokerName(user.brokerName);
    setEditAccountMode(user.accountMode);
    setEditBalance(String(user.balance));
    setEditTier(user.tier);
    setEditLeverage(user.leverage);
    setEditBrokerServer(user.brokerServer);
    setEditStatus(user.status);
    setEditKyc(user.kycVerified);
    setEditPassword(user.password || 'Trader@2026');
    setEditWinRate(user.winRate === null || user.winRate === undefined ? '' : String(user.winRate));
    setAdjustMode('add');
    setAdjustAmount('');
    setAdjustNote(null);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAction('createUser', {
      fullName: newName,
      email: newEmail,
      country: newCountry,
      brokerName: newBrokerName,
      accountMode: newAccountMode,
      tier: newTier,
      brokerServer: newBrokerServer,
      balance: parseFloat(newBalance) || 0,
      leverage: newLeverage,
      kycVerified: newKyc,
      password: newPassword,
    });
    setNewName('');
    setNewEmail('');
    setShowCreateModal(false);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    await onAction('updateUser', {
      id: editingUser.id,
      fullName: editFullName.trim() || editingUser.fullName,
      brokerName: editBrokerName,
      accountMode: editAccountMode,
      balance: parseFloat(editBalance) || 0,
      tier: editTier,
      leverage: editLeverage,
      brokerServer: editBrokerServer,
      status: editStatus,
      kycVerified: editKyc,
      password: editPassword,
      winRate: editWinRate.trim() === '' ? null : parseFloat(editWinRate),
    });
    setEditingUser(null);
  };

  const handleAdjustBalance = async () => {
    if (!editingUser) return;
    const amount = parseFloat(adjustAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setAdjustNote('Enter a positive amount.');
      return;
    }
    await onAction('adjustBalance', {
      id: editingUser.id,
      mode: adjustMode,
      amount,
    });
    setAdjustNote(
      `${adjustMode === 'add' ? 'Added' : 'Subtracted'} $${amount.toLocaleString()} — saved.`
    );
    setAdjustAmount('');
  };

  const handleApplyWinRate = async () => {
    if (!editingUser) return;
    await onAction('setWinRate', {
      id: editingUser.id,
      winRate: editWinRate.trim() === '' ? null : parseFloat(editWinRate),
    });
    setAdjustNote(
      editWinRate.trim() === ''
        ? 'Win-rate control cleared — normal market behavior.'
        : `Win-rate control set to ${parseFloat(editWinRate)}%.`
    );
  };

  const renderUserRows = (list: AdminTraderUser[]) => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-100 text-xs font-medium text-slate-500 bg-white">
            <th className="py-2.5 px-5">Client</th>
            <th className="py-2.5 px-4">Account #</th>
            <th className="py-2.5 px-4">Server &amp; Tier</th>
            <th className="py-2.5 px-4">Status &amp; KYC</th>
            <th className="py-2.5 px-4 text-right">Balance (USD)</th>
            <th className="py-2.5 px-4 text-right">Equity (USD)</th>
            <th className="py-2.5 px-5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {list.map((user) => (
            <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
              <td className="py-3 px-5">
                <div className="font-medium text-slate-900">{user.fullName}</div>
                <div className="text-xs text-slate-500">
                  {user.email} · {user.country}
                </div>
              </td>
              <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                {user.accountNumber}
              </td>
              <td className="py-3 px-4">
                <div className="text-slate-900 font-medium flex items-center gap-1.5">
                  {user.brokerServer}
                  {user.winRate !== null && user.winRate !== undefined && (
                    <span
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] font-semibold text-amber-700"
                      title={`Outcome control: ${user.winRate}% of trades rigged to win`}
                    >
                      <Target className="w-2.5 h-2.5" />
                      <span>{user.winRate}%</span>
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500">
                  {user.tier} · {user.leverage}
                </div>
              </td>
              <td className="py-3 px-4 whitespace-nowrap">
                {user.status === 'active' ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Active · {user.kycVerified ? 'KYC Verified' : 'Unverified'}</span>
                  </span>
                ) : user.status === 'pending_kyc' ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Pending KYC</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Suspended</span>
                  </span>
                )}
              </td>
              <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 whitespace-nowrap">
                {user.balance.toFixed(2)}
              </td>
              <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                {user.equity.toFixed(2)}
              </td>
              <td className="py-3 px-5 text-right whitespace-nowrap">
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const creds = `MT5 Login: ${user.accountNumber}\nPassword: ${user.password || 'Trader@2026'}\nServer: ${user.brokerServer}\nBroker: ${user.brokerName}`;
                      navigator.clipboard?.writeText(creds);
                      setCopiedUserId(user.id);
                      setTimeout(() => setCopiedUserId(null), 2500);
                    }}
                    className="px-2 py-1 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors inline-flex items-center gap-1 cursor-pointer"
                    title="Copy Credentials to give to User"
                  >
                    {copiedUserId === user.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-[11px] text-emerald-700 font-semibold">Copied</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-[11px]">Credentials</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(user)}
                    className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                    aria-label={`Edit ${user.fullName}`}
                    title="Manage Account"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onAction('deleteUser', { id: user.id })}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    aria-label={`Remove ${user.fullName}`}
                    title="Delete Account"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-col md:flex-row md:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search client, email, broker, or account #..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>

          {/* Real / Demo Segmented Filter */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {(
              [
                { id: 'all', label: 'All Types' },
                { id: 'Real', label: 'Real Accounts' },
                { id: 'Demo', label: 'Demo Accounts' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setModeFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  modeFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Account Status Filter */}
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {(
              [
                { id: 'all', label: 'All Statuses' },
                { id: 'active', label: 'Active' },
                { id: 'pending_kyc', label: 'Pending KYC' },
                { id: 'suspended', label: 'Suspended' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="h-10 px-4 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Trader Account</span>
        </button>
      </div>

      {/* Broker-Grouped Accounts */}
      {brokerGroups.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl py-14 px-6 text-center">
          <div className="text-sm font-medium text-slate-900">No matching trader accounts</div>
          <p className="text-xs text-slate-500 mt-1">
            Adjust your search or account filters, or provision a new client account.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {brokerGroups.map((group) => {
            const isCollapsed = Boolean(collapsedBrokers[group.brokerName]);
            const totalAccounts = group.realUsers.length + group.demoUsers.length;

            return (
              <section
                key={group.brokerName}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                {/* Broker Group Header */}
                <button
                  type="button"
                  onClick={() => toggleBrokerCollapse(group.brokerName)}
                  className="w-full px-5 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isCollapsed ? (
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 shrink-0">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-slate-900 truncate">
                        {group.brokerName}
                      </h2>
                      <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {totalAccounts} {totalAccounts === 1 ? 'account' : 'accounts'} ·{' '}
                        <span className="text-slate-700 font-medium">
                          {group.realUsers.length} Real
                        </span>{' '}
                        ·{' '}
                        <span className="text-slate-700 font-medium">
                          {group.demoUsers.length} Demo
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-[11px] text-slate-500">Broker Client Equity</div>
                    <div className="text-sm font-semibold font-mono tabular-nums text-slate-900">
                      {formatUSD(group.totalEquity)}
                    </div>
                  </div>
                </button>

                {!isCollapsed && (
                  <div>
                    {/* Real Accounts Sub-Group */}
                    {group.realUsers.length > 0 && (
                      <div>
                        <div className="px-5 py-2.5 bg-slate-50/90 border-t border-b border-slate-200 flex items-center justify-between gap-4">
                          <div className="text-xs font-semibold text-slate-800">
                            Real Accounts{' '}
                            <span className="font-normal text-slate-500 tabular-nums">
                              · {group.realUsers.length}{' '}
                              {group.realUsers.length === 1 ? 'trader' : 'traders'}
                            </span>
                          </div>
                          <div className="text-xs font-mono tabular-nums text-slate-600">
                            Subtotal: <span className="font-medium text-slate-900">{formatUSD(group.realEquity)}</span>
                          </div>
                        </div>
                        {renderUserRows(group.realUsers)}
                      </div>
                    )}

                    {/* Demo Accounts Sub-Group */}
                    {group.demoUsers.length > 0 && (
                      <div>
                        <div className="px-5 py-2.5 bg-slate-50/90 border-t border-b border-slate-200 flex items-center justify-between gap-4">
                          <div className="text-xs font-semibold text-slate-800">
                            Demo Accounts{' '}
                            <span className="font-normal text-slate-500 tabular-nums">
                              · {group.demoUsers.length}{' '}
                              {group.demoUsers.length === 1 ? 'trader' : 'traders'}
                            </span>
                          </div>
                          <div className="text-xs font-mono tabular-nums text-slate-600">
                            Subtotal: <span className="font-medium text-slate-900">{formatUSD(group.demoEquity)}</span>
                          </div>
                        </div>
                        {renderUserRows(group.demoUsers)}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Create User Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="w-full max-w-lg max-h-[88vh] overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Provision Trader Account</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Samuel Kiptoo"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="trader@domain.com"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Broker</label>
                  <select
                    value={newBrokerName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNewBrokerName(val);
                      syncNewServerForBrokerMode(val, newAccountMode);
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {uniqueBrokerNames.map((bName) => (
                      <option key={bName} value={bName}>
                        {bName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Account Mode
                  </label>
                  <select
                    value={newAccountMode}
                    onChange={(e) => {
                      const mode = e.target.value as TraderAccountMode;
                      setNewAccountMode(mode);
                      syncNewServerForBrokerMode(newBrokerName, mode);
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    <option value="Real">Real</option>
                    <option value="Demo">Demo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Broker Server
                  </label>
                  <select
                    value={newBrokerServer}
                    onChange={(e) => setNewBrokerServer(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {brokers
                      .filter(
                        (b) =>
                          b.brokerName === newBrokerName &&
                          b.isDemo === (newAccountMode === 'Demo')
                      )
                      .concat(
                        brokers.filter(
                          (b) =>
                            !(
                              b.brokerName === newBrokerName &&
                              b.isDemo === (newAccountMode === 'Demo')
                            )
                        )
                      )
                      .map((b) => (
                        <option key={b.id} value={b.name}>
                          {b.name} ({b.isDemo ? 'Demo' : 'Real'})
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Account Tier
                  </label>
                  <select
                    value={newTier}
                    onChange={(e) => setNewTier(e.target.value as AccountTier)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {TIERS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={newCountry}
                    onChange={(e) => setNewCountry(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Initial Balance (USD)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newBalance}
                    onChange={(e) => setNewBalance(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Leverage</label>
                  <select
                    value={newLeverage}
                    onChange={(e) => setNewLeverage(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {LEVERAGES.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Trader Password (Credentials)
                  </label>
                  <input
                    type="text"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Trader@2026"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newKyc}
                      onChange={(e) => setNewKyc(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-[#1D4ED8]"
                    />
                    <span>Mark KYC Verified</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setEditingUser(null)}
        >
          <div
            className="w-full max-w-md max-h-[88vh] overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">{editingUser.fullName}</h3>
                <p className="text-xs text-slate-500 font-mono">
                  Account #{editingUser.accountNumber} · {editingUser.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  placeholder="Trader full name"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Broker</label>
                  <select
                    value={editBrokerName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditBrokerName(val);
                      syncEditServerForBrokerMode(val, editAccountMode);
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {uniqueBrokerNames.map((bName) => (
                      <option key={bName} value={bName}>
                        {bName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Account Mode
                  </label>
                  <select
                    value={editAccountMode}
                    onChange={(e) => {
                      const mode = e.target.value as TraderAccountMode;
                      setEditAccountMode(mode);
                      syncEditServerForBrokerMode(editBrokerName, mode);
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    <option value="Real">Real</option>
                    <option value="Demo">Demo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Balance (USD)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editBalance}
                    onChange={(e) => setEditBalance(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Tier</label>
                  <select
                    value={editTier}
                    onChange={(e) => setEditTier(e.target.value as AccountTier)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {TIERS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Broker Server
                  </label>
                  <select
                    value={editBrokerServer}
                    onChange={(e) => setEditBrokerServer(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {brokers.map((b) => (
                      <option key={b.id} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Leverage</label>
                  <select
                    value={editLeverage}
                    onChange={(e) => setEditLeverage(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {LEVERAGES.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Trader Password (Credentials)
                  </label>
                  <input
                    type="text"
                    required
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    placeholder="Trader@2026"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Account Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as TraderAccountStatus)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                >
                  <option value="active">Active</option>
                  <option value="pending_kyc">Pending KYC Review</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editKyc}
                  onChange={(e) => setEditKyc(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-[#1D4ED8]"
                />
                <span>KYC Identity Verified</span>
              </label>

              {/* Outcome control: win-rate */}
              <div className="p-3.5 rounded-lg bg-amber-50/60 border border-amber-200">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                      <Target className="w-3.5 h-3.5 text-amber-600" />
                      <span>Win-Rate Control</span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      % of trades rigged to succeed (e.g. 90 = most trades win; 100 = all win). Applies
                      live in seconds — open positions turn profitable at once when rate &ge; 50. Empty = market.
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="1"
                      value={editWinRate}
                      onChange={(e) => setEditWinRate(e.target.value)}
                      placeholder="—"
                      className="w-16 h-9 px-2 text-center rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleApplyWinRate}
                      className="h-9 px-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-medium disabled:opacity-60 cursor-pointer whitespace-nowrap"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>

              {/* Balance add / subtract */}
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <Wallet className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>Adjust Balance (credit / debit)</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="inline-flex items-center rounded-lg border border-slate-200 overflow-hidden shrink-0">
                    <button
                      type="button"
                      onClick={() => setAdjustMode('add')}
                      className={`h-9 px-2.5 flex items-center justify-center text-xs font-semibold transition-colors cursor-pointer ${
                        adjustMode === 'add'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white text-slate-600 hover:bg-slate-100'
                      }`}
                      title="Add funds"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustMode('subtract')}
                      className={`h-9 px-2.5 flex items-center justify-center text-xs font-semibold transition-colors border-l border-slate-200 cursor-pointer ${
                        adjustMode === 'subtract'
                          ? 'bg-red-600 text-white'
                          : 'bg-white text-slate-600 hover:bg-slate-100'
                      }`}
                      title="Subtract funds"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={adjustAmount}
                    onChange={(e) => {
                      setAdjustAmount(e.target.value);
                      setAdjustNote(null);
                    }}
                    placeholder="Amount (USD)"
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                  <button
                    type="button"
                    disabled={busy || adjustAmount.trim() === ''}
                    onClick={handleAdjustBalance}
                    className="h-9 px-3.5 rounded-lg bg-[#1D4ED8] hover:bg-blue-700 text-white text-xs font-medium disabled:opacity-50 whitespace-nowrap cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {adjustNote && (
                  <div className="mt-2 text-[11px] font-medium text-emerald-700">{adjustNote}</div>
                )}
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
