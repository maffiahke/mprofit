'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Info,
  QrCode,
  Search,
  TrendingUp,
  X,
} from 'lucide-react';
import type { AccountProfile } from '@/components/AccountsView';

export interface BrokerDirectoryItem {
  id: string;
  companyName: string;
  brandName: string;
  initials: string;
  badgeColor: string;
  servers: string[];
  website: string;
  email: string;
  country: string;
  regionLabel: string;
}

// Compact spec: [companyName, brandName, color, country, regionLabel, servers]
type BrokerSpec = [string, string, string, string, string, string[]];

const slugOf = (brand: string) =>
  brand.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'broker';

const initialsOf = (brand: string) => {
  const words = brand.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return brand.slice(0, 2).toUpperCase();
};

function buildDirectory(specs: BrokerSpec[]): BrokerDirectoryItem[] {
  return specs.map(([companyName, brandName, badgeColor, country, regionLabel, servers], i) => {
    const slug = slugOf(brandName);
    return {
      id: `brk-${i}-${slug}`,
      companyName,
      brandName,
      initials: initialsOf(brandName),
      badgeColor,
      servers,
      website: `https://www.${slug}.com`,
      email: `support@${slug}.com`,
      country,
      regionLabel,
    };
  });
}

const BROKER_SPECS: BrokerSpec[] = [
  // Exness group (yellow badges, like the MT5 broker list)
  ['Exness B.V.', 'ExnessBV', '#f9a825', 'Curaçao / Vanuatu', 'EU1, Hedge', ['ExnessV-MT5Real7', 'ExnessV-MT5Trial8']],
  ['OEXN Limited', 'OEXNLimited', '#111827', 'South Africa', 'EU1, Hedge', ['OEXN-MT5Real4', 'OEXN-MT5Trial5']],
  ['Exness (VG) Ltd', 'ExnessVGLtd, ExnessVG', '#f9a825', 'Saint Vincent and the Grenadines', 'EU1, Hedge', ['Exness-VMT5Real2', 'Exness-VMT5Trial3']],
  ['Exness Technologies Ltd', 'Exness', '#f9a825', 'Cyprus / UK', 'EU2, Hedge', ['Exness-MT5Real8', 'Exness-MT5Trial9']],
  ['Exness (MU) Ltd', 'ExnessMU', '#f9a825', 'Mauritius', 'EU2, Hedge', ['ExnessMU-MT5Real3', 'ExnessMU-MT5Trial4']],
  ['Exness (KE) Limited', 'ExnessKE', '#f9a825', 'Kenya', 'AF1, Hedge', ['ExnessKE-MT5Real10', 'ExnessKE-MT5Trial11']],
  ['Exness (BZ) Ltd.', 'ExnessBZ', '#f9a825', 'Belize', 'LD4, Hedge', ['ExnessBZ-MT5Real6', 'ExnessBZ-MT5Trial7']],
  ['Exness (SC) Ltd', 'ExnessSCLtd, ExnessSC', '#f9a825', 'Seychelles / UK', 'EU2, Hedge', ['Exness-Trial6', 'Exness-MT5Real12', 'Exness-MT5Real15']],

  // Just / J2T group
  ['Just Global Markets Ltd.', 'JustMarkets', '#0b63f6', 'Seychelles / Cyprus', 'UK1, Hedge', ['JustMarkets-Demo', 'JustMarkets-Demo2', 'JustMarkets-Live', 'JustMarkets-Pro']],
  ['JustMarkets CY Ltd', 'JustMarketsCY', '#0b63f6', 'Cyprus', 'EU2, Hedge', ['JustMarketsCY-Demo', 'JustMarketsCY-Live']],
  ['J2T SERVICES LTD', 'J2t2Trade', '#1e3a8a', 'Mauritius', 'LD4, Hedge', ['J2T-Demo', 'J2T-Live']],
  ['Lime Ltd.', 'Just2TradeSVG', '#0ea5e9', 'Saint Vincent and the Grenadines', 'LD4, Hedge', ['Just2TradeSVG-Demo', 'Just2TradeSVG-Live']],

  // Major global brokers
  ['Raw Trading Ltd', 'IC Markets', '#16a34a', 'Seychelles / Australia', 'LD4, Hedge', ['ICMarketsSC-Demo', 'ICMarketsSC-Live03']],
  ['IC Markets (EU) Ltd', 'ICMarketsEU', '#15803d', 'Cyprus', 'EU2, Hedge', ['ICMarketsEU-Demo', 'ICMarketsEU-Live']],
  ['IC Markets (KE) Limited', 'ICMarketsKE', '#111827', 'Kenya', 'AF1, Hedge', ['ICMarketsKE', 'ICMarketsKE-Demo']],
  ['IC Markets MENA Securities L.L.C', 'ICMENA', '#111827', 'United Arab Emirates', 'EU2, Hedge', ['ICMENA', 'ICMENA-Demo']],
  ['IC Markets Ltd', 'ICMarketsInternational', '#111827', 'Seychelles / Australia', 'LD4, Hedge', ['ICMarketsInternational', 'ICMarketsInternational-Demo']],
  ['Global Dynamic Markets Limited', 'GlobalDynamicMarkets', '#0e7490', 'Vanuatu / Australia', 'LD4, Hedge', ['GlobalDynamicMarkets', 'GlobalDynamicMarkets-Demo']],
  ['XM Global Limited', 'XM', '#dc2626', 'Belize / Cyprus', 'LD1, Hedge', ['XMGlobal-MT5', 'XMGlobal-MT5 2', 'XMGlobal-MT5 3']],
  ['Trading Point of Financial Instruments Ltd', 'XM Europe', '#b91c1c', 'Cyprus', 'EU2, Hedge', ['XMGlobal-MT5 4', 'XMGlobal-MT5Trial 5']],
  ['Pepperstone Markets Limited', 'Pepperstone', '#2563eb', 'Bahamas / UK', 'NY4, Hedge', ['Pepperstone-Demo', 'Pepperstone-Live']],
  ['Pepperstone Group Limited', 'PepperstoneAU', '#1d4ed8', 'Australia', 'NY4, Hedge', ['PepperstoneAU-Demo', 'Pepperstone-Live02']],
  ['FBS Markets Inc.', 'FBS', '#0ea5e9', 'Belize', 'SG1, Hedge', ['FBS-Demo', 'FBS-Real']],
  ['HF Markets (SV) Ltd.', 'HFMarketsGlobal', '#e53935', 'Saint Vincent and the Grenadines', 'FR2, Hedge', ['HFMarketsGlobal', 'HFM-DemoServer', 'HFM-LiveServer01']],
  ['HFM Investments Ltd', 'HFMarketsKE', '#e53935', 'Kenya', 'AF1, Hedge', ['HFMarketsKE', 'HFMarketsKE-Demo']],
  ['HF Markets SA (Pty) Ltd', 'HFMarketsSA', '#e53935', 'South Africa', 'AF1, Hedge', ['HFMarketsSA', 'HFMarketsSA-Demo']],
  ['HF Markets (Seychelles) Ltd.', 'HFMarketsSC', '#e53935', 'Seychelles', 'LD4, Hedge', ['HFMarketsSC', 'HFMarketsSC-Demo']],
  ['HF Markets (Europe) Ltd', 'HFMarketsEurope', '#e53935', 'Cyprus', 'EU2, Hedge', ['HFMarketsEurope', 'HFMarketsEurope-Demo']],
  ['HF Markets (DIFC) Limited', 'HFMarketsMENA', '#e53935', 'United Arab Emirates', 'EU2, Hedge', ['HFMarketsMENA', 'HFMarketsMENA-Demo']],
  ['HF Markets (UK) Limited', 'HFMarketsUK', '#e53935', 'United Kingdom', 'EU2, Hedge', ['HFMarketsUK', 'HFMarketsUK-Demo']],
  ['Octa Markets Incorporated', 'OctaFX', '#6366f1', 'Mwali / Cyprus', 'LD4, Hedge', ['OctaFX-Demo', 'OctaFX-Real']],
  ['Deriv Investments (Europe) Ltd', 'Deriv', '#ef4444', 'Malta / UK', 'FR2, Hedge', ['Deriv-Demo', 'Deriv-Server-01']],
  ['Vantage International Group Limited', 'Vantage', '#0f766e', 'Vanuatu / Australia', 'LD4, Hedge', ['VT-Demo', 'VT-Live']],
  ['Tickmill Group Ltd', 'Tickmill', '#ea580c', 'Seychelles / UK', 'LD4, Hedge', ['Tickmill-Demo', 'Tickmill-Live']],
  ['ThinkMarkets Group', 'ThinkMarkets', '#7c3aed', 'UK / Australia', 'LD4, Hedge', ['ThinkMarkets-Demo', 'ThinkMarkets-Live']],
  ['Admiral Markets AS', 'Admiral Markets', '#1e40af', 'Estonia / UK', 'LD4, Hedge', ['AdmiralMarkets-Demo', 'AdmiralMarkets-Live']],
  ['RoboForex LP', 'RoboForex', '#ca8a04', 'Belize', 'LD4, Hedge', ['RoboForex-ECN', 'RoboForex-Pro']],
  ['Alpari International', 'Alpari', '#be123c', 'Mauritius', 'LD4, Hedge', ['Alpari-MT5Demo', 'Alpari-MT5Real']],
  ['InstaTrade Investment Group', 'InstaForex', '#ea580c', 'Saint Vincent and the Grenadines', 'LD4, Hedge', ['InstaForex-Demo', 'InstaForex-Live01']],
  ['NPB Financial Technologies', 'NPBFX', '#0f172a', 'Saint Vincent and the Grenadines', 'LD4, Hedge', ['NPBFX-Real', 'NPBFX-Demo']],
  ['Freshforex Ltd', 'FreshForex', '#16a34a', 'Saint Vincent and the Grenadines', 'LD4, Hedge', ['FreshForex-Live', 'FreshForex-Demo']],
  ['Grand Capital Ltd', 'GrandCapital', '#334155', 'Saint Vincent and the Grenadines', 'LD4, Hedge', ['GrandCapital-Demo', 'GrandCapital-Real']],
  ['Nymstar Limited', 'Forex4you', '#0369a1', 'Saint Vincent and the Grenadines', 'LD4, Hedge', ['Forex4you-Server', 'Forex4you-Demo']],
  ['FT Global Services Ltd', 'ForexTime', '#0d9488', 'Cyprus / South Africa', 'LD4, Hedge', ['FXTM-Demo', 'FXTM-Real']],
  ['Ava Trade EU Ltd', 'AvaTrade', '#1e40af', 'Ireland', 'EU2, Hedge', ['AvaTrade-Demo', 'AvaTrade-Live']],
  ['First Prudential Markets Ltd', 'FP Markets', '#0f172a', 'Australia', 'NY4, Hedge', ['FPMarkets-Demo', 'FPMarkets-Live']],
  ['FP Markets Limited', 'FPMarketsKE', '#0f172a', 'Kenya', 'AF1, Hedge', ['FPMarketsKE', 'FPMarketsKE-Demo']],
  ['FP Markets Ltd.', 'FPMarketsLtd', '#0f172a', 'Cyprus / Australia', 'NY4, Hedge', ['FPMarketsLtd', 'FPMarketsLtd-Demo']],
  ['GO Markets Ltd', 'GoMarkets', '#4338ca', 'Australia', 'NY4, Hedge', ['GoMarkets-Demo', 'GoMarkets-Live']],
  ['AxiCorp Financial Services Pty Ltd', 'Axi', '#be123c', 'Australia / UK', 'NY4, Hedge', ['Axi-Demo', 'Axi-Live']],
  ['Eightcap Ltd', 'Eightcap', '#6d28d9', 'Australia / UK', 'LD4, Hedge', ['Eightcap-Demo', 'Eightcap-Live']],
  ['Fusion Markets Pty Ltd', 'FusionMarkets', '#0d9488', 'Australia', 'NY4, Hedge', ['Fusion-Demo', 'Fusion-Live']],
  ['BlackBull Markets Ltd', 'BlackBull', '#111827', 'New Zealand', 'LD4, Hedge', ['BlackBull-Live', 'BlackBull-Demo']],
  ['Xellion Markets Ltd', 'Xellion', '#6d28d9', 'Seychelles / Mauritius', 'LD4, Hedge', ['Xellion', 'Xellion-Demo', 'Xellion-Live']],
  ['TradeMax Global Markets', 'TMGM', '#b45309', 'Australia / Vanuatu', 'LD4, Hedge', ['TMGM-Demo', 'TMGM-Live']],
  ['PU Prime Ltd', 'PUPrime', '#1d4ed8', 'Mauritius / Seychelles', 'LD4, Hedge', ['PUPrime', 'PUPrime-Demo', 'PUPrime-Live']],
  ['PU Prime Trading Pty Ltd', 'PUPrimeTrading', '#1d4ed8', 'South Africa', 'AF1, Hedge', ['PUPrimeTrading', 'PUPrimeTrading-Demo', 'PUPrimeTrading-Live']],
  ['GIFX Prime Markets Ltd.', 'GifxPrime', '#b45309', 'Saint Vincent and the Grenadines', 'LD4, Hedge', ['GifxPrime', 'GifxPrime-Demo']],
  ['FxPro Markets Ltd.', 'FxProMarkets', '#dc2626', 'Cyprus / United Kingdom', 'LD4, Hedge', ['FxPro', 'Capital.com']],
  ['FXPRO Global Markets Ltd.', 'FXPROGlobal', '#b91c1c', 'Saint Vincent and the Grenadines / Bahamas', 'LD4, Hedge', ['FXPRO Global', 'FXPRO Global-Demo']],
  ['EFX Pro Limited', 'EFXPro', '#4c1d95', 'Saint Vincent and the Grenadines', 'LD4, Hedge', ['EFXPro', 'EFXPro-Demo']],
  ['Swissquote Bank SA', 'Swissquote', '#111827', 'Switzerland', 'EU2, Hedge', ['Swissquote-Demo', 'Swissquote-Live']],
  ['Dukascopy Bank SA', 'Dukascopy', '#9333ea', 'Switzerland', 'EU2, Hedge', ['DUKASCOPY-DEMO', 'DUKASCOPY-LIVE']],
  ['Capital Com SV Investments Ltd', 'Capital.com', '#0b63f6', 'Saint Vincent and the Grenadines', 'EU2, Hedge', ['CapitalCom-Demo', 'CapitalCom-Live']],
  ['Global Prime Pty Ltd', 'GlobalPrime', '#166534', 'Australia', 'NY4, Hedge', ['GlobalPrime-Live', 'GlobalPrime-Demo']],
];

