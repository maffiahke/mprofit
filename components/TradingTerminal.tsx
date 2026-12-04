'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowUpDown,
  FilePlus2,
  History,
  Menu,
  MessagesSquare,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useTradingEngine } from '@/hooks/use-trading-engine';
import { MainTab, Position } from '@/types/trading';
import { QuotesView } from '@/components/QuotesView';
import { ChartView } from '@/components/ChartView';
import { TradeView } from '@/components/TradeView';
import { HistoryView } from '@/components/HistoryView';
import { MessagesView } from '@/components/MessagesView';
import { NewOrderModal } from '@/components/NewOrderModal';
import { PositionActionModal } from '@/components/PositionActionModal';
import { NavDrawer } from '@/components/NavDrawer';
import {
  AccountsView,
  AccountProfile,
  DEFAULT_ACCOUNTS,
} from '@/components/AccountsView';
import { BrokersView } from '@/components/BrokersView';
import { AddSymbolView } from '@/components/AddSymbolView';
import { SymbolPropertiesView } from '@/components/SymbolPropertiesView';
import { TraderLoginModal } from '@/components/TraderLoginModal';
import { AdminTraderUser } from '@/types/admin';
import { ALL_SYMBOLS_POOL } from '@/lib/market-data';

export function TradingTerminal() {
  const {
    quotesMap,
    watchlistQuotes,
    availableToAddQuotes,
    activeSymbol,
    setActiveSymbol,
    setInspectedSymbol,
    activeQuote,
    timeframe,
    setTimeframe,
    activeCandles,
    countdownSec,
    persisted,
    accountMetrics,
    toast,
    placeMarketOrder,
    placePendingOrder,
    closePosition,
    bulkClosePositions,
    modifyPosition,
    cancelPendingOrder,
    depositFunds,
    resetDemoAccount,
    addSymbolToWatchlist,
    removeSymbolFromWatchlist,
    moveSymbolInWatchlist,
    sendChannelMessage,
    createChannel,
    updateAccountName,
    switchAccountNumber,
    connectTraderAccount,
    logoutTraderAccount,
  } = useTradingEngine();

  const [activeTab, setActiveTab] = useState<MainTab>('quotes');
  const [showAccountsView, setShowAccountsView] = useState(false);
  const [showBrokersView, setShowBrokersView] = useState(false);
  const [showAddSymbolView, setShowAddSymbolView] = useState(false);
  const [showPropertiesSymbol, setShowPropertiesSymbol] = useState<string | null>(null);
  // Accounts only exist once the trader signs in with admin-issued credentials.
  const [accounts, setAccounts] = useState<AccountProfile[]>([]);
  // null while the persisted session is being checked on first paint.
  const [sessionChecked, setSessionChecked] = useState(false);
  const [desktopPane, setDesktopPane] = useState<
    'charts' | 'trade' | 'history' | 'messages' | 'accounts' | 'brokers' | 'add-symbol'
  >('charts');
  const [desktopBottomTab, setDesktopBottomTab] = useState<'trade' | 'history' | 'messages'>(
    'trade'
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newOrderSymbol, setNewOrderSymbol] = useState<string | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [currentTrader, setCurrentTrader] = useState<AdminTraderUser | null>(null);

  // Restore a persisted trader session (if any) once on first paint.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('mt5_trader_session_v1');
      if (raw) {
        const t = JSON.parse(raw) as AdminTraderUser;
        if (t && t.accountNumber) {
          setCurrentTrader(t);
          connectTraderAccount({
            accountNumber: t.accountNumber,
            fullName: t.fullName,
            brokerServer: t.brokerServer,
            balance: typeof t.balance === 'number' ? t.balance : 0,
            winRate: t.winRate ?? null,
            accountMode: t.accountMode,
            silent: true,
          });
          setAccounts([
            {
              id: t.id || 'acc-session',
              clientName: t.fullName,
              brokerCompany: t.brokerName
                ? t.brokerName + ' Financial Services'
                : 'Just Global Markets Ltd.',
              accountNumber: t.accountNumber,
              server: t.brokerServer,
              regionLabel: t.country || 'Global',
              accountType: t.accountMode,
              leverage: t.leverage,
              currency: 'USD',
              winRate: t.winRate ?? null,
            },
          ]);
        }
      }
    } catch {
      // Corrupt session — ignore, trader signs in again
    }
    setSessionChecked(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The account currently connected to the engine — drives the drawer, header
  // and messages metadata so they update the moment a new account logs in.
  const activeAccount = accounts.find((a) => a.accountNumber === persisted.accountNumber);

  const handleTraderLoginSuccess = (trader: AdminTraderUser) => {
    setCurrentTrader(trader);
    try {
      window.localStorage.setItem(
        'mt5_trader_session_v1',
        JSON.stringify({ ...trader, loginAt: new Date().toISOString() })
      );
    } catch {
      // Storage unavailable — session simply won't persist
    }
    // Connect the admin-registered account: name, number, funded balance, server
    connectTraderAccount({
      accountNumber: trader.accountNumber,
      fullName: trader.fullName,
      brokerServer: trader.brokerServer,
      balance: typeof trader.balance === 'number' ? trader.balance : 0,
      winRate: trader.winRate ?? null,
      accountMode: trader.accountMode,
    });

    setAccounts((prev) => {
      const exists = prev.find((a) => a.accountNumber === trader.accountNumber);
      const newAcc: AccountProfile = {
        id: trader.id || `acc-${Date.now()}`,
        clientName: trader.fullName,
        brokerCompany: `${trader.brokerName} Financial Services`,
        accountNumber: trader.accountNumber,
        server: trader.brokerServer,
        regionLabel: trader.country || 'Global',
        accountType: trader.accountMode,
        leverage: trader.leverage,
        currency: 'USD',
        winRate: trader.winRate ?? null,
      };
      if (exists) {
        return prev.map((a) => (a.accountNumber === trader.accountNumber ? newAcc : a));
      }
      return [newAcc, ...prev];
    });
  };

  const selectMobileTab = (tab: MainTab) => {
    setShowAccountsView(false);
    setShowBrokersView(false);
    setShowAddSymbolView(false);
    setShowPropertiesSymbol(null);
    setActiveTab(tab);
  };

  const handleTraderLogout = () => {
    try {
      window.localStorage.removeItem('mt5_trader_session_v1');
    } catch {
      // Ignore
    }
    setCurrentTrader(null);
    setAccounts([]);
    logoutTraderAccount();
    setShowLoginModal(false);
    setShowAccountsView(false);
    setShowBrokersView(false);
    setShowAddSymbolView(false);
    setActiveTab('quotes');
  };

  const handleAddAccountFromBrokers = (acc: AccountProfile) => {
    setAccounts((prev) => {
      const exists = prev.some((a) => a.accountNumber === acc.accountNumber);
      return exists ? prev.map((a) => (a.accountNumber === acc.accountNumber ? acc : a)) : [...prev, acc];
    });
    if (typeof acc.balance === 'number') {
      // Credentials login: connect the admin-registered account (name, balance, server)
      connectTraderAccount({
        accountNumber: acc.accountNumber,
        fullName: acc.clientName,
        brokerServer: acc.server,
        balance: acc.balance,
        winRate: acc.winRate ?? null,
        accountMode: acc.accountType,
      });
    } else {
      switchAccountNumber(acc.accountNumber, acc.server, acc.accountType, acc.clientName);
    }
    setShowBrokersView(false);
    setShowAccountsView(true);
    setDesktopPane('accounts');
  };

  const handleDeleteAccount = (acc: AccountProfile) => {
    if (accounts.length <= 1) return; // keep at least one account
    setAccounts((prev) => prev.filter((a) => a.accountNumber !== acc.accountNumber));
    if (acc.accountNumber === persisted.accountNumber) {
      const fallback = accounts.find(
        (a) => a.accountNumber !== acc.accountNumber
      );
      if (fallback) {
        switchAccountNumber(
          fallback.accountNumber,
          fallback.server,
          fallback.accountType,
          fallback.clientName
        );
      }
    }
  };

  const handleOpenChartForSymbol = (symbol: string) => {
    setActiveSymbol(symbol);
    setActiveTab('charts');
  };

  const handleQuickTrade = (side: 'buy' | 'sell', volume: number) => {
    placeMarketOrder({
      symbol: activeQuote.symbol,
      side,
      volume,
    });
  };

  return (
    <div className="h-[100dvh] w-full bg-white text-slate-900 overflow-hidden flex flex-col">
      {/* Mobile & Tablet Layout (< 1024px): Exact 1:1 5-Tab Terminal */}
      <div className="flex lg:hidden flex-col h-full w-full overflow-hidden">
        <main className="flex-1 min-h-0 overflow-hidden relative">
          {showBrokersView ? (
            <BrokersView
              onBack={() => {
                setShowBrokersView(false);
                setShowAccountsView(true);
              }}
              onAddAccount={handleAddAccountFromBrokers}
            />
          ) : showPropertiesSymbol && quotesMap[showPropertiesSymbol] ? (
            <SymbolPropertiesView
              quote={quotesMap[showPropertiesSymbol]}
              onBack={() => setShowPropertiesSymbol(null)}
            />
          ) : showAddSymbolView ? (
            <AddSymbolView
              allSymbols={ALL_SYMBOLS_POOL}
              watchlistSymbols={persisted.watchlistOrder}
              onBack={() => setShowAddSymbolView(false)}
              onAddSymbol={addSymbolToWatchlist}
              onRemoveSymbol={removeSymbolFromWatchlist}
            />
          ) : showAccountsView ? (
            <AccountsView
              accounts={accounts}
              activeAccountNumber={persisted.accountNumber}
              balance={accountMetrics.balance}
              equity={accountMetrics.equity}
              onOpenDrawer={() => setDrawerOpen(true)}
              onOpenBrokers={() => setShowBrokersView(true)}
              onSwitchAccount={(acc) =>
                switchAccountNumber(acc.accountNumber, acc.server, acc.accountType, acc.clientName)
              }
              onDeleteAccount={handleDeleteAccount}
              onDeposit={depositFunds}
              onResetAccount={resetDemoAccount}
            />
          ) : (
            <>
              {activeTab === 'quotes' && (
                <QuotesView
                  quotes={watchlistQuotes}
                  availableToAdd={availableToAddQuotes}
                  activeSymbol={activeQuote.symbol}
                  onSelectSymbolForChart={handleOpenChartForSymbol}
                  onOpenNewOrder={(sym) => setNewOrderSymbol(sym)}
                  onOpenDrawer={() => setDrawerOpen(true)}
                  onOpenAddSymbol={() => setShowAddSymbolView(true)}
                  onOpenProperties={(sym) => setShowPropertiesSymbol(sym)}
                  onInspectSymbol={setInspectedSymbol}
                  onAddSymbol={addSymbolToWatchlist}
                  onRemoveSymbol={removeSymbolFromWatchlist}
                  onMoveSymbol={moveSymbolInWatchlist}
                />
              )}

              {activeTab === 'charts' && (
                <ChartView
                  quote={activeQuote}
                  allQuotes={watchlistQuotes}
                  candles={activeCandles}
                  timeframe={timeframe}
                  countdownSec={countdownSec}
                  positions={persisted.positions}
                  pendingOrders={persisted.pendingOrders}
                  onChangeSymbol={setActiveSymbol}
                  onChangeTimeframe={setTimeframe}
                  onQuickTrade={handleQuickTrade}
                  onOpenNewOrder={(sym) => setNewOrderSymbol(sym)}
                  onOpenDrawer={() => setDrawerOpen(true)}
                  onPlacePendingOrder={placePendingOrder}
                />
              )}

              {activeTab === 'trade' && (
                <TradeView
                  quotesMap={quotesMap}
                  balance={accountMetrics.balance}
                  equity={accountMetrics.equity}
                  usedMargin={accountMetrics.usedMargin}
                  freeMargin={accountMetrics.freeMargin}
                  marginLevel={accountMetrics.marginLevel}
                  floatingProfit={accountMetrics.floatingProfit}
                  positions={persisted.positions}
                  pendingOrders={persisted.pendingOrders}
                  onOpenNewOrder={(sym) => setNewOrderSymbol(sym || activeQuote.symbol)}
                  onSelectPosition={(pos) => setSelectedPosition(pos)}
                  onBulkClose={bulkClosePositions}
                  onCancelPendingOrder={cancelPendingOrder}
                  onOpenDrawer={() => setDrawerOpen(true)}
                />
              )}

              {activeTab === 'history' && (
                <HistoryView
                  quotesMap={quotesMap}
                  balance={accountMetrics.balance}
                  closedPositions={persisted.closedPositions}
                  balanceEntries={persisted.balanceEntries}
                  deals={persisted.deals}
                  ordersHistory={persisted.ordersHistory}
                  onOpenDrawer={() => setDrawerOpen(true)}
                />
              )}

              {activeTab === 'messages' && (
                <MessagesView
                  accountName={persisted.accountName || currentTrader?.fullName || ''}
                  accountNumber={persisted.accountNumber}
                  brokerName={currentTrader?.brokerName || activeAccount?.brokerCompany.replace(' Financial Services', '') || 'JustMarkets'}
                  brokerServer={persisted.brokerServer || activeAccount?.server || 'JustMarkets-Demo2'}
                  accountMode={persisted.accountMode || activeAccount?.accountType || 'Demo'}
                  balance={accountMetrics.balance}
                  equity={accountMetrics.equity}
                  leverage={activeAccount?.leverage || currentTrader?.leverage || '1:500'}
                  channels={persisted.channels}
                  onSendMessage={sendChannelMessage}
                  onCreateChannel={createChannel}
                  onUpdateAccountName={(name) => {
                    updateAccountName(name);
                    if (currentTrader) {
                      setCurrentTrader({ ...currentTrader, fullName: name });
                    }
                  }}
                  onOpenDrawer={() => setDrawerOpen(true)}
                  onLogout={handleTraderLogout}
                />
              )}
            </>
          )}
        </main>

        {/* Bottom 5-Tab Navigation Bar matching MT5 Android Screenshot (hidden on full-screen subviews) */}
        {!showBrokersView &&
          !showAddSymbolView &&
          !showPropertiesSymbol && (
          <nav
            aria-label="Primary terminal navigation"
            className="h-[62px] bg-white border-t border-slate-100 grid grid-cols-5 items-center shrink-0 px-1"
          >
          {/* Quotes */}
          <button
            type="button"
            onClick={() => selectMobileTab('quotes')}
            className="h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <ArrowUpDown
              className={`w-[20px] h-[20px] stroke-[2.3] ${
                !showAccountsView && activeTab === 'quotes' ? 'text-[#1976d2]' : 'text-[#544c49]'
              }`}
            />
            <span
              className={`text-[12px] leading-tight whitespace-nowrap ${
                !showAccountsView && activeTab === 'quotes'
                  ? 'text-[#1976d2] font-semibold'
                  : 'text-[#111827] font-medium'
              }`}
            >
              Quotes
            </span>
          </button>

          {/* Charts (2 pure hollow candlesticks without frame) */}
          <button
            type="button"
            onClick={() => selectMobileTab('charts')}
            className="h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <span
              className={`w-[22px] h-[20px] flex items-center justify-center gap-[3px] ${
                !showAccountsView && activeTab === 'charts' ? 'text-[#1976d2]' : 'text-[#544c49]'
              }`}
              aria-hidden="true"
            >
              <span className="flex flex-col items-center mt-[2px]">
                <span className="w-[2px] h-[3.5px] bg-current rounded-t-full" />
                <span className="w-[6px] h-[10.5px] border-[2px] border-current rounded-[1px]" />
                <span className="w-[2px] h-[3.5px] bg-current rounded-b-full" />
              </span>
              <span className="flex flex-col items-center mb-[2px]">
                <span className="w-[2px] h-[3.5px] bg-current rounded-t-full" />
                <span className="w-[6px] h-[10.5px] border-[2px] border-current rounded-[1px]" />
                <span className="w-[2px] h-[3.5px] bg-current rounded-b-full" />
              </span>
            </span>
            <span
              className={`text-[12px] leading-tight whitespace-nowrap ${
                !showAccountsView && activeTab === 'charts'
                  ? 'text-[#1976d2] font-semibold'
                  : 'text-[#111827] font-medium'
              }`}
            >
              Charts
            </span>
          </button>

          {/* Trade (4-dot ascending zig-zag line + equity pill) */}
          <button
            type="button"
            onClick={() => selectMobileTab('trade')}
            className="h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <span
              className={`relative w-[22px] h-[19px] block ${
                !showAccountsView && activeTab === 'trade' ? 'text-[#1976d2]' : 'text-[#544c49]'
              }`}
              aria-hidden="true"
            >
              {/* Line segments */}
              <span
                className="absolute left-[3px] top-[13.5px] w-[8.2px] h-[2.2px] bg-current origin-left -rotate-[47.5deg] -translate-y-1/2"
              />
              <span
                className="absolute left-[8.5px] top-[7.5px] w-[6.2px] h-[2.2px] bg-current origin-left rotate-[35deg] -translate-y-1/2"
              />
              <span
                className="absolute left-[13.5px] top-[11px] w-[8.5px] h-[2.2px] bg-current origin-left -rotate-[50deg] -translate-y-1/2"
              />
              {/* 4 solid circular nodes */}
              <span className="absolute left-[3px] top-[13.5px] w-[5px] h-[5px] rounded-full bg-current -translate-x-1/2 -translate-y-1/2" />
              <span className="absolute left-[8.5px] top-[7.5px] w-[5px] h-[5px] rounded-full bg-current -translate-x-1/2 -translate-y-1/2" />
              <span className="absolute left-[13.5px] top-[11px] w-[5px] h-[5px] rounded-full bg-current -translate-x-1/2 -translate-y-1/2" />
              <span className="absolute left-[19px] top-[4.5px] w-[5px] h-[5px] rounded-full bg-current -translate-x-1/2 -translate-y-1/2" />
            </span>
            <span
              className={`px-2.5 py-[1px] rounded-full text-[11.5px] font-medium tabular-nums leading-tight whitespace-nowrap ${
                persisted.positions.length > 0
                  ? accountMetrics.floatingProfit >= 0
                    ? 'bg-[#e8f1fc] text-[#1976d2] font-semibold'
                    : 'bg-[#fdeaea] text-[#d9483b] font-semibold'
                  : !showAccountsView && activeTab === 'trade'
                  ? 'bg-blue-50 text-[#1976d2] font-semibold'
                  : 'bg-[#ededed] text-[#5c5c5c]'
              }`}
            >
              {persisted.positions.length > 0
                ? accountMetrics.floatingProfit.toFixed(2)
                : accountMetrics.equity.toFixed(2)}
            </span>
          </button>

          {/* History */}
          <button
            type="button"
            onClick={() => selectMobileTab('history')}
            className="h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <History
              className={`w-[21px] h-[21px] stroke-[2.2] ${
                !showAccountsView && activeTab === 'history' ? 'text-[#1976d2]' : 'text-[#544c49]'
              }`}
            />
            <span
              className={`text-[12px] leading-tight whitespace-nowrap ${
                !showAccountsView && activeTab === 'history'
                  ? 'text-[#1976d2] font-semibold'
                  : 'text-[#111827] font-medium'
              }`}
            >
              History
            </span>
          </button>

          {/* Messages (overlapping dual chat bubbles) */}
          <button
            type="button"
            onClick={() => selectMobileTab('messages')}
            className="h-full flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <MessagesSquare
              className={`w-[22px] h-[22px] stroke-[2.1] ${
                !showAccountsView && activeTab === 'messages' ? 'text-[#1976d2]' : 'text-[#544c49]'
              }`}
            />
            <span
              className={`text-[12px] leading-tight whitespace-nowrap ${
                !showAccountsView && activeTab === 'messages'
                  ? 'text-[#1976d2] font-semibold'
                  : 'text-[#111827] font-medium'
              }`}
            >
              Messages
            </span>
          </button>
          </nav>
        )}
      </div>

      {/* Desktop Multi-Column Workstation (>= 1024px) */}
      <div className="hidden lg:flex h-full w-full overflow-hidden bg-slate-100">
        {/* Left Navigation Rail */}
        <aside className="w-16 bg-white border-r border-slate-200 flex flex-col items-center py-3 justify-between shrink-0">
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="w-11 h-11 rounded-xl flex items-center justify-center hover:bg-slate-100 text-slate-700 transition-colors"
              aria-label="Open account drawer"
              title="Account Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="w-8 h-px bg-slate-200 my-1" />
            <button
              type="button"
              onClick={() => setDesktopPane('charts')}
              className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors ${
                desktopPane === 'charts'
                  ? 'bg-blue-50 text-[#1976d2]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              title="Charts & Terminal"
            >
              <span className="w-[20px] h-[18px] flex items-center justify-center gap-[3px]" aria-hidden="true">
                <span className="flex flex-col items-center mt-[2px]">
                  <span className="w-[2px] h-[3px] bg-current rounded-t-full" />
                  <span className="w-[5.5px] h-[9.5px] border-[1.8px] border-current rounded-[1px]" />
                  <span className="w-[2px] h-[3px] bg-current rounded-b-full" />
                </span>
                <span className="flex flex-col items-center mb-[2px]">
                  <span className="w-[2px] h-[3px] bg-current rounded-t-full" />
                  <span className="w-[5.5px] h-[9.5px] border-[1.8px] border-current rounded-[1px]" />
                  <span className="w-[2px] h-[3px] bg-current rounded-b-full" />
                </span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => setDesktopPane('trade')}
              className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors ${
                desktopPane === 'trade'
                  ? 'bg-blue-50 text-[#1976d2]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              title="Trade"
            >
              <span className="relative w-[20px] h-[18px] block" aria-hidden="true">
                <span className="absolute left-[3px] top-[13px] w-[7.5px] h-[2px] bg-current origin-left -rotate-[47.5deg] -translate-y-1/2" />
                <span className="absolute left-[8px] top-[7.5px] w-[5.5px] h-[2px] bg-current origin-left rotate-[35deg] -translate-y-1/2" />
                <span className="absolute left-[12.5px] top-[10.5px] w-[7.8px] h-[2px] bg-current origin-left -rotate-[50deg] -translate-y-1/2" />
                <span className="absolute left-[3px] top-[13px] w-[4.5px] h-[4.5px] rounded-full bg-current -translate-x-1/2 -translate-y-1/2" />
                <span className="absolute left-[8px] top-[7.5px] w-[4.5px] h-[4.5px] rounded-full bg-current -translate-x-1/2 -translate-y-1/2" />
                <span className="absolute left-[12.5px] top-[10.5px] w-[4.5px] h-[4.5px] rounded-full bg-current -translate-x-1/2 -translate-y-1/2" />
                <span className="absolute left-[17.5px] top-[4.5px] w-[4.5px] h-[4.5px] rounded-full bg-current -translate-x-1/2 -translate-y-1/2" />
              </span>
            </button>
            <button
              type="button"
              onClick={() => setDesktopPane('history')}
              className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors ${
                desktopPane === 'history'
                  ? 'bg-blue-50 text-[#1976d2]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              title="History"
            >
              <History className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setDesktopPane('messages')}
              className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors ${
                desktopPane === 'messages'
                  ? 'bg-blue-50 text-[#1976d2]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
              title="Messages & Channels"
            >
              <MessagesSquare className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setNewOrderSymbol(activeQuote.symbol)}
              className="w-11 h-11 rounded-xl bg-[#1976d2] text-white flex items-center justify-center hover:bg-blue-700 transition-colors shadow-xs"
              title="New Order"
              aria-label="New Order"
            >
              <FilePlus2 className="w-5 h-5" />
            </button>
            <div className="font-condensed text-[11px] font-semibold text-slate-600 tabular-nums text-center px-1">
              ${accountMetrics.equity.toFixed(0)}
            </div>
          </div>
        </aside>

        {/* Left Quotes Watchlist Column */}
        <section className="w-[365px] xl:w-[390px] bg-white border-r border-slate-200 flex flex-col min-h-0 shrink-0">
          <QuotesView
            quotes={watchlistQuotes}
            availableToAdd={availableToAddQuotes}
            activeSymbol={activeQuote.symbol}
            onSelectSymbolForChart={(sym) => {
              setActiveSymbol(sym);
              setDesktopPane('charts');
            }}
            onOpenNewOrder={(sym) => setNewOrderSymbol(sym)}
            onOpenDrawer={() => setDrawerOpen(true)}
            onOpenAddSymbol={() => setDesktopPane('add-symbol')}
            onInspectSymbol={setInspectedSymbol}
            onAddSymbol={addSymbolToWatchlist}
            onRemoveSymbol={removeSymbolFromWatchlist}
            onMoveSymbol={moveSymbolInWatchlist}
            isDesktopPanel
          />
        </section>

        {/* Main Right Workspace Column */}
        <section className="flex-1 flex flex-col min-w-0 min-h-0 bg-white">
          {desktopPane === 'charts' ? (
            <>
              <div className="flex-[1.55] min-h-0 border-b border-slate-200">
                <ChartView
                  quote={activeQuote}
                  allQuotes={watchlistQuotes}
                  candles={activeCandles}
                  timeframe={timeframe}
                  countdownSec={countdownSec}
                  positions={persisted.positions}
                  pendingOrders={persisted.pendingOrders}
                  onChangeSymbol={setActiveSymbol}
                  onChangeTimeframe={setTimeframe}
                  onQuickTrade={handleQuickTrade}
                  onOpenNewOrder={(sym) => setNewOrderSymbol(sym)}
                  onOpenDrawer={() => setDrawerOpen(true)}
                  onPlacePendingOrder={placePendingOrder}
                  isDesktopPanel
                />
              </div>

              {/* Bottom Docked Panel: Trade | History | Messages */}
              <div className="flex-1 min-h-[340px] flex flex-col bg-white overflow-hidden">
                <div className="flex items-center justify-between px-3 border-b border-slate-200 bg-slate-50/70 shrink-0">
                  <div className="flex items-center gap-1">
                    {(['trade', 'history', 'messages'] as const).map((tab) => {
                      const active = desktopBottomTab === tab;
                      return (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setDesktopBottomTab(tab)}
                          className={`px-4 py-2.5 text-[13px] font-semibold capitalize relative transition-colors whitespace-nowrap ${
                            active ? 'text-[#1976d2]' : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {tab}
                          {tab === 'trade' && persisted.positions.length > 0 && (
                            <span className="ml-1.5 text-[11px] tabular-nums text-slate-500">
                              ({persisted.positions.length})
                            </span>
                          )}
                          {active && (
                            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#1976d2]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="font-condensed text-[13px] text-slate-600 tabular-nums flex items-center gap-4 pr-2">
                    <span>
                      Balance: <strong className="text-slate-900">{accountMetrics.balance.toFixed(2)}</strong>
                    </span>
                    <span>
                      Equity: <strong className="text-slate-900">{accountMetrics.equity.toFixed(2)}</strong>
                    </span>
                    <span>
                      Free margin: <strong className="text-slate-900">{accountMetrics.freeMargin.toFixed(2)}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex-1 min-h-0 overflow-hidden">
                  {desktopBottomTab === 'trade' && (
                    <TradeView
                      quotesMap={quotesMap}
                      balance={accountMetrics.balance}
                      equity={accountMetrics.equity}
                      usedMargin={accountMetrics.usedMargin}
                      freeMargin={accountMetrics.freeMargin}
                      marginLevel={accountMetrics.marginLevel}
                      floatingProfit={accountMetrics.floatingProfit}
                      positions={persisted.positions}
                      pendingOrders={persisted.pendingOrders}
                      onOpenNewOrder={(sym) => setNewOrderSymbol(sym || activeQuote.symbol)}
                      onSelectPosition={(pos) => setSelectedPosition(pos)}
                      onBulkClose={bulkClosePositions}
                      onCancelPendingOrder={cancelPendingOrder}
                      onOpenDrawer={() => setDrawerOpen(true)}
                      isDesktopPanel
                    />
                  )}
                  {desktopBottomTab === 'history' && (
                    <HistoryView
                      quotesMap={quotesMap}
                      balance={accountMetrics.balance}
                      closedPositions={persisted.closedPositions}
                      balanceEntries={persisted.balanceEntries}
                      deals={persisted.deals}
                      ordersHistory={persisted.ordersHistory}
                      onOpenDrawer={() => setDrawerOpen(true)}
                      isDesktopPanel
                    />
                  )}
                  {desktopBottomTab === 'messages' && (
                    <MessagesView
                      accountName={persisted.accountName}
                      channels={persisted.channels}
                      onSendMessage={sendChannelMessage}
                      onCreateChannel={createChannel}
                      onUpdateAccountName={updateAccountName}
                      onOpenDrawer={() => setDrawerOpen(true)}
                      isDesktopPanel
                    />
                  )}
                </div>
              </div>
            </>
          ) : desktopPane === 'history' ? (
            <HistoryView
              quotesMap={quotesMap}
              balance={accountMetrics.balance}
              closedPositions={persisted.closedPositions}
              balanceEntries={persisted.balanceEntries}
              deals={persisted.deals}
              ordersHistory={persisted.ordersHistory}
              onOpenDrawer={() => setDrawerOpen(true)}
              isDesktopPanel
            />
          ) : desktopPane === 'trade' ? (
            <TradeView
              quotesMap={quotesMap}
              balance={accountMetrics.balance}
              equity={accountMetrics.equity}
              usedMargin={accountMetrics.usedMargin}
              freeMargin={accountMetrics.freeMargin}
              marginLevel={accountMetrics.marginLevel}
              floatingProfit={accountMetrics.floatingProfit}
              positions={persisted.positions}
              pendingOrders={persisted.pendingOrders}
              onOpenNewOrder={(sym) => setNewOrderSymbol(sym || activeQuote.symbol)}
              onSelectPosition={(pos) => setSelectedPosition(pos)}
              onBulkClose={bulkClosePositions}
              onCancelPendingOrder={cancelPendingOrder}
              onOpenDrawer={() => setDrawerOpen(true)}
              isDesktopPanel
            />
          ) : desktopPane === 'add-symbol' ? (
            <AddSymbolView
              allSymbols={ALL_SYMBOLS_POOL}
              watchlistSymbols={persisted.watchlistOrder}
              onBack={() => setDesktopPane('charts')}
              onAddSymbol={addSymbolToWatchlist}
              onRemoveSymbol={removeSymbolFromWatchlist}
              isDesktopPanel
            />
          ) : desktopPane === 'brokers' ? (
            <BrokersView
              onBack={() => setDesktopPane('accounts')}
              onAddAccount={handleAddAccountFromBrokers}
            />
          ) : desktopPane === 'accounts' ? (
            <AccountsView
              accounts={accounts}
              activeAccountNumber={persisted.accountNumber}
              balance={accountMetrics.balance}
              equity={accountMetrics.equity}
              onOpenDrawer={() => setDrawerOpen(true)}
              onOpenBrokers={() => setDesktopPane('brokers')}
              onSwitchAccount={(acc) =>
                switchAccountNumber(acc.accountNumber, acc.server, acc.accountType, acc.clientName)
              }
              onDeleteAccount={handleDeleteAccount}
              onDeposit={depositFunds}
              onResetAccount={resetDemoAccount}
              isDesktopPanel
            />
          ) : (
            <MessagesView
              accountName={currentTrader?.fullName || persisted.accountName}
              accountNumber={currentTrader?.accountNumber || persisted.accountNumber}
              brokerName={currentTrader?.brokerName || 'JustMarkets'}
              brokerServer={currentTrader?.brokerServer || 'JustMarkets-Demo2'}
              accountMode={currentTrader?.accountMode || 'Demo'}
              balance={accountMetrics.balance}
              equity={accountMetrics.equity}
              leverage={currentTrader?.leverage || '1:500'}
              channels={persisted.channels}
              onSendMessage={sendChannelMessage}
              onCreateChannel={createChannel}
              onUpdateAccountName={(name) => {
                updateAccountName(name);
                if (currentTrader) {
                  setCurrentTrader({ ...currentTrader, fullName: name });
                }
              }}
              onOpenDrawer={() => setDrawerOpen(true)}
              onLogout={() => setShowLoginModal(true)}
              isDesktopPanel
            />
          )}
        </section>
      </div>

      {/* Navigation Drawer */}
      <NavDrawer
        open={drawerOpen}
        accountName={persisted.accountName || currentTrader?.fullName || ''}
        accountNumber={persisted.accountNumber}
        accountMode={persisted.accountMode || activeAccount?.accountType || currentTrader?.accountMode || 'Demo'}
        brokerServer={persisted.brokerServer || activeAccount?.server || currentTrader?.brokerServer}
        activeTab={activeTab}
        onClose={() => setDrawerOpen(false)}
        onSelectTab={(tab) => {
          setShowAccountsView(false);
          setShowBrokersView(false);
          setShowAddSymbolView(false);
          setShowPropertiesSymbol(null);
          setActiveTab(tab);
          if (tab === 'charts' || tab === 'trade' || tab === 'history' || tab === 'messages') {
            setDesktopPane(tab);
          }
          if (tab === 'trade' || tab === 'history' || tab === 'messages') {
            setDesktopBottomTab(tab);
          }
        }}
        onManageAccounts={() => {
          setShowBrokersView(false);
          setShowAddSymbolView(false);
          setShowPropertiesSymbol(null);
          setShowAccountsView(true);
          setDesktopPane('accounts');
        }}
      />

      {/* New Order Modal */}
      {newOrderSymbol && (
        <NewOrderModal
          initialSymbol={newOrderSymbol}
          quotesMap={quotesMap}
          allQuotes={watchlistQuotes}
          freeMargin={accountMetrics.freeMargin}
          onClose={() => setNewOrderSymbol(null)}
          onExecuteMarket={placeMarketOrder}
          onExecutePending={placePendingOrder}
        />
      )}

      {/* Position Management Modal */}
      {selectedPosition && quotesMap[selectedPosition.symbol] && (
        <PositionActionModal
          position={selectedPosition}
          quote={quotesMap[selectedPosition.symbol]}
          onClose={() => setSelectedPosition(null)}
          onClosePosition={closePosition}
          onModifyPosition={modifyPosition}
          onViewChart={(sym) => {
            setActiveSymbol(sym);
            setActiveTab('charts');
          }}
        />
      )}

      {/* Order Execution Feedback Toast (MT5 bottom banner above nav bar) */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.16 }}
            className="fixed bottom-[76px] lg:bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
          >
            <div
              className={`bg-white border border-slate-100 rounded-[4px] shadow-[0_4px_20px_rgba(0,0,0,0.16)] border-l-[3.5px] min-w-[260px] max-w-[330px] px-4 py-3 ${
                toast.tone === 'error' ? 'border-l-[#dc2626]' : 'border-l-[#1976d2]'
              }`}
            >
              {toast.orderMeta ? (
                <div className="flex items-center justify-between gap-5 font-condensed text-[16px] leading-none tabular-nums whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#111827]">
                      {toast.orderMeta.symbol}
                    </span>
                    <span
                      className={`font-medium ${
                        toast.orderMeta.actionColor === 'buy'
                          ? 'text-[#1976d2]'
                          : 'text-[#e04f47]'
                      }`}
                    >
                      {toast.orderMeta.actionLabel}
                    </span>
                    <span className="font-bold text-[#111827]">
                      {toast.orderMeta.volume}
                    </span>
                  </div>
                  <span className="font-bold text-[#1976d2]">
                    {toast.orderMeta.status || 'done'}
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4 font-condensed text-[15px] font-medium leading-tight text-[#111827] whitespace-nowrap">
                  <span>{toast.title}</span>
                  {toast.tone !== 'error' && (
                    <span className="font-bold text-[#1976d2]">done</span>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trader Credentials Login Modal — mandatory until signed in */}
      <TraderLoginModal
        isOpen={!sessionChecked || !currentTrader || showLoginModal}
        mandatory={!currentTrader}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={handleTraderLoginSuccess}
      />
    </div>
  );
}
