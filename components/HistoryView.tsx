'use client';

import React, { useCallback, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CalendarDays,
  CalendarClock,
  CalendarRange,
  Check,
  Menu,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  BalanceEntry,
  ClosedPosition,
  DealRecord,
  HistorySubTab,
  SymbolQuote,
} from '@/types/trading';

interface HistoryViewProps {
  quotesMap: Record<string, SymbolQuote>;
  balance: number;
  closedPositions: ClosedPosition[];
  balanceEntries: BalanceEntry[];
  deals: DealRecord[];
  ordersHistory: {
    id: string;
    ticket: number;
    symbol: string;
    type: string;
    volume: number;
    price: number;
    sl: number | null;
    tp: number | null;
    time: string;
    state: 'filled' | 'canceled' | 'placed';
  }[];
  onOpenDrawer: () => void;
  isDesktopPanel?: boolean;
}

type PeriodFilter = 'all' | 'today' | 'week' | 'month' | '3months' | 'custom';

function formatMT5GroupedNumber(value: number): string {
  const sign = value < 0 ? '-' : '';
  const [intPart, decPart] = Math.abs(value).toFixed(2).split('.');
  const spacedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${sign}${spacedInt}.${decPart}`;
}

function parseMT5Time(value: string): Date | null {
  const m = /^(\d{4})\.(\d{2})\.(\d{2}) (\d{2}):(\d{2}):(\d{2})$/.exec(value);
  if (!m) return null;
  return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]);
}

function formatShortDate(d: Date): string {
  return `${d.getMonth() + 1}/${d.getDate()}/${String(d.getFullYear()).slice(-2)}`;
}

function toISODate(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function HistoryView({
  quotesMap,
  balance,
  closedPositions,
  balanceEntries,
  deals,
  ordersHistory,
  onOpenDrawer,
  isDesktopPanel = false,
}: HistoryViewProps) {
  const [subTab, setSubTab] = useState<HistorySubTab>('positions');
  const [symbolFilter, setSymbolFilter] = useState<string>('ALL');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');
  const [customRange, setCustomRange] = useState<{ from: string; to: string }>({
    from: '',
    to: '',
  });
  const [sortAsc, setSortAsc] = useState<boolean>(false);
  const [showSymbolModal, setShowSymbolModal] = useState<boolean>(false);
  const [showPeriodMenu, setShowPeriodMenu] = useState<boolean>(false);
  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);
  const [showStatsModal, setShowStatsModal] = useState<boolean>(false);

  const uniqueSymbols = useMemo(() => {
    const s = new Set<string>();
    closedPositions.forEach((p) => s.add(p.symbol));
    ordersHistory.forEach((o) => s.add(o.symbol));
    deals.forEach((d) => {
      if (d.symbol !== 'Balance') s.add(d.symbol);
    });
    return Array.from(s).sort();
  }, [closedPositions, ordersHistory, deals]);

  // Resolved date range for the selected period (null = all history)
  const periodRange = useMemo(() => {
    if (periodFilter === 'all') return null;
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();
    if (periodFilter === 'today') {
      return { start: new Date(y, m, d, 0, 0, 0), end: now };
    }
    if (periodFilter === 'week') {
      return { start: new Date(y, m, d - 7, 0, 0, 0), end: now };
    }
    if (periodFilter === 'month') {
      return { start: new Date(y, m - 1, d, 0, 0, 0), end: now };
    }
    if (periodFilter === '3months') {
      return { start: new Date(y, m - 3, d, 0, 0, 0), end: now };
    }
    const [fy, fm, fd] = customRange.from.split('-').map(Number);
    const [ty, tm, td] = customRange.to.split('-').map(Number);
    if (!fy || !ty) return null;
    return {
      start: new Date(fy, fm - 1, fd, 0, 0, 0),
      end: new Date(ty, tm - 1, td, 23, 59, 59),
    };
  }, [periodFilter, customRange]);

  const inPeriod = useCallback(
    (timeStr: string) => {
      if (!periodRange) return true;
      const t = parseMT5Time(timeStr);
      if (!t) return true;
      return t >= periodRange.start && t <= periodRange.end;
    },
    [periodRange]
  );

  const filteredClosed = useMemo(() => {
    const list = closedPositions.filter(
      (p) =>
        (symbolFilter === 'ALL' || p.symbol === symbolFilter) && inPeriod(p.closeTime)
    );
    return sortAsc ? [...list].reverse() : list;
  }, [closedPositions, symbolFilter, sortAsc, inPeriod]);

  const filteredOrders = useMemo(() => {
    const list = ordersHistory.filter(
      (o) =>
        (symbolFilter === 'ALL' || o.symbol === symbolFilter) && inPeriod(o.time)
    );
    return sortAsc ? [...list].reverse() : list;
  }, [ordersHistory, symbolFilter, sortAsc, inPeriod]);

  const filteredDeals = useMemo(() => {
    const list = deals.filter(
      (d) =>
        (symbolFilter === 'ALL' ||
          d.symbol === symbolFilter ||
          d.symbol === 'Balance') &&
        inPeriod(d.time)
    );
    return sortAsc ? [...list].reverse() : list;
  }, [deals, symbolFilter, sortAsc, inPeriod]);

  const filteredBalanceEntries = useMemo(
    () => balanceEntries.filter((b) => inPeriod(b.time)),
    [balanceEntries, inPeriod]
  );

  const periodItems = useMemo(() => {
    const now = new Date();
    const day = (n: number) =>
      formatShortDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n));
    const month = (n: number) =>
      formatShortDate(new Date(now.getFullYear(), now.getMonth() - n, now.getDate()));
    return [
      { key: 'today' as const, label: 'Today', range: formatShortDate(now), icon: 'today' },
      {
        key: 'week' as const,
        label: 'Last week',
        range: `${day(7)} - ${formatShortDate(now)}`,
        icon: 'week',
      },
      {
        key: 'month' as const,
        label: 'Last month',
        range: `${month(1)} - ${formatShortDate(now)}`,
        icon: 'month',
      },
      {
        key: '3months' as const,
        label: 'Last 3 months',
        range: `${month(3)} - ${formatShortDate(now)}`,
        icon: '3months',
      },
      { key: 'custom' as const, label: 'Custom period', range: null, icon: 'custom' },
    ];
  }, []);

  const summary = useMemo(() => {
    const totalProfit = filteredClosed.reduce((acc, p) => acc + p.profit, 0);
    const totalSwap = filteredClosed.reduce((acc, p) => acc + p.swap, 0);
    const totalCommission = filteredClosed.reduce((acc, p) => acc + p.commission, 0);
    const totalDeposit = filteredBalanceEntries
      .filter((b) => b.type === 'Deposit')
      .reduce((acc, b) => acc + b.amount, 0);
    const totalWithdrawal = filteredBalanceEntries
      .filter((b) => b.type === 'Withdrawal')
      .reduce((acc, b) => acc + b.amount, 0);
    return {
      profit: totalProfit,
      deposit: totalDeposit,
      withdrawal: -totalWithdrawal,
      swap: totalSwap,
      commission: totalCommission,
      balance,
    };
  }, [filteredClosed, filteredBalanceEntries, balance]);

  const ordersStats = useMemo(() => {
    const filled = filteredOrders.filter((o) => o.state === 'filled').length;
    const canceled = filteredOrders.filter((o) => o.state === 'canceled').length;
    return { filled, canceled, total: filteredOrders.length };
  }, [filteredOrders]);

  const stats = useMemo(() => {
    const total = filteredClosed.length;
    const wins = filteredClosed.filter((p) => p.profit > 0).length;
    const losses = filteredClosed.filter((p) => p.profit < 0).length;
    const winRate = total > 0 ? (wins / total) * 100 : 0;
    const grossProfit = filteredClosed
      .filter((p) => p.profit > 0)
      .reduce((a, b) => a + b.profit, 0);
    const grossLoss = Math.abs(
      filteredClosed.filter((p) => p.profit < 0).reduce((a, b) => a + b.profit, 0)
    );
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? 99.9 : 0;
    return { total, wins, losses, winRate, grossProfit, grossLoss, profitFactor };
  }, [filteredClosed]);

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Top Bar */}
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
          <div className={isDesktopPanel ? 'pl-1.5' : ''}>
            <div className="text-[13.5px] font-normal text-[#111827] leading-[1.15]">
              History
            </div>
            <div className="font-condensed text-[19px] font-normal text-[#757575] leading-[1.15] tracking-[-0.01em] mt-0.5">
              {symbolFilter === 'ALL' ? 'All symbols' : symbolFilter}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 pr-0.5">
          <button
            type="button"
            onClick={() => setShowSymbolModal(true)}
            className={`min-w-[42px] min-h-[42px] flex items-center justify-center rounded-full transition-colors relative ${
              symbolFilter !== 'ALL'
                ? 'text-[#1976d2] bg-blue-50'
                : 'hover:bg-slate-100 text-[#424242]'
            }`}
            aria-label="Filter by symbol"
          >
            <RefreshCw className="w-[22px] h-[22px] stroke-[1.9]" />
            <span className="absolute text-[10.5px] font-bold leading-none select-none">
              $
            </span>
          </button>
          <button
            type="button"
            onClick={() => setSortAsc((v) => !v)}
            className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-full hover:bg-slate-100 text-[#424242]"
            aria-label="Toggle sort order"
          >
            <ArrowUpDown className="w-[22px] h-[22px] stroke-[1.9]" />
          </button>
          <button
            type="button"
            onClick={() => setShowPeriodMenu((v) => !v)}
            className={`min-w-[42px] min-h-[42px] flex items-center justify-center rounded-full transition-colors ${
              periodFilter !== 'all'
                ? 'text-[#1976d2] bg-blue-50'
                : 'hover:bg-slate-100 text-[#424242]'
            }`}
            aria-label="Select date period"
          >
            {/* MT5 date icon: exact vector from the broker asset (evenodd) */}
            <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
              <path
                fill="currentColor"
                fillRule="evenodd"
                clipRule="evenodd"
                d="M21,23L2,23a2,2 0,0 1,-2,-2v-15.98a2.02,2.02 0,0 1,2,-2.02h2v0.53a1.5,1.5 0,0 0,1.5,1.49h3a1.5,1.5 0,0 0,1.5,-1.49L10,3h3v0.53a1.5,1.5 0,0 0,1.5,1.49h3a1.5,1.5 0,0 0,1.5,-1.49L19,3h2a2.02,2.02 0,0 1,2,2.02L23,21A2,2 0,0 1,21,23ZM21,9.02a2,2 0,0 0,-2,-2L4,7.02a2,2 0,0 0,-2,2L2,19a2,2 0,0 0,2,2h15a2,2 0,0 0,2,-2v-9.98ZM5.5,13a1.5,1.5 0,1 1,1.5,-1.5A1.5,1.5 0,0 1,5.5,13ZM16,4a2,2 0,1 1,2,-2A2,2 0,0 1,16,4ZM7,4a2,2 0,1 1,2,-2A2,2 0,0 1,7,4ZM17.5,13a1.5,1.5 0,1 1,1.5,-1.5A1.5,1.5 0,0 1,17.5,13ZM13.5,18a1.5,1.5 0,1 1,1.5,-1.5A1.5,1.5 0,0 1,13.5,18ZM13.5,13a1.5,1.5 0,1 1,1.5,-1.5A1.5,1.5 0,0 1,13.5,13ZM9.5,18a1.5,1.5 0,1 1,1.5,-1.5A1.5,1.5 0,0 1,9.5,18ZM9.5,13a1.5,1.5 0,1 1,1.5,-1.5A1.5,1.5 0,0 1,9.5,13ZM5.5,18a1.5,1.5 0,1 1,1.5,-1.5A1.5,1.5 0,0 1,5.5,18ZM17.5,15a1.5,1.5 0,1 1,-1.5,1.5A1.5,1.5 0,0 1,17.5,15Z"
              />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setShowStatsModal(true)}
            className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-full hover:bg-slate-100 text-[#424242]"
            aria-label="Performance statistics"
          >
            {/* MT5 performance icon: exact vector from the broker asset (960 grid -> 24) */}
            <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
              <path
                fill="currentColor"
                d="M8,13.65L8,6L11,6L11,13.65L9.5,12.25L8,13.65ZM13,15.15L13,2L16,2L16,12.15L13,15.15ZM3,18.6L3,10L6,10L6,15.6L3,18.6ZM3,21.05L9.45,14.6L13,17.65L18.6,12.05L17,12.05L17,10.05L22,10.05L22,15.05L20,15.05L20,13.45L13.1,20.35L9.55,17.3L5.8,21.05L3,21.05Z"
              />
            </svg>
          </button>
        </div>
      </header>

      {/* Sub-Tabs: POSITIONS | ORDERS | DEALS */}
      <div className="grid grid-cols-3 border-b border-[#e0e0e0] bg-white shrink-0">
        {(['positions', 'orders', 'deals'] as HistorySubTab[]).map((tab) => {
          const active = subTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setSubTab(tab)}
              className={`py-2.5 font-condensed text-[14.5px] font-medium tracking-[0.02em] uppercase relative transition-colors ${
                active ? 'text-[#111827]' : 'text-[#757575] hover:text-[#424242]'
              }`}
            >
              {tab}
              {active && (
                <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#1976d2]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Summary Ledger (matches Screenshot) */}
      {subTab === 'orders' ? (
        <div className="px-3.5 py-2 space-y-[4px] border-b border-[#e0e0e0] tabular-nums shrink-0 bg-white">
          <div className="flex items-baseline">
            <span className="text-[13.5px] font-normal text-[#000000]">Filled:</span>
            <span className="dotted-leader" />
            <span className="font-condensed text-[13.5px] font-bold text-[#000000]">
              {ordersStats.filled}
            </span>
          </div>
          <div className="flex items-baseline">
            <span className="text-[13.5px] font-normal text-[#000000]">Canceled:</span>
            <span className="dotted-leader" />
            <span className="font-condensed text-[13.5px] font-bold text-[#000000]">
              {ordersStats.canceled}
            </span>
          </div>
          <div className="flex items-baseline">
            <span className="text-[13.5px] font-normal text-[#000000]">Total:</span>
            <span className="dotted-leader" />
            <span className="font-condensed text-[13.5px] font-bold text-[#000000]">
              {ordersStats.total}
            </span>
          </div>
        </div>
      ) : (
        <div className="px-3.5 py-2 space-y-[4px] border-b border-[#e0e0e0] tabular-nums shrink-0 bg-white">
          <div className="flex items-baseline">
            <span className="text-[13.5px] font-normal text-[#000000]">Profit:</span>
            <span className="dotted-leader" />
            <span
              className={`font-condensed text-[13.5px] font-bold ${
                summary.profit >= 0 ? 'text-[#1976d2]' : 'text-[#d32f2f]'
              }`}
            >
              {formatMT5GroupedNumber(summary.profit)}
            </span>
          </div>
          <div className="flex items-baseline">
            <span className="text-[13.5px] font-normal text-[#000000]">Deposit:</span>
            <span className="dotted-leader" />
            <span className="font-condensed text-[13.5px] font-bold text-[#000000]">
              {formatMT5GroupedNumber(summary.deposit)}
            </span>
          </div>
          <div className="flex items-baseline">
            <span className="text-[13.5px] font-normal text-[#000000]">Withdrawal:</span>
            <span className="dotted-leader" />
            <span className="font-condensed text-[13.5px] font-bold text-[#000000]">
              {formatMT5GroupedNumber(summary.withdrawal)}
            </span>
          </div>
          <div className="flex items-baseline">
            <span className="text-[13.5px] font-normal text-[#000000]">Swap:</span>
            <span className="dotted-leader" />
            <span className="font-condensed text-[13.5px] font-bold text-[#000000]">
              {formatMT5GroupedNumber(summary.swap)}
            </span>
          </div>
          <div className="flex items-baseline">
            <span className="text-[13.5px] font-normal text-[#000000]">Commission:</span>
            <span className="dotted-leader" />
            <span className="font-condensed text-[13.5px] font-bold text-[#000000]">
              {formatMT5GroupedNumber(summary.commission)}
            </span>
          </div>
          <div className="flex items-baseline">
            <span className="text-[13.5px] font-normal text-[#000000]">Balance:</span>
            <span className="dotted-leader" />
            <span className="font-condensed text-[13.5px] font-bold text-[#000000]">
              {formatMT5GroupedNumber(summary.balance)}
            </span>
          </div>
        </div>
      )}

      {/* Scrollable History Rows */}
      <div className="flex-1 overflow-y-auto bg-white">
        {subTab === 'positions' && (
          <div className="divide-y divide-[#e0e0e0] border-b border-[#e0e0e0]">
            {filteredClosed.length === 0 ? (
              <div className="py-12 text-center font-condensed text-[15px] text-[#757575]">
                No closed positions yet
              </div>
            ) : (
              filteredClosed.map((pos) => {
              const digits = quotesMap[pos.symbol]?.digits ?? 5;
              return (
                <div key={pos.id} className="px-3.5 py-1.5 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 font-condensed text-[14px] leading-tight">
                      <span className="font-bold text-[#000000]">{pos.symbol},</span>
                      <span
                        className={`font-medium ${
                          pos.side === 'buy' ? 'text-[#1976d2]' : 'text-[#d32f2f]'
                        }`}
                      >
                        {pos.side} {pos.volume.toFixed(2)}
                      </span>
                    </div>
                    <div
                      className={`font-condensed text-[12px] font-normal tabular-nums mt-0.5 leading-tight ${
                        pos.side === 'buy' ? 'text-[#1976d2]' : 'text-[#d32f2f]'
                      }`}
                    >
                      {pos.openPrice.toFixed(digits)} → {pos.closePrice.toFixed(digits)}
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="font-condensed text-[10.5px] font-normal text-[#757575] leading-tight">
                      {pos.closeTime}
                    </div>
                    <div
                      className={`font-condensed text-[12.5px] font-normal leading-tight ${
                        pos.profit >= 0 ? 'text-[#1976d2]' : 'text-[#d32f2f]'
                      }`}
                    >
                      {formatMT5GroupedNumber(pos.profit)}
                    </div>
                  </div>
                </div>
              );
              })
            )}
          </div>
        )}

        {subTab === 'orders' && (
          <div className="divide-y divide-[#e0e0e0] border-b border-[#e0e0e0]">
            {filteredOrders.length === 0 ? (
              <div className="py-12 text-center font-condensed text-[15px] text-[#757575]">
                No historical orders yet
              </div>
            ) : (
              filteredOrders.map((ord, idx) => {
                const digits = quotesMap[ord.symbol]?.digits ?? 5;
                const isBuy = ord.type.includes('buy');
                const showSymbol =
                  idx === 0 || filteredOrders[idx - 1].symbol !== ord.symbol;
                const filledVol = ord.state === 'filled' ? ord.volume : 0;
                const priceText =
                  ord.price > 0 ? `at ${ord.price.toFixed(digits)}` : 'at market';
                return (
                  <div key={ord.id} className="px-3.5 py-1.5 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 font-condensed text-[14px] leading-tight">
                        {showSymbol && (
                          <span className="font-bold text-[#000000]">{ord.symbol},</span>
                        )}
                        <span
                          className={`font-medium ${
                            isBuy ? 'text-[#1976d2]' : 'text-[#d32f2f]'
                          }`}
                        >
                          {ord.type}
                        </span>
                      </div>
                      <div
                        className={`font-condensed text-[12px] font-normal tabular-nums mt-0.5 leading-tight ${
                          isBuy ? 'text-[#1976d2]' : 'text-[#d32f2f]'
                        }`}
                      >
                        {filledVol.toFixed(2)} / {ord.volume.toFixed(2)} {priceText}
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="font-condensed text-[10.5px] font-normal text-[#757575] leading-tight">
                        {ord.time}
                      </div>
                      <div className="font-condensed text-[10.5px] font-bold uppercase text-[#757575] leading-tight">
                        {ord.state}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {subTab === 'deals' && (
          <div className="divide-y divide-[#e0e0e0] border-b border-[#e0e0e0]">
            {filteredDeals.map((deal) => {
              const digits = quotesMap[deal.symbol]?.digits ?? 5;
              const isBalance = deal.type === 'balance';
              const showProfit = isBalance || deal.direction === 'out';
              return (
                <div key={deal.id} className="px-3.5 py-1.5 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 font-condensed text-[14px] leading-tight">
                      <span className="font-bold text-[#000000]">
                        {deal.symbol}
                        {!isBalance ? ',' : ''}
                      </span>
                      {!isBalance && (
                        <span
                          className={`font-medium ${
                            deal.type === 'buy' ? 'text-[#1976d2]' : 'text-[#d32f2f]'
                          }`}
                        >
                          {deal.type}, {deal.direction}
                        </span>
                      )}
                    </div>
                    <div
                      className={`font-condensed text-[12px] font-normal tabular-nums mt-0.5 leading-tight ${
                        isBalance
                          ? 'text-[#757575]'
                          : deal.type === 'buy'
                          ? 'text-[#1976d2]'
                          : 'text-[#d32f2f]'
                      }`}
                    >
                      {isBalance
                        ? deal.profit >= 0
                          ? 'Deposit'
                          : 'Withdrawal'
                        : `${deal.volume.toFixed(2)} at ${deal.price.toFixed(digits)}`}
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="font-condensed text-[10.5px] font-normal text-[#757575] leading-tight">
                      {deal.time}
                    </div>
                    {showProfit && (
                      <div
                        className={`font-condensed text-[12.5px] font-bold leading-tight ${
                          deal.profit >= 0 ? 'text-[#1976d2]' : 'text-[#d32f2f]'
                        }`}
                      >
                        {formatMT5GroupedNumber(deal.profit)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Symbol Filter Modal */}
      {showSymbolModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center"
          onClick={() => setShowSymbolModal(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">Filter by symbol</h2>
              <button
                type="button"
                onClick={() => setShowSymbolModal(false)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
              <button
                type="button"
                onClick={() => {
                  setSymbolFilter('ALL');
                  setShowSymbolModal(false);
                }}
                className={`w-full px-5 py-3 text-left text-[14px] font-medium hover:bg-slate-50 ${
                  symbolFilter === 'ALL' ? 'text-[#1570ef] bg-blue-50/40' : 'text-slate-800'
                }`}
              >
                All symbols
              </button>
              {uniqueSymbols.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => {
                    setSymbolFilter(sym);
                    setShowSymbolModal(false);
                  }}
                  className={`w-full px-5 py-3 text-left text-[14px] font-medium hover:bg-slate-50 ${
                    symbolFilter === sym ? 'text-[#1570ef] bg-blue-50/40' : 'text-slate-800'
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Period Dropdown Menu (MT5 style) */}
      {showPeriodMenu && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowPeriodMenu(false)}
            aria-hidden
          />
          <div className="fixed top-[58px] right-2 z-50 w-[236px] bg-white rounded-lg border border-[#e0e0e0] shadow-[0_6px_24px_rgba(0,0,0,0.22)] overflow-hidden py-1">
            {periodItems.map((item) => {
              const selected = periodFilter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    if (item.key === 'custom') {
                      setShowPeriodMenu(false);
                      setCustomRange((prev) =>
                        prev.from && prev.to
                          ? prev
                          : {
                              from: toISODate(new Date(Date.now() - 7 * 86400000)),
                              to: toISODate(new Date()),
                            }
                      );
                      setShowCustomModal(true);
                      return;
                    }
                    setPeriodFilter(selected ? 'all' : item.key);
                    setShowPeriodMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 text-left hover:bg-slate-50 active:bg-slate-100 transition-colors"
                >
                  <span className="w-8 h-8 rounded bg-[#f5f5f5] flex items-center justify-center text-[#616161] shrink-0">
                    {item.icon === 'today' && (
                      <CalendarDays className="w-[17px] h-[17px] stroke-[1.9]" />
                    )}
                    {item.icon === 'week' && (
                      <CalendarRange className="w-[17px] h-[17px] stroke-[1.9]" />
                    )}
                    {item.icon === 'month' && (
                      <CalendarDays className="w-[17px] h-[17px] stroke-[1.9]" />
                    )}
                    {item.icon === '3months' && (
                      <span className="font-condensed text-[13px] font-bold">3</span>
                    )}
                    {item.icon === 'custom' && (
                      <CalendarClock className="w-[17px] h-[17px] stroke-[1.9]" />
                    )}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-condensed text-[15.5px] font-bold text-[#212121] leading-tight">
                      {item.label}
                    </span>
                    {item.range && (
                      <span className="block font-condensed text-[12.5px] text-[#757575] leading-tight mt-0.5 tabular-nums">
                        {item.range}
                      </span>
                    )}
                  </span>
                  {selected && <Check className="w-[18px] h-[18px] text-[#1976d2]" />}
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* Custom Period Modal */}
      {showCustomModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center"
          onClick={() => setShowCustomModal(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">Custom period</h2>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <label className="block">
                <span className="block text-[13px] font-medium text-slate-600 mb-1">From</span>
                <input
                  type="date"
                  value={customRange.from}
                  onChange={(e) =>
                    setCustomRange((prev) => ({ ...prev, from: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[14px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1976d2]/40"
                />
              </label>
              <label className="block">
                <span className="block text-[13px] font-medium text-slate-600 mb-1">To</span>
                <input
                  type="date"
                  value={customRange.to}
                  onChange={(e) => setCustomRange((prev) => ({ ...prev, to: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-[14px] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1976d2]/40"
                />
              </label>
            </div>
            <div className="px-5 pb-5 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowCustomModal(false);
                  setPeriodFilter('all');
                }}
                className="flex-1 py-2.5 rounded-lg border border-slate-300 text-[14px] font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (customRange.from && customRange.to) {
                    setPeriodFilter('custom');
                  }
                  setShowCustomModal(false);
                }}
                className="flex-1 py-2.5 rounded-lg bg-[#1976d2] text-[14px] font-semibold text-white hover:bg-[#1565c0] disabled:opacity-50"
                disabled={!customRange.from || !customRange.to}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Performance Stats Modal */}
      {showStatsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setShowStatsModal(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">
                Trading Report
              </h2>
              <button
                type="button"
                onClick={() => setShowStatsModal(false)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-2.5 text-[14px] tabular-nums">
              <div className="flex items-baseline">
                <span className="text-slate-600">Total Trades</span>
                <span className="dotted-leader" />
                <span className="font-semibold text-slate-900">{stats.total}</span>
              </div>
              <div className="flex items-baseline">
                <span className="text-slate-600">Winning / Losing</span>
                <span className="dotted-leader" />
                <span className="font-semibold text-slate-900">
                  {stats.wins} / {stats.losses}
                </span>
              </div>
              <div className="flex items-baseline">
                <span className="text-slate-600">Win Rate</span>
                <span className="dotted-leader" />
                <span className="font-semibold text-[#1570ef]">
                  {stats.winRate.toFixed(1)}%
                </span>
              </div>
              <div className="flex items-baseline">
                <span className="text-slate-600">Gross Profit</span>
                <span className="dotted-leader" />
                <span className="font-semibold text-[#1570ef]">
                  +{stats.grossProfit.toFixed(2)}
                </span>
              </div>
              <div className="flex items-baseline">
                <span className="text-slate-600">Gross Loss</span>
                <span className="dotted-leader" />
                <span className="font-semibold text-[#dc2626]">
                  -{stats.grossLoss.toFixed(2)}
                </span>
              </div>
              <div className="flex items-baseline">
                <span className="text-slate-600">Profit Factor</span>
                <span className="dotted-leader" />
                <span className="font-semibold text-slate-900">
                  {stats.profitFactor.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
