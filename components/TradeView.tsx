'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  FilePlus2,
  Layers,
  Menu,
  MoreHorizontal,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PendingOrder, Position, SymbolQuote } from '@/types/trading';
import { calculateProfitUSD } from '@/lib/market-data';

interface TradeViewProps {
  quotesMap: Record<string, SymbolQuote>;
  balance: number;
  equity: number;
  usedMargin: number;
  freeMargin: number;
  marginLevel: number;
  floatingProfit: number;
  positions: Position[];
  pendingOrders: PendingOrder[];
  onOpenNewOrder: (symbol?: string) => void;
  onSelectPosition: (position: Position) => void;
  onBulkClose: (mode: 'all' | 'profitable' | 'losing') => void;
  onCancelPendingOrder: (orderId: string) => void;
  onOpenDrawer: () => void;
  isDesktopPanel?: boolean;
}

type SortKey = 'time' | 'symbol' | 'profit';

function formatMT5GroupedNumber(value: number): string {
  const [intPart, decPart] = value.toFixed(2).split('.');
  const spacedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${spacedInt}.${decPart}`;
}

export function TradeView({
  quotesMap,
  balance,
  equity,
  usedMargin,
  freeMargin,
  marginLevel,
  floatingProfit,
  positions,
  pendingOrders,
  onOpenNewOrder,
  onSelectPosition,
  onBulkClose,
  onCancelPendingOrder,
  onOpenDrawer,
  isDesktopPanel = false,
}: TradeViewProps) {
  const [sortBy, setSortBy] = useState<SortKey>('time');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [bulkSheetOpen, setBulkSheetOpen] = useState(false);

  const cycleSort = () => {
    setSortBy((prev) => (prev === 'time' ? 'symbol' : prev === 'symbol' ? 'profit' : 'time'));
  };

  const enrichedPositions = useMemo(() => {
    const items = positions.map((pos) => {
      const q = quotesMap[pos.symbol];
      const currentPrice = q ? (pos.side === 'buy' ? q.bid : q.ask) : pos.openPrice;
      const digits = q ? q.digits : 5;
      const profit = q
        ? calculateProfitUSD(q, pos.side, pos.volume, pos.openPrice, currentPrice)
        : 0;
      return { pos, currentPrice, digits, profit };
    });

    if (sortBy === 'symbol') {
      items.sort((a, b) => a.pos.symbol.localeCompare(b.pos.symbol));
    } else if (sortBy === 'profit') {
      items.sort((a, b) => b.profit - a.profit);
    }
    return items;
  }, [positions, quotesMap, sortBy]);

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
              Trade
            </div>
            {positions.length > 0 && (
              <div
                className={`font-condensed text-[19px] font-normal tabular-nums leading-[1.15] mt-0.5 ${
                  floatingProfit >= 0 ? 'text-[#1976d2]' : 'text-[#cf4336]'
                }`}
              >
                {floatingProfit.toFixed(2)} USD
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 pr-0.5">
          <button
            type="button"
            onClick={cycleSort}
            className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-full hover:bg-slate-100 active:bg-slate-200 transition-colors text-[#424242]"
            aria-label="Sort positions"
            title={`Sort by ${sortBy}`}
          >
            <ArrowUpDown className="w-[22px] h-[22px] stroke-[1.9]" />
          </button>
          <button
            type="button"
            onClick={() => onOpenNewOrder()}
            className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-full hover:bg-slate-100 active:bg-slate-200 transition-colors text-[#424242]"
            aria-label="New order"
          >
            <FilePlus2 className="w-[22px] h-[22px] stroke-[1.9]" />
          </button>
        </div>
      </header>

      {/* Account Summary Block matching MT5 Screenshots */}
      <div className="px-3.5 py-2.5 space-y-[7px] border-b border-[#e0e0e0] tabular-nums shrink-0 bg-white">
        <div className="flex items-baseline">
          <span className="text-[15.5px] font-bold text-[#000000]">Balance:</span>
          <span className="dotted-leader" />
          <span className="font-condensed text-[16px] font-bold text-[#000000]">
            {formatMT5GroupedNumber(balance)}
          </span>
        </div>
        <div className="flex items-baseline">
          <span className="text-[15.5px] font-bold text-[#000000]">Equity:</span>
          <span className="dotted-leader" />
          <span className="font-condensed text-[16px] font-bold text-[#000000]">
            {formatMT5GroupedNumber(equity)}
          </span>
        </div>
        {usedMargin > 0 && (
          <div className="flex items-baseline">
            <span className="text-[15.5px] font-bold text-[#000000]">Margin:</span>
            <span className="dotted-leader" />
            <span className="font-condensed text-[16px] font-bold text-[#000000]">
              {formatMT5GroupedNumber(usedMargin)}
            </span>
          </div>
        )}
        <div className="flex items-baseline">
          <span className="text-[15.5px] font-bold text-[#000000]">Free margin:</span>
          <span className="dotted-leader" />
          <span className="font-condensed text-[16px] font-bold text-[#000000]">
            {formatMT5GroupedNumber(freeMargin)}
          </span>
        </div>
        {usedMargin > 0 && (
          <div className="flex items-baseline">
            <span className="text-[15.5px] font-bold text-[#000000]">Margin Level (%):</span>
            <span className="dotted-leader" />
            <span className="font-condensed text-[16px] font-bold text-[#000000]">
              {formatMT5GroupedNumber(marginLevel)}
            </span>
          </div>
        )}
      </div>

      {/* Positions & Orders List */}
      <div className="flex-1 overflow-y-auto bg-white">
        {enrichedPositions.length === 0 && pendingOrders.length === 0 && (
          <div className="h-full min-h-[220px] flex items-center justify-center">
            {/* MT5-style "no data" glyph: light diagonal arrow with speed lines */}
            <svg
              viewBox="0 0 48 48"
              className="w-[88px] h-[88px]"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6 31 L11 26"
                stroke="#dadcde"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <path
                d="M9 41 L20 30"
                stroke="#dadcde"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <path
                d="M15 34 L38 11"
                stroke="#dadcde"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <path d="M40 7 L31.5 7 L40 15.5 Z" fill="#dadcde" />
            </svg>
          </div>
        )}

        {enrichedPositions.length > 0 && (
          <div>
            <div className="px-3.5 py-1.5 bg-[#f3f4f6] border-b border-[#e5e7eb] flex items-center justify-between">
              <span className="text-[15px] font-bold text-[#757575]">Positions</span>
              <button
                type="button"
                onClick={() => setBulkSheetOpen(true)}
                className="p-1 rounded hover:bg-slate-200/70 text-[#757575] transition-colors"
                aria-label="Bulk operations"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </div>

            <div className="divide-y divide-[#e0e0e0] border-b border-[#e0e0e0]">
              {enrichedPositions.map(({ pos, currentPrice, digits, profit }) => {
                const isExpanded = expandedId === pos.id;
                return (
                  <div key={pos.id} className="bg-white">
                    <div
                      onClick={() => setExpandedId(isExpanded ? null : pos.id)}
                      onDoubleClick={() => onSelectPosition(pos)}
                      className="px-3.5 py-2.5 flex items-center justify-between hover:bg-slate-50/60 cursor-pointer"
                    >
                      <div>
                        <div className="flex items-center gap-1.5 font-condensed text-[17px] leading-tight">
                          <span className="font-bold text-[#000000]">
                            {pos.symbol},
                          </span>
                          <span
                            className={`font-medium ${
                              pos.side === 'buy' ? 'text-[#1976d2]' : 'text-[#d32f2f]'
                            }`}
                          >
                            {pos.side} {pos.volume.toFixed(2)}
                          </span>
                        </div>
                        <div className="font-condensed text-[15px] font-bold text-[#757575] tabular-nums mt-0.5 leading-tight">
                          {pos.openPrice.toFixed(digits)} → {currentPrice.toFixed(digits)}
                        </div>
                      </div>

                      <div className="text-right">
                        <div
                          className={`font-condensed text-[17.5px] font-bold tabular-nums leading-tight ${
                            profit >= 0 ? 'text-[#1976d2]' : 'text-[#d32f2f]'
                          }`}
                        >
                          {profit.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-3.5 pb-2.5 pt-0.5 bg-white font-condensed text-[14.5px] text-[#757575] tabular-nums space-y-1">
                        <div className="grid grid-cols-[1fr_1.15fr] gap-x-4">
                          <div className="text-[#757575]">#{pos.ticket}</div>
                          <div className="flex items-center justify-between">
                            <span>Open:</span>
                            <span>{pos.openTime}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-[1fr_1.15fr] gap-x-4">
                          <div className="flex items-center justify-between">
                            <span>S / L:</span>
                            <span>{pos.sl ? pos.sl.toFixed(digits) : '–'}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Swap:</span>
                            <span>{pos.swap.toFixed(2)}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-[1fr_1.15fr] gap-x-4">
                          <div className="flex items-center justify-between">
                            <span>T / P:</span>
                            <span>{pos.tp ? pos.tp.toFixed(digits) : '–'}</span>
                          </div>
                          <div className="flex items-center justify-end">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectPosition(pos);
                              }}
                              className="text-[13px] font-sans font-medium text-[#1976d2] hover:underline"
                            >
                              Close / Modify
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {pendingOrders.length > 0 && (
          <div>
            <div className="px-3.5 py-1.5 bg-[#f3f4f6] border-b border-[#e5e7eb] text-[15px] font-bold text-[#757575]">
              Orders
            </div>
            <div className="divide-y divide-[#e0e0e0] border-b border-[#e0e0e0]">
              {pendingOrders.map((ord) => {
                const q = quotesMap[ord.symbol];
                const digits = q ? q.digits : 5;
                const current = q ? q.bid : ord.triggerPrice;
                const isBuy = ord.orderType.startsWith('BUY');
                return (
                  <div
                    key={ord.id}
                    className="px-3.5 py-2.5 flex items-center justify-between hover:bg-slate-50/60"
                  >
                    <div>
                      <div className="flex items-center gap-1.5 font-condensed text-[17px] leading-tight">
                        <span className="font-bold text-[#000000]">
                          {ord.symbol},
                        </span>
                        <span
                          className={`font-medium ${
                            isBuy ? 'text-[#1976d2]' : 'text-[#d32f2f]'
                          }`}
                        >
                          {ord.orderType.toLowerCase().replace('_', ' ')}{' '}
                          {ord.volume.toFixed(2)}
                        </span>
                      </div>
                      <div className="font-condensed text-[15px] font-bold text-[#757575] tabular-nums mt-0.5 leading-tight">
                        {ord.triggerPrice.toFixed(digits)} (curr {current.toFixed(digits)})
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onCancelPendingOrder(ord.id)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-[12px] font-medium text-slate-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bulk Operations Bottom Sheet matching MT5 Screenshot */}
      <AnimatePresence>
        {bulkSheetOpen && (
          <div className="fixed inset-0 z-50 flex items-end lg:items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setBulkSheetOpen(false)}
              className="fixed inset-0 bg-black/45"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="bulk-operations-title"
              initial={{ y: '100%', opacity: 0.9 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0.9 }}
              transition={{ type: 'spring', damping: 30, stiffness: 340 }}
              className="relative z-10 w-full lg:max-w-[460px] bg-white rounded-t-[20px] lg:rounded-[20px] shadow-2xl pb-4 overflow-hidden"
            >
              {/* Drag indicator handle */}
              <div className="flex justify-center pt-2.5 pb-1">
                <span className="w-10 h-[3.5px] rounded-full bg-[#c9ccd1]" />
              </div>

              {/* Header */}
              <div className="px-5 pt-2.5 pb-3.5 flex items-center justify-between border-b border-[#e5e7eb]">
                <h2
                  id="bulk-operations-title"
                  className="text-[19px] font-medium text-[#111827] tracking-[-0.01em]"
                >
                  Bulk Operations
                </h2>
                <button
                  type="button"
                  onClick={() => setBulkSheetOpen(false)}
                  className="p-1.5 -mr-1.5 rounded-full hover:bg-slate-100 active:bg-slate-200 text-[#5f6368] transition-colors"
                  aria-label="Close bulk operations"
                >
                  <X className="w-6 h-6 stroke-[1.9]" />
                </button>
              </div>

              {/* Action Rows */}
              <div className="py-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onBulkClose('all');
                    setBulkSheetOpen(false);
                  }}
                  className="w-full px-5 py-3.5 flex items-center gap-4 text-left hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Layers className="w-[22px] h-[22px] text-[#d92d20] stroke-[1.9] shrink-0" />
                  <span className="text-[16px] font-normal text-[#d92d20]">
                    Close All Positions
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onBulkClose('profitable');
                    setBulkSheetOpen(false);
                  }}
                  className="w-full px-5 py-3.5 flex items-center gap-4 text-left hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
                >
                  <TrendingUp className="w-[22px] h-[22px] text-[#6b7280] stroke-[2] shrink-0" />
                  <span className="text-[16px] font-normal text-[#111827]">
                    Close Profitable Positions
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onBulkClose('losing');
                    setBulkSheetOpen(false);
                  }}
                  className="w-full px-5 py-3.5 flex items-center gap-4 text-left hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
                >
                  <TrendingDown className="w-[22px] h-[22px] text-[#6b7280] stroke-[2] shrink-0" />
                  <span className="text-[16px] font-normal text-[#111827]">
                    Close Losing Positions
                  </span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
