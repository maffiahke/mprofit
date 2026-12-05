'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  FilePlus2,
  Info,
  LineChart,
  Menu,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { SymbolQuote } from '@/types/trading';
import { ALL_SYMBOLS_POOL, isMarketOpenNow, splitPriceForMT5 } from '@/lib/market-data';
import { CurrencyFlags } from '@/components/CurrencyFlags';
import { AddSymbolView } from '@/components/AddSymbolView';
import { SymbolPropertiesView } from '@/components/SymbolPropertiesView';

interface QuotesViewProps {
  quotes: SymbolQuote[];
  availableToAdd?: SymbolQuote[];
  activeSymbol: string;
  onSelectSymbolForChart: (symbol: string) => void;
  onOpenNewOrder: (symbol: string) => void;
  onOpenDrawer: () => void;
  onOpenAddSymbol?: () => void;
  onOpenProperties?: (symbol: string) => void;
  onInspectSymbol?: (symbol: string | null) => void;
  onAddSymbol: (symbol: string) => void;
  onRemoveSymbol: (symbol: string) => void;
  onMoveSymbol: (symbol: string, dir: 'up' | 'down') => void;
  isDesktopPanel?: boolean;
}

function SpreadGlyph() {
  return (
    <svg
      viewBox="0 0 14 12"
      className="w-3 h-2.5 text-slate-400 inline-block shrink-0"
      fill="none"
      aria-hidden="true"
    >
      <path d="M2 2V10M2 6H12M12 2V10M4.5 3.5V8.5M9.5 3.5V8.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function MT5PriceDisplay({
  price,
  digits,
  dir,
}: {
  price: number;
  digits: number;
  dir: 'up' | 'down' | 'neutral';
}) {
  const { prefix, pips, pipette } = splitPriceForMT5(price, digits);
  const colorClass =
    dir === 'down'
      ? 'text-[#dc2626]'
      : dir === 'up'
      ? 'text-[#1570ef]'
      : 'text-slate-900';

  return (
    <div className={`inline-flex items-baseline justify-end tabular-nums leading-none ${colorClass}`}>
      <span className="text-[14px] font-medium tracking-tight">{prefix}</span>
      <span className="text-[21px] font-semibold tracking-tight">{pips}</span>
      {pipette && (
        <span className="text-[11px] font-semibold self-start -mt-0.5 ml-[0.5px]">
          {pipette}
        </span>
      )}
    </div>
  );
}

