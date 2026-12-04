'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  DollarSign,
  KeyRound,
  Layers,
  Plus,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  AccountTier,
  AdminTraderUser,
  BrokerExecutionType,
  BrokerServer,
  BrokerStatus,
  TraderAccountMode,
} from '@/types/admin';

interface BrokersSectionProps {
  brokers: BrokerServer[];
  users?: AdminTraderUser[];
  busy: boolean;
  onAction: (action: string, payload: Record<string, unknown>) => Promise<void>;
}

export interface PopularBrokerMeta {
  id: string;
  brandName: string;
  legalName: string;
  initials: string;
  badgeBg: string;
  badgeColor: string;
  jurisdiction: string;
  maxLeverage: string;
  minDeposit: string;
  spreadFrom: string;
  commission: string;
  website: string;
  executionTypes: BrokerExecutionType[];
}

export const POPULAR_BROKERS: PopularBrokerMeta[] = [
  {
    id: 'pb-exness',
    brandName: 'Exness',
    legalName: 'Exness (SC) Ltd.',
    initials: 'EX',
    badgeBg: 'bg-amber-500/10 text-amber-700 border-amber-200',
    badgeColor: '#eab308',
    jurisdiction: 'FSA (Seychelles) · FCA · CySEC · CMA',
    maxLeverage: '1:2000 (Unlimited)',
    minDeposit: '$10',
    spreadFrom: '0.0 pips',
    commission: '$3.5 / lot on Pro',
    website: 'https://www.exness.com',
    executionTypes: ['ECN', 'STP'],
  },
  {
    id: 'pb-justmarkets',
    brandName: 'JustMarkets',
    legalName: 'Just Global Markets Ltd.',
    initials: 'JM',
    badgeBg: 'bg-blue-500/10 text-blue-700 border-blue-200',
    badgeColor: '#0b63f6',
    jurisdiction: 'FSA (Seychelles) · CySEC · FSCA',
    maxLeverage: '1:3000',
    minDeposit: '$1',
    spreadFrom: '0.0 pips',
    commission: '$3.0 / lot on Raw',
    website: 'https://justmarkets.com',
    executionTypes: ['ECN', 'STP'],
  },
  {
    id: 'pb-icmarkets',
    brandName: 'IC Markets',
    legalName: 'Raw Trading Ltd.',
    initials: 'IC',
    badgeBg: 'bg-emerald-500/10 text-emerald-700 border-emerald-200',
    badgeColor: '#16a34a',
    jurisdiction: 'ASIC · CySEC · FSA (Seychelles)',
    maxLeverage: '1:500',
    minDeposit: '$200',
    spreadFrom: '0.0 pips',
    commission: '$3.5 / lot Raw ECN',
    website: 'https://www.icmarkets.com',
    executionTypes: ['ECN'],
  },
  {
    id: 'pb-xm',
    brandName: 'XM Global',
    legalName: 'XM Global Limited',
    initials: 'XM',
    badgeBg: 'bg-red-500/10 text-red-700 border-red-200',
    badgeColor: '#dc2626',
    jurisdiction: 'FSC (Belize) · CySEC · ASIC · DFSA',
    maxLeverage: '1:1000',
    minDeposit: '$5',
    spreadFrom: '0.6 pips',
    commission: '$0 (Zero on Ultra Low)',
    website: 'https://www.xm.com',
    executionTypes: ['STP'],
  },
  {
    id: 'pb-pepperstone',
    brandName: 'Pepperstone',
    legalName: 'Pepperstone Markets Limited',
    initials: 'PP',
    badgeBg: 'bg-indigo-500/10 text-indigo-700 border-indigo-200',
    badgeColor: '#2563eb',
    jurisdiction: 'FCA · ASIC · CySEC · SCB · BaFin',
    maxLeverage: '1:500',
    minDeposit: '$0',
    spreadFrom: '0.0 pips',
    commission: '$3.5 / lot Razor',
    website: 'https://pepperstone.com',
    executionTypes: ['ECN'],
  },
  {
    id: 'pb-fbs',
    brandName: 'FBS',
    legalName: 'FBS Markets Inc.',
    initials: 'FB',
    badgeBg: 'bg-sky-500/10 text-sky-700 border-sky-200',
    badgeColor: '#0ea5e9',
    jurisdiction: 'FSC (Belize) · CySEC · ASIC',
    maxLeverage: '1:3000',
    minDeposit: '$5',
    spreadFrom: '0.5 pips',
    commission: '$0 (Standard)',
    website: 'https://fbs.com',
    executionTypes: ['STP'],
  },
  {
    id: 'pb-hfm',
    brandName: 'HFM',
    legalName: 'HF Markets (SV) Ltd.',
    initials: 'HF',
    badgeBg: 'bg-rose-500/10 text-rose-700 border-rose-200',
    badgeColor: '#b91c1c',
    jurisdiction: 'FCA · CySEC · FSCA · DFSA',
    maxLeverage: '1:2000',
    minDeposit: '$0',
    spreadFrom: '0.2 pips',
    commission: '$0 on Pro, $3/side Zero',
    website: 'https://www.hfm.com',
    executionTypes: ['ECN', 'STP'],
  },
  {
    id: 'pb-octafx',
    brandName: 'OctaFX',
    legalName: 'Octa Markets Incorporated',
    initials: 'OF',
    badgeBg: 'bg-violet-500/10 text-violet-700 border-violet-200',
    badgeColor: '#6366f1',
    jurisdiction: 'Mwali International · CySEC',
    maxLeverage: '1:500',
    minDeposit: '$25',
    spreadFrom: '0.6 pips',
    commission: '$0 (Commission-free)',
    website: 'https://octafx.com',
    executionTypes: ['STP'],
  },
  {
    id: 'pb-deriv',
    brandName: 'Deriv',
    legalName: 'Deriv Investments (Europe) Ltd.',
    initials: 'DR',
    badgeBg: 'bg-rose-600/10 text-rose-700 border-rose-300',
    badgeColor: '#ef4444',
    jurisdiction: 'MFSA (Malta) · LFSA · VFSC · BVIFSC',
    maxLeverage: '1:1000',
    minDeposit: '$5',
    spreadFrom: '0.5 pips',
    commission: '$0 (Standard / Synthetics)',
    website: 'https://deriv.com',
    executionTypes: ['STP', 'Market Maker'],
  },
];