export const BROKER_DIRECTORY: BrokerDirectoryItem[] = buildDirectory(BROKER_SPECS);

interface BrokersViewProps {
  onBack: () => void;
  onAddAccount: (account: AccountProfile) => void;
}

export function BrokersView({ onBack, onAddAccount }: BrokersViewProps) {
  const [query, setQuery] = useState('');
  const [infoBroker, setInfoBroker] = useState<BrokerDirectoryItem | null>(null);
  const [selectedBroker, setSelectedBroker] = useState<BrokerDirectoryItem | null>(null);
  const [authSheet, setAuthSheet] = useState<'demo' | 'login' | null>(null);
  // Broker's own servers merged with servers registered by the admin for this broker
  const [serverOptions, setServerOptions] = useState<string[]>([]);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [server, setServer] = useState('');
  const [leverage, setLeverage] = useState('1:500');
  const [loginInput, setLoginInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [accountTypeLogin, setAccountTypeLogin] = useState<'Demo' | 'Real'>('Real');
  const [accountKind, setAccountKind] = useState<'Trade account' | 'Investor'>('Trade account');
  const [savePassword, setSavePassword] = useState(true);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showMissingBrokerModal, setShowMissingBrokerModal] = useState(false);
  const [manualCompany, setManualCompany] = useState('');
  const [manualServer, setManualServer] = useState('');

  const trimmed = query.trim().toLowerCase();

  const visibleBrokers = useMemo(() => {
    if (!trimmed) return BROKER_DIRECTORY;
    return BROKER_DIRECTORY.filter(
      (b) =>
        b.companyName.toLowerCase().includes(trimmed) ||
        b.brandName.toLowerCase().includes(trimmed) ||
        b.servers.some((s) => s.toLowerCase().includes(trimmed))
    );
  }, [trimmed]);

  const openBrokerPage = (broker: BrokerDirectoryItem) => {
    setSelectedBroker(broker);
    setServerOptions(broker.servers);
    setServer(broker.servers[0]);
    setLoginInput('');
    setPasswordInput('');
    setAccountKind('Trade account');
    setSavePassword(true);
    setLoginError(null);

    // Pull the servers the admin registered accounts under for this broker so
    // the provided credentials (server + login + password) select a real account.
    fetch('/api/trader/auth')
      .then((res) => res.json())
      .then((data: { brokers?: { brokerName: string; name: string }[] }) => {
        if (!Array.isArray(data.brokers)) return;
        const brand = `${broker.companyName} ${broker.brandName}`.toLowerCase();
        const adminServers = data.brokers
          .filter((b) => brand.includes(b.brokerName.toLowerCase()))
          .map((b) => b.name)
          .filter(Boolean);
        if (adminServers.length === 0) return;
        const merged = Array.from(new Set([...broker.servers, ...adminServers]));
        setServerOptions(merged);
        setServer((prev) => (prev ? prev : merged[0]));
      })
      .catch(() => {
        // Keep the directory servers if the admin data is unreachable
      });
  };

  const handleOpenDemo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBroker) return;
    const randomLogin = String(2002300000 + Math.floor(Math.random() * 90000));
    onAddAccount({
      id: `acc-${Date.now()}`,
      clientName: `${selectedBroker.brandName.split(',')[0]} Client`,
      brokerCompany: selectedBroker.companyName,
      accountNumber: randomLogin,
      server: server || selectedBroker.servers[0],
      regionLabel: selectedBroker.regionLabel,
      accountType: 'Demo',
      leverage,
      currency: 'USD',
    });
  };

  const handleExistingLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBroker || !loginInput.trim()) return;

    setLoginError(null);
    setLoggingIn(true);

    try {
      const res = await fetch('/api/trader/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          login: loginInput.trim(),
          password: passwordInput.trim(),
          server: server || selectedBroker.servers[0],
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        error?: string;
        user?: {
          id: string;
          fullName: string;
          accountNumber: string;
          brokerName: string;
          brokerServer: string;
          country: string;
          accountMode: 'Real' | 'Demo';
          leverage: string;
          balance: number;
        };
      };
      if (res.ok && data.success && data.user) {
        // Access the account registered with the admin under the user's name
        onAddAccount({
          id: data.user.id || `acc-${Date.now()}`,
          clientName: data.user.fullName,
          brokerCompany: selectedBroker.companyName,
          accountNumber: data.user.accountNumber,
          server: data.user.brokerServer || server,
          regionLabel: data.user.country || selectedBroker.regionLabel,
          accountType: data.user.accountMode,
          leverage: data.user.leverage || leverage,
          currency: 'USD',
          balance: data.user.balance,
        });
        setLoggingIn(false);
        return;
      }
      setLoginError(
        data.error || 'Login failed. Please check the credentials provided by your administrator.'
      );
    } catch {
      setLoginError('Network connection error. Please try again.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleManualServerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCompany.trim() || !manualServer.trim()) return;
    const initials = manualCompany
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'MT';
    const createdBroker: BrokerDirectoryItem = {
      id: `brk-${Date.now()}`,
      companyName: manualCompany.trim(),
      brandName: manualCompany.trim(),
      initials,
      badgeColor: '#1976d2',
      servers: [manualServer.trim()],
      website: 'https://metatrader5.com',
      email: 'support@broker.com',
      country: 'Custom Server',
      regionLabel: 'Hedge',
    };
    setShowMissingBrokerModal(false);
    setManualCompany('');
    setManualServer('');
    openBrokerPage(createdBroker);
  };

  /* ------------------------------- Broker list ------------------------------ */

  const renderList = () => (
    <div className="flex flex-col h-full bg-white">
      {/* Top Bar matching Screenshot */}
      <header className="sticky top-0 z-20 flex items-center justify-between h-14 px-2.5 bg-white shrink-0">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 active:bg-slate-200 transition-colors text-[#111827]"
            aria-label="Back to accounts"
          >
            <ArrowLeft className="w-6 h-6 stroke-[2]" />
          </button>
          <h1 className="text-[20px] font-normal text-[#111827] tracking-[-0.01em]">
            Brokers
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowQrModal(true)}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 text-[#424242] transition-colors"
          aria-label="Scan broker QR code"
        >
          <QrCode className="w-[22px] h-[22px] stroke-[1.8]" />
        </button>
      </header>

      {/* Search Input Row */}
      <div className="px-4 pt-1 pb-2.5 bg-white shrink-0">
        <div className="flex items-center gap-3.5 pb-2 border-b border-[#e5e7eb]">
          <Search className="w-[22px] h-[22px] text-[#374151] stroke-[2] shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find broker"
            className="flex-1 text-[18px] text-[#111827] placeholder:text-[#9ca3af] bg-transparent focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-full text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Broker Results */}
      <div className="flex-1 overflow-y-auto bg-white">
        <div className="divide-y divide-[#e5e7eb]">
          {visibleBrokers.length === 0 ? (
            <div className="px-6 pt-10 pb-8 flex flex-col items-center text-center">
              {/* Stylized search-with-list graphic using Lucide Search + CSS bars */}
              <div className="flex items-center justify-center gap-2 text-[#dcdcdc] mb-3" aria-hidden="true">
                <div className="flex flex-col items-start gap-[7px]">
                  <span className="w-7 h-[5px] rounded-full bg-current" />
                  <span className="w-6 h-[5px] rounded-full bg-current" />
                  <span className="w-10 h-[5px] rounded-full bg-current" />
                </div>
                <Search className="w-16 h-16 stroke-[2.5] -ml-1" />
              </div>

              <h2 className="text-[19px] font-normal text-[#757575] mt-1">
                Use search to find a company
              </h2>

              <p className="text-[13.5px] leading-[1.48] text-[#8c8c8c] mt-4 max-w-[335px]">
                No matching brokerage company found for &ldquo;{query}&rdquo;. The
                application may feature brokerage companies which may not be regulated in
                your country. Exercise caution and responsibility before opening an
                account with any brokerage company.
              </p>
            </div>
          ) : (
            visibleBrokers.map((broker) => (
              <div
                key={broker.id}
                onClick={() => openBrokerPage(broker)}
                className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 active:bg-slate-100 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    style={{ backgroundColor: broker.badgeColor }}
                    className="w-[46px] h-[46px] rounded-[2px] flex items-center justify-center text-white font-medium text-[19px] tracking-tight shrink-0"
                  >
                    {broker.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[16.5px] font-bold text-[#111827] leading-snug truncate">
                      {broker.companyName}
                    </div>
                    <div className="text-[14.5px] font-normal text-[#1976d2] leading-snug truncate mt-0.5">
                      {broker.brandName}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setInfoBroker(broker);
                  }}
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#757575] hover:bg-slate-100 hover:text-[#111827] shrink-0"
                  aria-label={`${broker.companyName} details`}
                >
                  <Info className="w-[22px] h-[22px] stroke-[1.8]" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Bottom Sticky Action Footer */}
      <div className="border-t border-[#e5e7eb] bg-[#f8f9fa] shrink-0">
        <button
          type="button"
          onClick={() => setShowMissingBrokerModal(true)}
          className="w-full py-4 text-center text-[14.5px] font-semibold tracking-[0.02em] text-[#111827] uppercase hover:bg-slate-100 active:bg-slate-200 transition-colors cursor-pointer"
        >
          CAN&apos;T FIND YOUR BROKER?
        </button>
      </div>
    </div>
  );

  /* ------------------------- Broker login page ------------------------------ */

  const renderBrokerPage = () => {
    if (!selectedBroker) return null;
    return (
      <div className="flex flex-col h-full bg-[#f2f3f5]">
        {/* Header */}
        <header className="sticky top-0 z-20 flex items-center gap-1 h-14 px-1.5 bg-white shrink-0 border-b border-[#eceff1]">
          <button
            type="button"
            onClick={() => setSelectedBroker(null)}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 active:bg-slate-200 transition-colors text-[#111827]"
            aria-label="Back to brokers"
          >
            <ArrowLeft className="w-6 h-6 stroke-[2]" />
          </button>
          <h1 className="text-[18px] font-bold text-[#111827] tracking-[-0.01em] truncate pr-2">
            {selectedBroker.companyName}
          </h1>
        </header>

        <div className="flex-1 overflow-y-auto">
          {/* Open demo / real account rows — disabled: accounts are issued
              exclusively by the administrator through the credentials login */}
          <div className="bg-white opacity-40 pointer-events-none select-none" aria-disabled="true">
            <div
              className="w-full px-4 py-4 flex items-center gap-4 text-left border-b border-[#eceff1]"
              title="Accounts are issued by your administrator — use the login below"
            >
              <div className="w-11 h-11 rounded-full bg-[#e8f1fd] flex items-center justify-center shrink-0">
                <GraduationCap className="w-[22px] h-[22px] text-[#1976d2] stroke-[1.8]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[16px] font-bold text-[#111827] leading-tight">
                  Open a demo account
                </div>
                <div className="text-[13px] text-[#757575] leading-snug mt-0.5">
                  To learn trading and to test your strategies
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#9e9e9e] stroke-[2] shrink-0" />
            </div>

            <div
              className="w-full px-4 py-4 flex items-center gap-4 text-left"
              title="Accounts are issued by your administrator — use the login below"
            >
              <div className="w-11 h-11 rounded-full bg-[#e8f1fd] flex items-center justify-center shrink-0">
                <TrendingUp className="w-[22px] h-[22px] text-[#1976d2] stroke-[2]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[16px] font-bold text-[#111827] leading-tight">
                  Open a real account
                </div>
                <div className="text-[13px] text-[#757575] leading-snug mt-0.5">
                  For live trading, additional identification is required
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#9e9e9e] stroke-[2] shrink-0" />
            </div>
          </div>

          {/* Login to an existing account */}
          <form onSubmit={handleExistingLogin}>
            <div className="py-4 text-center">
              <span className="text-[15.5px] font-bold text-[#111827]">
                Login to an existing account
              </span>
              <p className="text-[12.5px] text-[#8c8c8c] mt-1 px-6 leading-snug">
                Use the login, password and server provided by your administrator
              </p>
              {loginError && (
                <p className="text-[13px] font-medium text-[#e5483d] mt-2 px-6 leading-snug">
                  {loginError}
                </p>
              )}
            </div>

            <div className="bg-white divide-y divide-[#eceff1]">
              {/* Type */}
              <div className="px-4 h-12 flex items-center justify-between gap-3">
                <span className="text-[16px] text-[#212121] shrink-0">Type</span>
                <div className="relative flex items-center">
                  <select
                    value={accountKind}
                    onChange={(e) => setAccountKind(e.target.value as 'Trade account' | 'Investor')}
                    className="appearance-none bg-transparent text-right text-[16px] text-[#111827] pr-7 focus:outline-none cursor-pointer"
                    aria-label="Account type"
                  >
                    <option value="Trade account">Trade account</option>
                    <option value="Investor">Investor</option>
                  </select>
                  <ChevronDown className="w-[18px] h-[18px] text-[#616161] stroke-[2] absolute right-0 pointer-events-none" />
                </div>
              </div>

              {/* Login */}
              <div className="px-4 h-12 flex items-center">
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  placeholder="Login"
                  className="w-full bg-transparent text-[16px] text-[#111827] placeholder:text-[#9e9e9e] focus:outline-none"
                  aria-label="Login"
                />
              </div>

              {/* Password */}
              <div className="px-4 h-12 flex items-center">
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Password"
                  className="w-full bg-transparent text-[16px] text-[#111827] placeholder:text-[#9e9e9e] focus:outline-none"
                  aria-label="Password"
                />
              </div>

              {/* Server */}
              <div className="px-4 h-12 flex items-center justify-between gap-3">
                <span className="text-[16px] text-[#212121] shrink-0">Server</span>
                <div className="relative flex items-center min-w-0">
                  <select
                    value={server}
                    onChange={(e) => {
                      setServer(e.target.value);
                      setLoginError(null);
                    }}
                    className="appearance-none bg-transparent text-right text-[16px] text-[#111827] pr-7 focus:outline-none cursor-pointer max-w-[220px] truncate"
                    aria-label="Trading server"
                  >
                    {serverOptions.map((srv) => (
                      <option key={srv} value={srv}>
                        {srv}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-[18px] h-[18px] text-[#616161] stroke-[2] absolute right-0 pointer-events-none" />
                </div>
              </div>

              {/* Save password */}
              <div className="px-4 h-12 flex items-center justify-between gap-3">
                <span className="text-[16px] text-[#212121]">Save password</span>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={savePassword}
                  onClick={() => setSavePassword((v) => !v)}
                  className={`min-w-[24px] min-h-[24px] w-6 h-6 rounded-[4px] flex items-center justify-center transition-colors ${
                    savePassword ? 'bg-[#1976d2]' : 'border-2 border-[#9e9e9e] bg-white'
                  }`}
                >
                  {savePassword && <Check className="w-4 h-4 text-white stroke-[3]" />}
                </button>
              </div>
            </div>

            {/* Forgot password */}
            <div className="py-4 text-center">
              <a
                href={selectedBroker.website}
                target="_blank"
                rel="noreferrer"
                className="text-[14px] text-[#1976d2] hover:underline"
              >
                Forgot password?
              </a>
            </div>

            {/* LOGIN button */}
            <div className="px-4 pb-8">
              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3.5 rounded-xl bg-[#1976d2] text-white text-[15px] font-bold tracking-[0.06em] uppercase hover:bg-blue-700 active:bg-blue-800 transition-colors disabled:opacity-60"
              >
                {loggingIn ? 'Logging in…' : 'Login'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full bg-white">
      {selectedBroker ? renderBrokerPage() : renderList()}

      {/* Broker Info Modal */}
      {infoBroker && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setInfoBroker(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">
                {infoBroker.brandName.split(',')[0]}
              </h2>
              <button
                type="button"
                onClick={() => setInfoBroker(null)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-2.5 text-[13.5px]">
              <div>
                <div className="text-slate-500 text-[12px]">Company Name</div>
                <div className="font-semibold text-slate-900">{infoBroker.companyName}</div>
              </div>
              <div>
                <div className="text-slate-500 text-[12px]">Jurisdiction</div>
                <div className="text-slate-800">{infoBroker.country}</div>
              </div>
              <div>
                <div className="text-slate-500 text-[12px]">Website</div>
                <div className="text-[#1976d2]">{infoBroker.website}</div>
              </div>
              <div>
                <div className="text-slate-500 text-[12px]">Support Email</div>
                <div className="text-slate-800">{infoBroker.email}</div>
              </div>
              <div>
                <div className="text-slate-500 text-[12px]">Trading Servers</div>
                <div className="text-slate-700 font-condensed text-[13px]">
                  {infoBroker.servers.join(', ')}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Open Demo Account Sheet */}
      {selectedBroker && authSheet === 'demo' && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center"
          onClick={() => setAuthSheet(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  style={{ backgroundColor: selectedBroker.badgeColor }}
                  className="w-9 h-9 rounded-[3px] flex items-center justify-center text-white font-semibold text-[15px] shrink-0"
                >
                  {selectedBroker.initials}
                </div>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-slate-900 truncate">
                    {selectedBroker.companyName}
                  </div>
                  <div className="text-[12.5px] text-[#1976d2]">
                    {selectedBroker.brandName.split(',')[0]}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAuthSheet(null)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleOpenDemo} className="p-5 space-y-3.5">
              <div>
                <label className="text-[12.5px] font-medium text-slate-600 block mb-1">
                  Server
                </label>
                <select
                  value={server}
                  onChange={(e) => setServer(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[14px] bg-white focus:outline-none focus:border-[#1976d2]"
                >
                  {serverOptions.map((srv) => (
                    <option key={srv} value={srv}>
                      {srv}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[12.5px] font-medium text-slate-600 block mb-1">
                  Leverage
                </label>
                <select
                  value={leverage}
                  onChange={(e) => setLeverage(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[14px] bg-white focus:outline-none focus:border-[#1976d2]"
                >
                  <option value="1:100">1:100</option>
                  <option value="1:200">1:200</option>
                  <option value="1:500">1:500</option>
                  <option value="1:1000">1:1000</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1976d2] text-white text-[14px] font-semibold hover:bg-blue-700 transition-colors"
              >
                Register Demo Account
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Open Real Account (login) Sheet */}
      {selectedBroker && authSheet === 'login' && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center"
          onClick={() => setAuthSheet(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  style={{ backgroundColor: selectedBroker.badgeColor }}
                  className="w-9 h-9 rounded-[3px] flex items-center justify-center text-white font-semibold text-[15px] shrink-0"
                >
                  {selectedBroker.initials}
                </div>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-slate-900 truncate">
                    {selectedBroker.companyName}
                  </div>
                  <div className="text-[12.5px] text-[#1976d2]">
                    {selectedBroker.brandName.split(',')[0]}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAuthSheet(null)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExistingLogin} className="p-5 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {(['Real', 'Demo'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setAccountTypeLogin(mode)}
                    className={`py-2 rounded-xl border text-[13px] font-semibold ${
                      accountTypeLogin === mode
                        ? 'border-[#1976d2] bg-blue-50 text-[#1976d2]'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {mode} Account
                  </button>
                ))}
              </div>

              <div>
                <label className="text-[12.5px] font-medium text-slate-600 block mb-1">
                  Login
                </label>
                <input
                  type="text"
                  required
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  placeholder="e.g. 2002334189"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[14px] focus:outline-none focus:border-[#1976d2]"
                />
              </div>

              <div>
                <label className="text-[12.5px] font-medium text-slate-600 block mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Trading password"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[14px] focus:outline-none focus:border-[#1976d2]"
                />
              </div>

              <div>
                <label className="text-[12.5px] font-medium text-slate-600 block mb-1">
                  Server
                </label>
                <select
                  value={server}
                  onChange={(e) => setServer(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[14px] bg-white focus:outline-none focus:border-[#1976d2]"
                >
                  {serverOptions.map((srv) => (
                    <option key={srv} value={srv}>
                      {srv}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1976d2] text-white text-[14px] font-semibold hover:bg-blue-700 transition-colors"
              >
                Sign In
              </button>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Scanner Modal */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className="w-full max-w-xs bg-white rounded-2xl p-5 shadow-2xl text-center space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">Scan Broker QR</h2>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="w-36 h-36 mx-auto rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center">
              <QrCode className="w-24 h-24 text-slate-800 stroke-[1.5]" />
            </div>
            <p className="text-[13px] text-slate-500">
              Scan an MT5 broker QR code from your client portal to auto-fill server details.
            </p>
          </div>
        </div>
      )}

      {/* Can't Find Broker Modal */}
      {showMissingBrokerModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center"
          onClick={() => setShowMissingBrokerModal(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">
                Add Custom Broker Server
              </h2>
              <button
                type="button"
                onClick={() => setShowMissingBrokerModal(false)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleManualServerSubmit} className="p-5 space-y-3">
              <div>
                <label className="text-[12.5px] font-medium text-slate-600 block mb-1">
                  Company / Broker Name
                </label>
                <input
                  type="text"
                  required
                  value={manualCompany}
                  onChange={(e) => setManualCompany(e.target.value)}
                  placeholder="e.g. Global Prime Markets"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[14px] focus:outline-none focus:border-[#1976d2]"
                />
              </div>
              <div>
                <label className="text-[12.5px] font-medium text-slate-600 block mb-1">
                  Server Name
                </label>
                <input
                  type="text"
                  required
                  value={manualServer}
                  onChange={(e) => setManualServer(e.target.value)}
                  placeholder="e.g. GlobalPrime-MT5Live"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[14px] focus:outline-none focus:border-[#1976d2]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1976d2] text-white text-[14px] font-semibold hover:bg-blue-700 transition-colors"
              >
                Continue
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