export function QuotesView({
  quotes,
  activeSymbol,
  onSelectSymbolForChart,
  onOpenNewOrder,
  onOpenDrawer,
  onOpenAddSymbol,
  onOpenProperties,
  onInspectSymbol,
  onAddSymbol,
  onRemoveSymbol,
  onMoveSymbol,
  isDesktopPanel = false,
}: QuotesViewProps) {
  const [editMode, setEditMode] = useState(false);
  const [showAddOverlay, setShowAddOverlay] = useState(false);
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [propertiesSymbol, setPropertiesSymbol] = useState<string | null>(null);
  const [marketStatsSymbol, setMarketStatsSymbol] = useState<string | null>(null);

  const activeInspectedSymbol = selectedSymbol || marketStatsSymbol || propertiesSymbol || null;

  useEffect(() => {
    onInspectSymbol?.(activeInspectedSymbol);
    return () => {
      onInspectSymbol?.(null);
    };
  }, [activeInspectedSymbol, onInspectSymbol]);

  const selectedRowQuote = selectedSymbol
    ? quotes.find((q) => q.symbol === selectedSymbol) ?? null
    : null;
  const showPropertiesModal = propertiesSymbol
    ? quotes.find((q) => q.symbol === propertiesSymbol) ?? null
    : null;
  const showMarketStatsModal = marketStatsSymbol
    ? quotes.find((q) => q.symbol === marketStatsSymbol) ?? null
    : null;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Top App Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between h-14 px-3 bg-white border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-3">
          {!isDesktopPanel && (
            <button
              type="button"
              onClick={onOpenDrawer}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 active:bg-slate-200 transition-colors text-slate-800"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6 stroke-[1.8]" />
            </button>
          )}
          <h1 className={`text-[19px] font-medium text-slate-900 tracking-tight ${isDesktopPanel ? 'pl-1' : ''}`}>
            {editMode ? 'Selected symbols' : 'Quotes'}
          </h1>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              if (onOpenAddSymbol) {
                onOpenAddSymbol();
              } else {
                setShowAddOverlay(true);
              }
            }}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 active:bg-slate-200 transition-colors text-slate-800"
            aria-label="Add symbol"
          >
            <Plus className="w-6 h-6 stroke-[1.8]" />
          </button>
          <button
            type="button"
            onClick={() => setEditMode((v) => !v)}
            className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full transition-colors ${
              editMode
                ? 'bg-blue-50 text-[#1570ef]'
                : 'hover:bg-slate-100 active:bg-slate-200 text-slate-800'
            }`}
            aria-label={editMode ? 'Finish editing symbols' : 'Edit symbols'}
          >
            {editMode ? (
              <X className="w-5 h-5" />
            ) : (
              <svg viewBox="0 0 24 24" className="w-[22px] h-[22px]" fill="none" aria-hidden="true">
                <g
                  transform="rotate(45 12 12)"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {/* separated eraser dash */}
                  <path d="M10.8 3.1 L13.2 3.1" />
                  {/* body with converging tip */}
                  <path d="M9.5 5.8 L9.5 14.6 L12 19.2 L14.5 14.6 L14.5 5.8" />
                  {/* tip separation line */}
                  <path d="M10 13.2 L14 13.2" />
                </g>
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Quotes List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100/80">
        {quotes.map((q, idx) => {
          const isPositive = q.changePoints >= 0;
          const isSelectedOnDesktop = isDesktopPanel && q.symbol === activeSymbol;
          // Market closed: MT5 renders all figures neutral (no tick colours)
          const rowOpen = isMarketOpenNow(q.category, q.symbol);

          return (
            <div
              key={q.symbol}
              onClick={() => {
                if (editMode) return;
                if (isDesktopPanel) {
                  onSelectSymbolForChart(q.symbol);
                } else {
                  setSelectedSymbol(q.symbol);
                }
              }}
              className={`flex items-center justify-between px-3.5 py-2.5 transition-colors cursor-pointer select-none ${
                isSelectedOnDesktop
                  ? 'bg-blue-50/60'
                  : 'hover:bg-slate-50 active:bg-slate-100/70'
              }`}
            >
              {/* Left: Overlapping Currency Flags + Symbol Meta */}
              <div className="flex items-center gap-3 min-w-0">
                <CurrencyFlags base={q.base} quote={q.quote} size="md" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[12px] leading-tight tabular-nums">
                    <span
                      className={
                        !rowOpen
                          ? 'text-[#818181]'
                          : isPositive
                          ? 'text-[#1570ef]'
                          : 'text-[#dc2626]'
                      }
                    >
                      {isPositive ? '' : ''}
                      {q.changePct.toFixed(2)}%
                    </span>
                    <span className="text-slate-500">
                      {q.changePoints > 0 ? `+${q.changePoints}` : q.changePoints}
                    </span>
                  </div>
                  <div className="font-condensed text-[17.5px] font-medium text-[#111827] leading-snug tracking-normal truncate">
                    {q.symbol}
                  </div>
                  <div className="flex items-center gap-1.5 text-[12px] text-slate-500 leading-tight tabular-nums">
                    <span>{q.time}</span>
                    <SpreadGlyph />
                    <span>{q.spreadPoints}</span>
                  </div>
                </div>
              </div>

              {/* Right: Bid & Ask Prices OR Edit Controls */}
              {editMode ? (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveSymbol(q.symbol, 'up');
                    }}
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-slate-100 disabled:opacity-30 text-slate-600"
                    aria-label={`Move ${q.symbol} up`}
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === quotes.length - 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      onMoveSymbol(q.symbol, 'down');
                    }}
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-slate-100 disabled:opacity-30 text-slate-600"
                    aria-label={`Move ${q.symbol} down`}
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={quotes.length <= 1}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveSymbol(q.symbol);
                    }}
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-red-50 disabled:opacity-30 text-red-600"
                    aria-label={`Delete ${q.symbol}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3.5 shrink-0">
                  <div className="text-right min-w-[78px]">
                    <MT5PriceDisplay price={q.bid} digits={q.digits} dir={rowOpen ? q.bidDir : 'neutral'} />
                    <div className="text-[11.5px] text-slate-500 tabular-nums mt-0.5">
                      L: {q.low.toFixed(q.digits)}
                    </div>
                  </div>
                  <div className="text-right min-w-[78px]">
                    <MT5PriceDisplay price={q.ask} digits={q.digits} dir={rowOpen ? q.askDir : 'neutral'} />
                    <div className="text-[11.5px] text-slate-500 tabular-nums mt-0.5">
                      H: {q.high.toFixed(q.digits)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tap Symbol Action Sheet (Mobile MT5 style) */}
      {selectedRowQuote && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center"
          onClick={() => setSelectedSymbol(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-t-[20px] sm:rounded-2xl overflow-hidden shadow-2xl pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Drag Handle */}
            <div className="w-9 h-[3.5px] rounded-full bg-[#d1d5db] mx-auto mt-2.5" />

            {/* Live Quote Row Header */}
            <div className="px-4 pt-3 pb-3 border-b border-[#f1f5f9] flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <CurrencyFlags
                  base={selectedRowQuote.base}
                  quote={selectedRowQuote.quote}
                  size="md"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[12px] leading-tight tabular-nums">
                    <span
                      className={
                        !isMarketOpenNow(selectedRowQuote.category, selectedRowQuote.symbol)
                          ? 'text-[#818181]'
                          : selectedRowQuote.changePoints >= 0
                          ? 'text-[#1570ef]'
                          : 'text-[#dc2626]'
                      }
                    >
                      {selectedRowQuote.changePct.toFixed(2)}%
                    </span>
                    <span className="text-slate-500">
                      {selectedRowQuote.changePoints > 0
                        ? `+${selectedRowQuote.changePoints}`
                        : selectedRowQuote.changePoints}
                    </span>
                  </div>
                  <div className="font-condensed text-[17.5px] font-medium text-[#111827] leading-snug tracking-normal truncate">
                    {selectedRowQuote.symbol}
                  </div>
                  <div className="flex items-center gap-1.5 text-[12px] text-slate-500 leading-tight tabular-nums">
                    <span>{selectedRowQuote.time}</span>
                    <SpreadGlyph />
                    <span>{selectedRowQuote.spreadPoints}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 shrink-0">
                <div className="text-right">
                  <MT5PriceDisplay
                    price={selectedRowQuote.bid}
                    digits={selectedRowQuote.digits}
                    dir={
                      isMarketOpenNow(selectedRowQuote.category, selectedRowQuote.symbol)
                        ? selectedRowQuote.bidDir
                        : 'neutral'
                    }
                  />
                  <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                    L: {selectedRowQuote.low.toFixed(selectedRowQuote.digits)}
                  </div>
                </div>
                <div className="text-right">
                  <MT5PriceDisplay
                    price={selectedRowQuote.ask}
                    digits={selectedRowQuote.digits}
                    dir={
                      isMarketOpenNow(selectedRowQuote.category, selectedRowQuote.symbol)
                        ? selectedRowQuote.askDir
                        : 'neutral'
                    }
                  />
                  <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                    H: {selectedRowQuote.high.toFixed(selectedRowQuote.digits)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSymbol(null)}
                  className="w-8 h-8 -mt-1 -mr-1 flex items-center justify-center rounded-full hover:bg-slate-100 text-[#4b5563]"
                  aria-label="Close action menu"
                >
                  <X className="w-5 h-5 stroke-[1.9]" />
                </button>
              </div>
            </div>

            {/* 4 MT5 Action Rows */}
            <div className="divide-y divide-[#f1f5f9]">
              <button
                type="button"
                onClick={() => {
                  const sym = selectedRowQuote.symbol;
                  setSelectedSymbol(null);
                  onOpenNewOrder(sym);
                }}
                className="w-full px-5 py-4 flex items-center gap-4 text-left hover:bg-slate-50 active:bg-slate-100 text-[16px] font-normal text-[#111827]"
              >
                <FilePlus2 className="w-[21px] h-[21px] text-[#544c49] stroke-[1.75] shrink-0" />
                <span>New Order</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const sym = selectedRowQuote.symbol;
                  setSelectedSymbol(null);
                  onSelectSymbolForChart(sym);
                }}
                className="w-full px-5 py-4 flex items-center gap-4 text-left hover:bg-slate-50 active:bg-slate-100 text-[16px] font-normal text-[#111827]"
              >
                <span
                  className="w-[21px] h-[21px] flex items-center justify-center gap-[3px] text-[#544c49] shrink-0"
                  aria-hidden="true"
                >
                  <span className="flex flex-col items-center mt-[2px]">
                    <span className="w-[1.8px] h-[3.5px] bg-current rounded-t-full" />
                    <span className="w-[5.5px] h-[10px] border-[1.8px] border-current rounded-[1px]" />
                    <span className="w-[1.8px] h-[3.5px] bg-current rounded-b-full" />
                  </span>
                  <span className="flex flex-col items-center mb-[2px]">
                    <span className="w-[1.8px] h-[3.5px] bg-current rounded-t-full" />
                    <span className="w-[5.5px] h-[10px] border-[1.8px] border-current rounded-[1px]" />
                    <span className="w-[1.8px] h-[3.5px] bg-current rounded-b-full" />
                  </span>
                </span>
                <span>Chart</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const sym = selectedRowQuote.symbol;
                  setSelectedSymbol(null);
                  setMarketStatsSymbol(sym);
                }}
                className="w-full px-5 py-4 flex items-center gap-4 text-left hover:bg-slate-50 active:bg-slate-100 text-[16px] font-normal text-[#111827]"
              >
                <LineChart className="w-[21px] h-[21px] text-[#544c49] stroke-[1.75] shrink-0" />
                <span>Market Statistics</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const sym = selectedRowQuote.symbol;
                  setSelectedSymbol(null);
                  if (onOpenProperties) {
                    onOpenProperties(sym);
                  } else {
                    setPropertiesSymbol(sym);
                  }
                }}
                className="w-full px-5 py-4 flex items-center gap-4 text-left hover:bg-slate-50 active:bg-slate-100 text-[16px] font-normal text-[#111827]"
              >
                <Info className="w-[21px] h-[21px] text-[#544c49] stroke-[1.75] shrink-0" />
                <span>Properties</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fallback Add Symbol Overlay when used standalone */}
      {showAddOverlay && (
        <div className="fixed inset-0 z-50 bg-white">
          <AddSymbolView
            allSymbols={ALL_SYMBOLS_POOL}
            watchlistSymbols={quotes.map((q) => q.symbol)}
            onBack={() => setShowAddOverlay(false)}
            onAddSymbol={onAddSymbol}
            onRemoveSymbol={onRemoveSymbol}
          />
        </div>
      )}

      {/* Fallback Full-Screen Symbol Properties View */}
      {showPropertiesModal && (
        <div className="fixed inset-0 z-50 bg-white">
          <SymbolPropertiesView
            quote={showPropertiesModal}
            onBack={() => setPropertiesSymbol(null)}
          />
        </div>
      )}

      {/* Market Statistics Modal */}
      {showMarketStatsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setMarketStatsSymbol(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-[16px] font-semibold text-slate-900">
                  Market Statistics · {showMarketStatsModal.symbol}
                </h2>
                <p className="text-[12px] text-slate-500">
                  {showMarketStatsModal.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMarketStatsSymbol(null)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-2.5 text-[14px] tabular-nums">
              <div className="flex items-baseline">
                <span className="text-slate-600">Bid</span>
                <span className="dotted-leader" />
                <span className="font-semibold text-slate-900">
                  {showMarketStatsModal.bid.toFixed(showMarketStatsModal.digits)}
                </span>
              </div>
              <div className="flex items-baseline">
                <span className="text-slate-600">Ask</span>
                <span className="dotted-leader" />
                <span className="font-semibold text-slate-900">
                  {showMarketStatsModal.ask.toFixed(showMarketStatsModal.digits)}
                </span>
              </div>
              <div className="flex items-baseline">
                <span className="text-slate-600">Open</span>
                <span className="dotted-leader" />
                <span className="font-semibold text-slate-900">
                  {showMarketStatsModal.open.toFixed(showMarketStatsModal.digits)}
                </span>
              </div>
              <div className="flex items-baseline">
                <span className="text-slate-600">Session High</span>
                <span className="dotted-leader" />
                <span className="font-semibold text-slate-900">
                  {showMarketStatsModal.high.toFixed(showMarketStatsModal.digits)}
                </span>
              </div>
              <div className="flex items-baseline">
                <span className="text-slate-600">Session Low</span>
                <span className="dotted-leader" />
                <span className="font-semibold text-slate-900">
                  {showMarketStatsModal.low.toFixed(showMarketStatsModal.digits)}
                </span>
              </div>
              <div className="flex items-baseline">
                <span className="text-slate-600">Daily Change</span>
                <span className="dotted-leader" />
                <span
                  className={`font-semibold ${
                    showMarketStatsModal.changePoints >= 0
                      ? 'text-[#1570ef]'
                      : 'text-[#dc2626]'
                  }`}
                >
                  {showMarketStatsModal.changePct >= 0 ? '+' : ''}
                  {showMarketStatsModal.changePct.toFixed(2)}% (
                  {showMarketStatsModal.changePoints > 0
                    ? `+${showMarketStatsModal.changePoints}`
                    : showMarketStatsModal.changePoints}{' '}
                  pts)
                </span>
              </div>
              <div className="flex items-baseline">
                <span className="text-slate-600">Spread</span>
                <span className="dotted-leader" />
                <span className="font-semibold text-slate-900">
                  {showMarketStatsModal.spreadPoints} points
                </span>
              </div>
              <div className="flex items-baseline">
                <span className="text-slate-600">Last Tick Time</span>
                <span className="dotted-leader" />
                <span className="font-semibold text-slate-900">
                  {showMarketStatsModal.time}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