const EXEC_TYPES: BrokerExecutionType[] = ['ECN', 'STP', 'Market Maker'];
const LEVERAGE_OPTIONS = ['1:100', '1:200', '1:300', '1:500', '1:1000', '1:2000', '1:3000'];
const TIERS: AccountTier[] = ['Standard', 'Pro ECN', 'Raw Spread', 'Demo'];

const REAL_BALANCE_PRESETS = [100, 200, 500, 1000, 2500, 5000, 10000];
const DEMO_BALANCE_PRESETS = [1000, 5000, 10000, 25000, 50000, 100000];

export function BrokersSection({
  brokers,
  users = [],
  busy,
  onAction,
}: BrokersSectionProps) {
  // Navigation tabs inside Brokers section
  const [activeTab, setActiveTab] = useState<'popular' | 'accounts' | 'servers'>('popular');

  // Search & Filters
  const [brokerSearch, setBrokerSearch] = useState('');
  const [accountSearch, setAccountSearch] = useState('');
  const [filterBrokerName, setFilterBrokerName] = useState<string>('all');
  const [filterMode, setFilterMode] = useState<'all' | 'Real' | 'Demo'>('all');

  // Assign Real/Demo Account Modal
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignTargetType, setAssignTargetType] = useState<'existing' | 'new'>('existing');
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newCountry, setNewCountry] = useState('Kenya');
  const [assignBrokerName, setAssignBrokerName] = useState('Exness');
  const [assignMode, setAssignMode] = useState<TraderAccountMode>('Real');
  const [assignServer, setAssignServer] = useState('');
  const [assignBalance, setAssignBalance] = useState<number>(500);
  const [customBalanceInput, setCustomBalanceInput] = useState<string>('500');
  const [assignLeverage, setAssignLeverage] = useState('1:500');
  const [assignTier, setAssignTier] = useState<AccountTier>('Standard');
  const [assignCustomTicket, setAssignCustomTicket] = useState('');
  const [assignKycVerified, setAssignKycVerified] = useState(true);
  const [assignPassword, setAssignPassword] = useState('Trader@2026');
  const [copiedAccountId, setCopiedAccountId] = useState<string | null>(null);

  // Server management modals
  const [showAddServerModal, setShowAddServerModal] = useState(false);
  const [editingBroker, setEditingBroker] = useState<BrokerServer | null>(null);

  // Add Server Form State
  const [newServerBrokerName, setNewServerBrokerName] = useState('Exness');
  const [newServerName, setNewServerName] = useState('');
  const [newServerRegion, setNewServerRegion] = useState('London LD4');
  const [newServerHost, setNewServerHost] = useState('');
  const [newServerPort, setNewServerPort] = useState('443');
  const [newServerExec, setNewServerExec] = useState<BrokerExecutionType>('ECN');
  const [newServerLev, setNewServerLev] = useState('1:500');
  const [newServerSpread, setNewServerSpread] = useState('1');
  const [newServerComm, setNewServerComm] = useState('3.5');
  const [newServerDemo, setNewServerDemo] = useState(false);

  // Edit Server Form State
  const [editServerBrokerName, setEditServerBrokerName] = useState('');
  const [editServerRegion, setEditServerRegion] = useState('');
  const [editServerHost, setEditServerHost] = useState('');
  const [editServerPort, setEditServerPort] = useState('443');
  const [editServerExec, setEditServerExec] = useState<BrokerExecutionType>('STP');
  const [editServerLev, setEditServerLev] = useState('1:500');
  const [editServerSpread, setEditServerSpread] = useState('0');
  const [editServerComm, setEditServerComm] = useState('0');
  const [editServerStatus, setEditServerStatus] = useState<BrokerStatus>('online');

  // Quick Balance Modal
  const [quickBalanceUser, setQuickBalanceUser] = useState<AdminTraderUser | null>(null);
  const [quickBalanceVal, setQuickBalanceVal] = useState<string>('');

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // Derived active user and server
  const activeSelectedUserId = selectedUserId || (users.length > 0 ? users[0].id : '');

  // Aggregate stats across users
  const stats = useMemo(() => {
    let totalRealAccs = 0;
    let totalDemoAccs = 0;
    let totalRealEquity = 0;
    let totalDemoEquity = 0;

    users.forEach((u) => {
      if (u.accountMode === 'Real') {
        totalRealAccs += 1;
        totalRealEquity += u.equity || u.balance || 0;
      } else {
        totalDemoAccs += 1;
        totalDemoEquity += u.equity || u.balance || 0;
      }
    });

    const onlineServers = brokers.filter((b) => b.status === 'online').length;

    return {
      totalPopularBrokers: POPULAR_BROKERS.length,
      totalRealAccs,
      totalDemoAccs,
      totalRealEquity,
      totalDemoEquity,
      totalServers: brokers.length,
      onlineServers,
    };
  }, [users, brokers]);

  // Dynamic servers filtered by selected broker & mode in Assign modal
  const availableServersForAssign = useMemo(() => {
    const list = brokers.filter((b) => {
      const matchBroker =
        b.brokerName.toLowerCase().replace(/[^a-z0-9]/g, '') ===
        assignBrokerName.toLowerCase().replace(/[^a-z0-9]/g, '');
      const matchMode = assignMode === 'Demo' ? b.isDemo : !b.isDemo;
      return matchBroker && matchMode;
    });

    if (list.length === 0) {
      // Fallback to any server matching the broker name
      const fallbackList = brokers.filter(
        (b) =>
          b.brokerName.toLowerCase().replace(/[^a-z0-9]/g, '') ===
          assignBrokerName.toLowerCase().replace(/[^a-z0-9]/g, '')
      );
      return fallbackList;
    }
    return list;
  }, [brokers, assignBrokerName, assignMode]);

  const effectiveServer =
    assignServer ||
    (availableServersForAssign.length > 0
      ? availableServersForAssign[0].name
      : `${assignBrokerName}-${assignMode === 'Demo' ? 'Demo' : 'Live'}`);

  // Open Assign Modal directly for a specific broker & mode
  const handleOpenAssignModal = (brokerName: string, mode: TraderAccountMode = 'Real') => {
    setAssignBrokerName(brokerName);
    setAssignMode(mode);
    setAssignTier(mode === 'Demo' ? 'Demo' : 'Standard');
    const defaultBal = mode === 'Demo' ? 10000 : 500;
    setAssignBalance(defaultBal);
    setCustomBalanceInput(String(defaultBal));
    setAssignCustomTicket('');
    setAssignServer('');
    setAssignPassword('Trader@2026');
    setShowAssignModal(true);
  };

  // Submit Account Assignment
  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalBalance = Number(customBalanceInput) || assignBalance || 0;

    const payload: Record<string, unknown> = {
      brokerName: assignBrokerName,
      brokerServer: effectiveServer,
      accountMode: assignMode,
      tier: assignTier,
      leverage: assignLeverage,
      balance: finalBalance,
      kycVerified: assignKycVerified,
      accountNumber: assignCustomTicket.trim() || undefined,
      password: assignPassword.trim() || 'Trader@2026',
    };

    if (assignTargetType === 'existing') {
      const targetUserId = selectedUserId || activeSelectedUserId;
      if (!targetUserId) {
        showToast('Please select a registered user to assign the account to.');
        return;
      }
      payload.existingUserId = targetUserId;
    } else {
      if (!newFullName.trim() || !newEmail.trim()) {
        showToast('Please provide full name and email address.');
        return;
      }
      payload.fullName = newFullName.trim();
      payload.email = newEmail.trim();
      payload.country = newCountry.trim() || 'Global';
    }

    try {
      await onAction('assignBrokerAccount', payload);
      setShowAssignModal(false);
      showToast(
        `Successfully assigned ${assignBrokerName} ${assignMode} account with $${finalBalance.toLocaleString()} starting balance!`
      );
      if (assignTargetType === 'new') {
        setNewFullName('');
        setNewEmail('');
      }
    } catch {
      showToast('Failed to assign account. Please check inputs and retry.');
    }
  };

  // Quick Balance Submit
  const handleQuickBalanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickBalanceUser) return;
    const amount = parseFloat(quickBalanceVal);
    if (!Number.isFinite(amount) || amount < 0) return;

    try {
      await onAction('updateUser', {
        id: quickBalanceUser.id,
        balance: amount,
      });
      showToast(`Updated balance to $${amount.toLocaleString()} for #${quickBalanceUser.accountNumber}`);
      setQuickBalanceUser(null);
    } catch {
      showToast('Error updating account balance.');
    }
  };

  // Open Edit Server
  const openEdit = (brk: BrokerServer) => {
    setEditingBroker(brk);
    setEditServerBrokerName(brk.brokerName);
    setEditServerRegion(brk.region);
    setEditServerHost(brk.host);
    setEditServerPort(String(brk.port));
    setEditServerExec(brk.executionType);
    setEditServerLev(brk.maxLeverage);
    setEditServerSpread(String(brk.spreadMarkupPoints));
    setEditServerComm(String(brk.commissionPerLot));
    setEditServerStatus(brk.status);
  };

  // Handle Server Creation
  const handleCreateServer = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAction('createBroker', {
      brokerName: newServerBrokerName,
      name: newServerName,
      region: newServerRegion,
      host: newServerHost,
      port: parseInt(newServerPort, 10) || 443,
      executionType: newServerExec,
      maxLeverage: newServerLev,
      spreadMarkupPoints: parseInt(newServerSpread, 10) || 0,
      commissionPerLot: parseFloat(newServerComm) || 0,
      isDemo: newServerDemo,
    });
    setNewServerName('');
    setNewServerHost('');
    setShowAddServerModal(false);
    showToast(`Provisioned MT5 endpoint ${newServerName} for ${newServerBrokerName}`);
  };

  // Handle Save Edit Server
  const handleSaveEditServer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBroker) return;
    await onAction('updateBroker', {
      id: editingBroker.id,
      brokerName: editServerBrokerName,
      region: editServerRegion,
      host: editServerHost,
      port: parseInt(editServerPort, 10) || 443,
      executionType: editServerExec,
      maxLeverage: editServerLev,
      spreadMarkupPoints: parseInt(editServerSpread, 10) || 0,
      commissionPerLot: parseFloat(editServerComm) || 0,
      status: editServerStatus,
    });
    setEditingBroker(null);
    showToast(`Saved server configuration for ${editingBroker.name}`);
  };

  // Filtered popular brokers
  const filteredPopularBrokers = useMemo(() => {
    if (!brokerSearch.trim()) return POPULAR_BROKERS;
    const q = brokerSearch.toLowerCase();
    return POPULAR_BROKERS.filter(
      (b) =>
        b.brandName.toLowerCase().includes(q) ||
        b.legalName.toLowerCase().includes(q) ||
        b.jurisdiction.toLowerCase().includes(q)
    );
  }, [brokerSearch]);

  // Filtered accounts table
  const filteredAccounts = useMemo(() => {
    return users.filter((u) => {
      if (filterBrokerName !== 'all') {
        if (
          u.brokerName.toLowerCase().replace(/[^a-z0-9]/g, '') !==
          filterBrokerName.toLowerCase().replace(/[^a-z0-9]/g, '')
        ) {
          return false;
        }
      }
      if (filterMode !== 'all') {
        if (u.accountMode !== filterMode) return false;
      }
      if (accountSearch.trim()) {
        const q = accountSearch.toLowerCase();
        return (
          u.accountNumber.toLowerCase().includes(q) ||
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.brokerServer.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, filterBrokerName, filterMode, accountSearch]);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#0F172A] text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs sm:text-sm font-medium">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="p-1 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Hero Header & Action CTAs */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                MT5 Multi-Broker Ecosystem
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500 font-mono">
                {stats.totalPopularBrokers} Popular Brokers Active
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1.5 tracking-tight">
              Popular Brokers &amp; Account Provisioning
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
              Manage popular brokers (Exness, JustMarkets, IC Markets, XM Global, Pepperstone, FBS, HFM, OctaFX, Deriv). Assign Real or Demo accounts to traders with custom initial balances, leverage, and server bridges.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenAssignModal('Exness', 'Real')}
              className="h-10 px-4 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-emerald-400" />
              <span>Assign Real / Demo Account</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddServerModal(true)}
              className="h-10 px-3.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-slate-500" />
              <span>Add Server Endpoint</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Metric Tiles */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-6 pt-6 border-t border-slate-100">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
            <div className="text-[11px] font-medium text-slate-500 flex items-center justify-between">
              <span>Popular Brokers</span>
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="text-xl font-bold text-slate-900 mt-1">
              {stats.totalPopularBrokers}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 truncate">
              Exness, JustMarkets, IC Markets +6
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
            <div className="text-[11px] font-medium text-emerald-700 flex items-center justify-between">
              <span>Real Trader Accounts</span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div className="text-xl font-bold text-emerald-900 mt-1">
              {stats.totalRealAccs}
            </div>
            <div className="text-[11px] font-mono text-emerald-700 mt-0.5">
              ${stats.totalRealEquity.toLocaleString(undefined, { minimumFractionDigits: 2 })} Total Equity
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100">
            <div className="text-[11px] font-medium text-blue-700 flex items-center justify-between">
              <span>Demo Trader Accounts</span>
              <Wallet className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="text-xl font-bold text-blue-900 mt-1">
              {stats.totalDemoAccs}
            </div>
            <div className="text-[11px] font-mono text-blue-700 mt-0.5">
              ${stats.totalDemoEquity.toLocaleString(undefined, { minimumFractionDigits: 2 })} Demo Balance
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-100">
            <div className="text-[11px] font-medium text-purple-700 flex items-center justify-between">
              <span>MT5 Execution Servers</span>
              <Server className="w-3.5 h-3.5 text-purple-600" />
            </div>
            <div className="text-xl font-bold text-purple-900 mt-1">
              {stats.onlineServers} <span className="text-xs text-purple-500 font-normal">/ {stats.totalServers}</span>
            </div>
            <div className="text-[11px] text-purple-700 mt-0.5 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              <span>All liquidity bridges online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
        <button
          type="button"
          onClick={() => setActiveTab('popular')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'popular'
              ? 'bg-[#0F172A] text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Popular Brokers Directory</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
            activeTab === 'popular' ? 'bg-slate-700 text-slate-200' : 'bg-slate-200 text-slate-700'
          }`}>
            {POPULAR_BROKERS.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('accounts')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'accounts'
              ? 'bg-[#0F172A] text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Assigned Accounts</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
            activeTab === 'accounts' ? 'bg-slate-700 text-slate-200' : 'bg-slate-200 text-slate-700'
          }`}>
            {users.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('servers')}
          className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
            activeTab === 'servers'
              ? 'bg-[#0F172A] text-white'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Server className="w-4 h-4" />
          <span>Server Endpoints &amp; Bridges</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
            activeTab === 'servers' ? 'bg-slate-700 text-slate-200' : 'bg-slate-200 text-slate-700'
          }`}>
            {brokers.length}
          </span>
        </button>
      </div>

      {/* TAB 1: Popular Brokers Directory */}
      {activeTab === 'popular' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={brokerSearch}
                onChange={(e) => setBrokerSearch(e.target.value)}
                placeholder="Search popular brokers (e.g. Exness, IC Markets)..."
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
            <div className="text-xs text-slate-500">
              Showing {filteredPopularBrokers.length} of {POPULAR_BROKERS.length} brokers
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredPopularBrokers.map((pb) => {
              // Find matching broker servers
              const matchingServers = brokers.filter(
                (b) =>
                  b.brokerName.toLowerCase().replace(/[^a-z0-9]/g, '') ===
                  pb.brandName.toLowerCase().replace(/[^a-z0-9]/g, '')
              );
              const realServers = matchingServers.filter((s) => !s.isDemo);
              const demoServers = matchingServers.filter((s) => s.isDemo);

              // Find trader users assigned to this broker
              const assignedUsers = users.filter(
                (u) =>
                  u.brokerName.toLowerCase().replace(/[^a-z0-9]/g, '') ===
                  pb.brandName.toLowerCase().replace(/[^a-z0-9]/g, '')
              );
              const realUsers = assignedUsers.filter((u) => u.accountMode === 'Real');
              const demoUsers = assignedUsers.filter((u) => u.accountMode === 'Demo');
              const realTotalEquity = realUsers.reduce((acc, u) => acc + (u.equity || u.balance || 0), 0);
              const demoTotalBalance = demoUsers.reduce((acc, u) => acc + (u.balance || 0), 0);

              return (
                <div
                  key={pb.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div>
                    {/* Top Broker Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg text-white shadow-sm"
                          style={{ backgroundColor: pb.badgeColor }}
                        >
                          {pb.initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-slate-900">
                              {pb.brandName}
                            </h3>
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700">
                              {pb.maxLeverage}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 font-medium">
                            {pb.legalName}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Regulation & Jurisdictions */}
                    <div className="mt-3.5 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      <div className="font-semibold text-slate-700 text-[11px] uppercase tracking-wider mb-0.5">
                        Regulation &amp; Licensing
                      </div>
                      <div className="text-slate-600 text-[11px] line-clamp-1">{pb.jurisdiction}</div>
                    </div>

                    {/* Account Stats & Assigned Balances */}
                    <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-100/80">
                        <div className="text-[10px] uppercase font-bold text-emerald-800">
                          Real Accounts ({realUsers.length})
                        </div>
                        <div className="text-sm font-bold text-emerald-950 font-mono mt-0.5">
                          ${realTotalEquity.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </div>
                        <div className="text-[10px] text-emerald-700 mt-0.5">
                          Total Real Equity
                        </div>
                      </div>

                      <div className="p-2.5 rounded-lg bg-blue-50/60 border border-blue-100/80">
                        <div className="text-[10px] uppercase font-bold text-blue-800">
                          Demo Accounts ({demoUsers.length})
                        </div>
                        <div className="text-sm font-bold text-blue-950 font-mono mt-0.5">
                          ${demoTotalBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </div>
                        <div className="text-[10px] text-blue-700 mt-0.5">
                          Active Demo Balance
                        </div>
                      </div>
                    </div>

                    {/* Infrastructure Servers */}
                    <div className="mt-3 space-y-1.5">
                      <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                        <span>Connected MT5 Servers</span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {matchingServers.length} Endpoints
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {realServers.map((s) => (
                          <span
                            key={s.id}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono bg-emerald-50 text-emerald-800 border border-emerald-200"
                            title={`Real server: ${s.host}:${s.port} (${s.region})`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span>{s.name}</span>
                          </span>
                        ))}
                        {demoServers.map((s) => (
                          <span
                            key={s.id}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-mono bg-blue-50 text-blue-800 border border-blue-200"
                            title={`Demo server: ${s.host}:${s.port} (${s.region})`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            <span>{s.name}</span>
                          </span>
                        ))}
                        {matchingServers.length === 0 && (
                          <span className="text-xs text-slate-400 italic">
                            No dedicated server registered yet.
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenAssignModal(pb.brandName, 'Real')}
                      className="flex-1 h-9 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Assign Real</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenAssignModal(pb.brandName, 'Demo')}
                      className="flex-1 h-9 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Wallet className="w-3.5 h-3.5" />
                      <span>Assign Demo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFilterBrokerName(pb.brandName);
                        setActiveTab('accounts');
                      }}
                      className="h-9 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors cursor-pointer"
                      title="View all assigned accounts for this broker"
                    >
                      <Users className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: Assigned Trader Accounts Table */}
      {activeTab === 'accounts' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={accountSearch}
                  onChange={(e) => setAccountSearch(e.target.value)}
                  placeholder="Filter by account, name, email..."
                  className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <select
                value={filterBrokerName}
                onChange={(e) => setFilterBrokerName(e.target.value)}
                className="h-9 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm bg-white text-slate-700 focus:outline-none focus:border-[#1D4ED8]"
              >
                <option value="all">All Popular Brokers</option>
                {POPULAR_BROKERS.map((pb) => (
                  <option key={pb.id} value={pb.brandName}>
                    {pb.brandName}
                  </option>
                ))}
              </select>

              <select
                value={filterMode}
                onChange={(e) => setFilterMode(e.target.value as 'all' | 'Real' | 'Demo')}
                className="h-9 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm bg-white text-slate-700 focus:outline-none focus:border-[#1D4ED8]"
              >
                <option value="all">All Modes (Real &amp; Demo)</option>
                <option value="Real">Real Accounts Only</option>
                <option value="Demo">Demo Accounts Only</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleOpenAssignModal('Exness', 'Real')}
                className="h-9 px-3.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-emerald-400" />
                <span>Assign New Account</span>
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-5">Trader &amp; Account</th>
                    <th className="py-3 px-4">Assigned Broker</th>
                    <th className="py-3 px-4">Server</th>
                    <th className="py-3 px-4">Mode / Tier</th>
                    <th className="py-3 px-4 text-right">Balance</th>
                    <th className="py-3 px-4 text-right">Equity</th>
                    <th className="py-3 px-4 text-center">Leverage</th>
                    <th className="py-3 px-4 text-center">KYC</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredAccounts.map((u) => {
                    const matchedBroker = POPULAR_BROKERS.find(
                      (pb) =>
                        pb.brandName.toLowerCase().replace(/[^a-z0-9]/g, '') ===
                        u.brokerName.toLowerCase().replace(/[^a-z0-9]/g, '')
                    );

                    return (
                      <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">
                              {u.fullName.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900 flex items-center gap-2">
                                <span>{u.fullName}</span>
                                <span className="font-mono text-xs text-slate-500 font-normal">
                                  #{u.accountNumber}
                                </span>
                              </div>
                              <div className="text-xs text-slate-400">{u.email}</div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: matchedBroker?.badgeColor || '#64748b' }}
                            />
                            <span className="font-semibold text-slate-900">
                              {u.brokerName}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                            {u.brokerServer}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                                u.accountMode === 'Real'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : 'bg-blue-100 text-blue-800 border border-blue-300'
                              }`}
                            >
                              {u.accountMode}
                            </span>
                            <span className="text-xs text-slate-600 font-medium">
                              {u.tier}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-slate-900">
                          ${u.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>

                        <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-emerald-700">
                          ${(u.equity ?? u.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>

                        <td className="py-3.5 px-4 text-center font-mono text-xs text-slate-600">
                          {u.leverage}
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          {u.kycVerified ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-700">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Verified</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-amber-700">
                              <Clock className="w-3 h-3" />
                              <span>Pending</span>
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const creds = `MT5 Login: ${u.accountNumber}\nPassword: ${u.password || 'Trader@2026'}\nServer: ${u.brokerServer}\nBroker: ${u.brokerName}`;
                                navigator.clipboard?.writeText(creds);
                                setCopiedAccountId(u.id);
                                setTimeout(() => setCopiedAccountId(null), 2500);
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors inline-flex items-center gap-1 cursor-pointer"
                              title="Copy Credentials to give to User"
                            >
                              {copiedAccountId === u.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  <span className="text-[11px] text-emerald-700 font-semibold">Copied</span>
                                </>
                              ) : (
                                <>
                                  <KeyRound className="w-3.5 h-3.5 text-slate-400" />
                                  <span>Credentials</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setQuickBalanceUser(u);
                                setQuickBalanceVal(String(u.balance));
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors inline-flex items-center gap-1 cursor-pointer"
                              title="Set initial or adjusted balance"
                            >
                              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Balance</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAssignTargetType('existing');
                                setSelectedUserId(u.id);
                                setAssignBrokerName(u.brokerName);
                                setAssignMode(u.accountMode);
                                setAssignTier(u.tier);
                                setAssignLeverage(u.leverage);
                                setAssignBalance(u.balance);
                                setCustomBalanceInput(String(u.balance));
                                setShowAssignModal(true);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              <span>Reassign</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredAccounts.length === 0 && (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-slate-400 text-xs">
                        No assigned trader accounts matching the filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MT5 Server Endpoints Table */}
      {activeTab === 'servers' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                MT5 Server Endpoints &amp; Liquidity Bridges
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure execution hosts, spread markups, commissions, and online/maintenance states.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddServerModal(true)}
              className="h-9 px-4 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Provision New Server</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-5">Server &amp; Broker</th>
                    <th className="py-3 px-4">Endpoint Host</th>
                    <th className="py-3 px-4">Region</th>
                    <th className="py-3 px-4">Execution</th>
                    <th className="py-3 px-4 text-right">Markup (pts)</th>
                    <th className="py-3 px-4 text-right">Comm. / Lot</th>
                    <th className="py-3 px-4 text-right">Accounts</th>
                    <th className="py-3 px-4">State</th>
                    <th className="py-3 px-5 text-right">Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {brokers.map((brk) => (
                    <tr key={brk.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2.5">
                          <Server className="w-4 h-4 text-slate-400 shrink-0" />
                          <div>
                            <div className="font-semibold text-slate-900">{brk.name}</div>
                            <div className="text-xs text-slate-500">
                              {brk.brokerName} · {brk.isDemo ? 'Demo' : 'Real'} · Max {brk.maxLeverage}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-800">
                        {brk.host}:{brk.port}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 font-medium">{brk.region}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700">
                          {brk.executionType}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                        {brk.spreadMarkupPoints}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                        ${brk.commissionPerLot.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900 font-semibold">
                        {brk.activeAccounts.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {brk.status === 'online' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Online</span>
                          </span>
                        ) : brk.status === 'maintenance' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Maintenance</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>Offline</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => onAction('toggleBroker', { id: brk.id })}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                          >
                            {brk.status === 'online' ? 'Maintenance' : 'Set Online'}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(brk)}
                            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                            aria-label={`Configure ${brk.name}`}
                            title="Configure Server"
                          >
                            <SlidersHorizontal className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Assign Real or Demo Account to User with Initial Balance           */}
      {/* ========================================================================= */}
      {showAssignModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowAssignModal(false)}
        >
          <div
            className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl my-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <UserPlus className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    Assign Real or Demo Broker Account
                  </h3>
                  <p className="text-xs text-slate-300">
                    Set up trader credentials, initial balance, leverage, and MT5 bridge
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAssignModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAssignSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              {/* Step 1: Assignment Target (Existing vs New Trader) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  1. Target Trader Profile
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-3">
                  <button
                    type="button"
                    onClick={() => setAssignTargetType('existing')}
                    className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      assignTargetType === 'existing'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Assign to Existing Trader ({users.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setAssignTargetType('new')}
                    className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      assignTargetType === 'new'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Create New Trader Profile
                  </button>
                </div>

                {assignTargetType === 'existing' ? (
                  <div>
                    <select
                      value={activeSelectedUserId}
                      onChange={(e) => setSelectedUserId(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                    >
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          #{u.accountNumber} — {u.fullName} ({u.email}) [Current: {u.brokerName} {u.accountMode} · ${u.balance}]
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={newFullName}
                        onChange={(e) => setNewFullName(e.target.value)}
                        placeholder="e.g. Alexander Vance"
                        className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#1D4ED8]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="trader@domain.com"
                        className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#1D4ED8]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Country / Jurisdiction
                      </label>
                      <input
                        type="text"
                        value={newCountry}
                        onChange={(e) => setNewCountry(e.target.value)}
                        placeholder="e.g. Kenya, Nigeria, South Africa, UAE"
                        className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#1D4ED8]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Step 2: Select Popular Broker */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  2. Select Popular Broker
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-3 gap-2">
                  {POPULAR_BROKERS.map((pb) => {
                    const isSelected = assignBrokerName === pb.brandName;
                    return (
                      <button
                        key={pb.id}
                        type="button"
                        onClick={() => {
                          setAssignBrokerName(pb.brandName);
                          setAssignServer('');
                        }}
                        className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${
                          isSelected
                            ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                            : 'border-slate-200 bg-white hover:border-slate-300 text-slate-800'
                        }`}
                      >
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs text-white shrink-0"
                          style={{ backgroundColor: pb.badgeColor }}
                        >
                          {pb.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-xs truncate leading-tight">
                            {pb.brandName}
                          </div>
                          <div
                            className={`text-[10px] truncate ${
                              isSelected ? 'text-slate-300' : 'text-slate-500'
                            }`}
                          >
                            Max {pb.maxLeverage.split(' ')[0]}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Account Mode (Real vs Demo) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  3. Account Mode
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAssignMode('Real');
                      setAssignTier('Standard');
                      setAssignServer('');
                      if (assignBalance > 5000) {
                        setAssignBalance(500);
                        setCustomBalanceInput('500');
                      }
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                      assignMode === 'Real'
                        ? 'border-emerald-600 bg-emerald-50/80 ring-2 ring-emerald-500'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-900">Real Account</div>
                      <div className="text-xs text-slate-500">Live STP/ECN market execution</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAssignMode('Demo');
                      setAssignTier('Demo');
                      setAssignServer('');
                      setAssignBalance(10000);
                      setCustomBalanceInput('10000');
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                      assignMode === 'Demo'
                        ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-500'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-900">Demo Account</div>
                      <div className="text-xs text-slate-500">Virtual test funds practice</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Step 4: Server Endpoint & Leverage */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    4. Server Bridge
                  </label>
                  <select
                    value={effectiveServer}
                    onChange={(e) => setAssignServer(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {availableServersForAssign.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.region} · {s.executionType})
                      </option>
                    ))}
                    {availableServersForAssign.length === 0 && (
                      <option value={`${assignBrokerName}-${assignMode === 'Demo' ? 'Demo' : 'Live'}`}>
                        {assignBrokerName}-{assignMode === 'Demo' ? 'Demo' : 'Live'} (Default bridge)
                      </option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Max Leverage
                  </label>
                  <select
                    value={assignLeverage}
                    onChange={(e) => setAssignLeverage(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {LEVERAGE_OPTIONS.map((lev) => (
                      <option key={lev} value={lev}>
                        {lev}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Step 5: Initial Balance ($ USD) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    5. Initial Balance (USD)
                  </label>
                  <span className="text-xs font-mono font-bold text-emerald-700">
                    ${(Number(customBalanceInput) || 0).toLocaleString()} USD
                  </span>
                </div>

                {/* Quick Presets Chips */}
                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {(assignMode === 'Real' ? REAL_BALANCE_PRESETS : DEMO_BALANCE_PRESETS).map(
                    (preset) => {
                      const isSelected = Number(customBalanceInput) === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setAssignBalance(preset);
                            setCustomBalanceInput(String(preset));
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-slate-900 text-white shadow-sm'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          }`}
                        >
                          ${preset.toLocaleString()}
                        </button>
                      );
                    }
                  )}
                </div>

                {/* Direct Numeric Input */}
                <div className="relative">
                  <DollarSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    min="0"
                    step="10"
                    required
                    value={customBalanceInput}
                    onChange={(e) => setCustomBalanceInput(e.target.value)}
                    placeholder="Enter custom starting balance..."
                    className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              {/* Step 6: Account Tier & Optional Ticket */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Account Tier
                  </label>
                  <select
                    value={assignTier}
                    onChange={(e) => setAssignTier(e.target.value as AccountTier)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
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
                    Account Ticket Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={assignCustomTicket}
                    onChange={(e) => setAssignCustomTicket(e.target.value)}
                    placeholder="Auto-generated if empty"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm font-mono focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Trader Password (Credentials)
                  </label>
                  <input
                    type="text"
                    required
                    value={assignPassword}
                    onChange={(e) => setAssignPassword(e.target.value)}
                    placeholder="Trader@2026"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm font-mono focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              {/* KYC Checkbox */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="assignKyc"
                  checked={assignKycVerified}
                  onChange={(e) => setAssignKycVerified(e.target.checked)}
                  className="w-4 h-4 rounded text-slate-900 border-slate-300 focus:ring-slate-900"
                />
                <label htmlFor="assignKyc" className="text-xs text-slate-700 cursor-pointer">
                  Mark KYC as verified (enables immediate deposits and trading)
                </label>
              </div>

              {/* Modal Footer Actions */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs sm:text-sm font-bold shadow-md transition-all disabled:opacity-50 cursor-pointer flex items-center gap-2"
                >
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>
                    Assign {assignBrokerName} {assignMode} Account
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Quick Balance Adjust Modal                                         */}
      {/* ========================================================================= */}
      {quickBalanceUser && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setQuickBalanceUser(null)}
        >
          <div
            className="w-full max-w-md bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">Adjust Trader Balance</h3>
                <p className="text-xs text-slate-300">
                  #{quickBalanceUser.accountNumber} · {quickBalanceUser.fullName} ({quickBalanceUser.brokerName})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuickBalanceUser(null)}
                className="p-1 rounded text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleQuickBalanceSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  New Balance (USD)
                </label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="number"
                    step="10"
                    min="0"
                    required
                    value={quickBalanceVal}
                    onChange={(e) => setQuickBalanceVal(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[200, 500, 1000, 5000, 10000, 50000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setQuickBalanceVal(String(preset))}
                    className="px-2.5 py-1 rounded text-xs font-mono bg-slate-100 hover:bg-slate-200 text-slate-700"
                  >
                    ${preset.toLocaleString()}
                  </button>
                ))}
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setQuickBalanceUser(null)}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Save Balance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Provision New Server Endpoint                                      */}
      {/* ========================================================================= */}
      {showAddServerModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowAddServerModal(false)}
        >
          <div
            className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xl my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">Provision MT5 Server Endpoint</h3>
                <p className="text-xs text-slate-300">Register host, port, and liquidity bridge</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddServerModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateServer} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Broker Parent
                  </label>
                  <select
                    value={newServerBrokerName}
                    onChange={(e) => setNewServerBrokerName(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {POPULAR_BROKERS.map((pb) => (
                      <option key={pb.id} value={pb.brandName}>
                        {pb.brandName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Server Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newServerName}
                    onChange={(e) => setNewServerName(e.target.value)}
                    placeholder="e.g. Exness-MT5Real18"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Region</label>
                  <input
                    type="text"
                    value={newServerRegion}
                    onChange={(e) => setNewServerRegion(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Host Endpoint</label>
                  <input
                    type="text"
                    required
                    value={newServerHost}
                    onChange={(e) => setNewServerHost(e.target.value)}
                    placeholder="real18.exness-mt5.net"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Port</label>
                  <input
                    type="number"
                    min="1"
                    max="65535"
                    value={newServerPort}
                    onChange={(e) => setNewServerPort(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Execution Model
                  </label>
                  <select
                    value={newServerExec}
                    onChange={(e) => setNewServerExec(e.target.value as BrokerExecutionType)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {EXEC_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Max Leverage
                  </label>
                  <select
                    value={newServerLev}
                    onChange={(e) => setNewServerLev(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {LEVERAGE_OPTIONS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Spread Markup (pts)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newServerSpread}
                    onChange={(e) => setNewServerSpread(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Commission / Lot (USD)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={newServerComm}
                    onChange={(e) => setNewServerComm(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={newServerDemo}
                  onChange={(e) => setNewServerDemo(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-[#1D4ED8]"
                />
                <span>Demo environment endpoint (virtual ticks)</span>
              </label>

              <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddServerModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-bold hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  Provision Server
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Edit Server Modal                                                  */}
      {/* ========================================================================= */}
      {editingBroker && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setEditingBroker(null)}
        >
          <div
            className="w-full max-w-md max-h-[88vh] overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white">{editingBroker.name}</h3>
                <p className="text-xs text-slate-300">Server Endpoint Configuration</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingBroker(null)}
                className="p-1 rounded text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEditServer} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Broker Parent
                  </label>
                  <input
                    type="text"
                    value={editServerBrokerName}
                    onChange={(e) => setEditServerBrokerName(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Region</label>
                  <input
                    type="text"
                    value={editServerRegion}
                    onChange={(e) => setEditServerRegion(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
                  <select
                    value={editServerStatus}
                    onChange={(e) => setEditServerStatus(e.target.value as BrokerStatus)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    <option value="online">Online</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="offline">Offline</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">Host</label>
                  <input
                    type="text"
                    value={editServerHost}
                    onChange={(e) => setEditServerHost(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Port</label>
                  <input
                    type="number"
                    min="1"
                    max="65535"
                    value={editServerPort}
                    onChange={(e) => setEditServerPort(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Execution
                  </label>
                  <select
                    value={editServerExec}
                    onChange={(e) => setEditServerExec(e.target.value as BrokerExecutionType)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {EXEC_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Spread Markup (pts)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editServerSpread}
                    onChange={(e) => setEditServerSpread(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Comm. / Lot
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={editServerComm}
                    onChange={(e) => setEditServerComm(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingBroker(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-bold hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
                >
                  Save Configuration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
