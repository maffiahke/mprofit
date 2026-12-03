'use client';

import React, { useMemo, useState } from 'react';
import { ArrowLeft, ChevronDown, Minus, Plus, RotateCcw } from 'lucide-react';
import { OrderType, SymbolQuote } from '@/types/trading';
import { calculateMarginUSD, splitPriceForMT5 } from '@/lib/market-data';

interface NewOrderModalProps {
  initialSymbol: string;
  quotesMap: Record<string, SymbolQuote>;
  allQuotes: SymbolQuote[];
  freeMargin: number;
  onClose: () => void;
  onExecuteMarket: (params: {
    symbol: string;
    side: 'buy' | 'sell';
    volume: number;
    sl: number | null;
    tp: number | null;
  }) => boolean;
  onExecutePending: (params: {
    symbol: string;
    orderType: Exclude<OrderType, 'MARKET_BUY' | 'MARKET_SELL'>;
    volume: number;
    triggerPrice: number;
    sl: number | null;
    tp: number | null;
  }) => boolean;
}

type OrderMode = 'MARKET' | 'BUY_LIMIT' | 'SELL_LIMIT' | 'BUY_STOP' | 'SELL_STOP';

const MODE_LABELS: Record<OrderMode, string> = {
  MARKET: 'Market Execution',
  BUY_LIMIT: 'Buy Limit',
  SELL_LIMIT: 'Sell Limit',
  BUY_STOP: 'Buy Stop',
  SELL_STOP: 'Sell Stop',
};

export function NewOrderModal({
  initialSymbol,
  quotesMap,
  allQuotes,
  freeMargin,
  onClose,
  onExecuteMarket,
  onExecutePending,
}: NewOrderModalProps) {
  const [symbol, setSymbol] = useState<string>(initialSymbol);
  const [mode, setMode] = useState<OrderMode>('MARKET');
  const [volume, setVolume] = useState<number>(0.01);
  const [slStr, setSlStr] = useState<string>('');
  const [tpStr, setTpStr] = useState<string>('');
  const [triggerPriceStr, setTriggerPriceStr] = useState<string>('');
  const [fillPolicy, setFillPolicy] = useState<string>('Fill or Kill');

  const quote = quotesMap[symbol] || allQuotes[0];

  const adjustVolume = (delta: number) => {
    setVolume((prev) => Number(Math.max(0.01, Math.min(50, prev + delta)).toFixed(2)));
  };

  const reqMargin = useMemo(() => calculateMarginUSD(quote, volume), [quote, volume]);
  const point = Math.pow(10, -quote.digits);

  const effectiveTrigger = useMemo(() => {
    const parsed = parseFloat(triggerPriceStr);
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
    if (mode === 'BUY_LIMIT') return Number((quote.ask - 50 * point).toFixed(quote.digits));
    if (mode === 'SELL_LIMIT') return Number((quote.bid + 50 * point).toFixed(quote.digits));
    if (mode === 'BUY_STOP') return Number((quote.ask + 50 * point).toFixed(quote.digits));
    if (mode === 'SELL_STOP') return Number((quote.bid - 50 * point).toFixed(quote.digits));
    return quote.ask;
  }, [triggerPriceStr, mode, quote.ask, quote.bid, quote.digits, point]);

  const bidParts = splitPriceForMT5(quote.bid, quote.digits);
  const askParts = splitPriceForMT5(quote.ask, quote.digits);

  const handleStepSL = (dir: 1 | -1) => {
    const current = parseFloat(slStr);
    const base = Number.isNaN(current) ? quote.bid : current;
    setSlStr((base + dir * 20 * point).toFixed(quote.digits));
  };

  const handleStepTP = (dir: 1 | -1) => {
    const current = parseFloat(tpStr);
    const base = Number.isNaN(current) ? quote.ask : current;
    setTpStr((base + dir * 20 * point).toFixed(quote.digits));
  };

  const parsedSL = slStr.trim() ? parseFloat(slStr) : null;
  const parsedTP = tpStr.trim() ? parseFloat(tpStr) : null;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white sm:rounded-2xl h-[95vh] sm:h-auto sm:max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header matching Screenshot 1 */}
        <header className="h-14 px-3 flex items-center justify-between border-b border-slate-100 shrink-0 bg-white">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-800"
              aria-label="Back"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2]" />
            </button>
            <div>
              <div className="relative inline-flex items-center">
                <select
                  value={symbol}
                  onChange={(e) => {
                    setSymbol(e.target.value);
                    setSlStr('');
                    setTpStr('');
                    setTriggerPriceStr('');
                  }}
                  className="appearance-none bg-transparent pr-5 font-condensed text-[18px] font-bold text-slate-900 focus:outline-none cursor-pointer tracking-wide"
                >
                  {allQuotes.map((q) => (
                    <option key={q.symbol} value={q.symbol} className="font-condensed">
                      {q.symbol}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-500 pointer-events-none -ml-4" />
              </div>
              <div className="text-[12px] text-slate-500 leading-none truncate max-w-[200px]">
                {quote.description}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                // Refresh action
                setVolume((v) => Number(v));
              }}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-700"
              aria-label="Refresh price"
            >
              <RotateCcw className="w-5 h-5 stroke-[1.8]" />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
          {/* Execution Mode Selector / Tab Header */}
          <div className="border-b border-slate-200 pb-2">
            <div className="relative">
              <select
                value={mode}
                onChange={(e) => {
                  setMode(e.target.value as OrderMode);
                  setTriggerPriceStr('');
                }}
                className="w-full appearance-none bg-transparent py-2 text-center text-[17px] font-medium text-slate-900 focus:outline-none cursor-pointer"
              >
                {(Object.keys(MODE_LABELS) as OrderMode[]).map((m) => (
                  <option key={m} value={m}>
                    {MODE_LABELS[m]}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" />
            </div>
            <div className="h-[2.5px] bg-[#1570ef] w-full mt-1 rounded-full" />
          </div>

          {/* Volume Step Buttons Row matching Screenshot: -0.5, -0.1, -0.01, 0.01, +0.01, +0.1, +0.5 */}
          <div className="flex items-center justify-between py-1 px-1">
            <button
              type="button"
              onClick={() => adjustVolume(-0.5)}
              className="text-[14px] font-semibold text-[#1570ef] hover:bg-blue-50 px-2 py-1 rounded transition-colors"
            >
              -0.5
            </button>
            <button
              type="button"
              onClick={() => adjustVolume(-0.1)}
              className="text-[14px] font-semibold text-[#1570ef] hover:bg-blue-50 px-2 py-1 rounded transition-colors"
            >
              -0.1
            </button>
            <button
              type="button"
              onClick={() => adjustVolume(-0.01)}
              className="text-[14px] font-semibold text-[#1570ef] hover:bg-blue-50 px-2 py-1 rounded transition-colors"
            >
              -0.01
            </button>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max="50"
              value={volume}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (!Number.isNaN(v)) setVolume(Math.max(0.01, Math.min(50, v)));
              }}
              className="w-20 text-center text-[20px] font-bold text-slate-900 tabular-nums focus:outline-none bg-slate-50/80 rounded-lg py-1 border border-slate-200"
            />
            <button
              type="button"
              onClick={() => adjustVolume(0.01)}
              className="text-[14px] font-semibold text-[#1570ef] hover:bg-blue-50 px-2 py-1 rounded transition-colors"
            >
              +0.01
            </button>
            <button
              type="button"
              onClick={() => adjustVolume(0.1)}
              className="text-[14px] font-semibold text-[#1570ef] hover:bg-blue-50 px-2 py-1 rounded transition-colors"
            >
              +0.1
            </button>
            <button
              type="button"
              onClick={() => adjustVolume(0.5)}
              className="text-[14px] font-semibold text-[#1570ef] hover:bg-blue-50 px-2 py-1 rounded transition-colors"
            >
              +0.5
            </button>
          </div>

          {/* Pending Trigger Price if not market */}
          {mode !== 'MARKET' && (
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 pt-2">
              <span className="text-[14px] text-slate-600 font-medium">Price</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setTriggerPriceStr((effectiveTrigger - 10 * point).toFixed(quote.digits))
                  }
                  className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-[#1570ef] hover:bg-blue-50"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  step={point}
                  value={triggerPriceStr || effectiveTrigger.toFixed(quote.digits)}
                  onChange={(e) => setTriggerPriceStr(e.target.value)}
                  className="w-32 text-center text-[16px] font-semibold tabular-nums text-slate-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setTriggerPriceStr((effectiveTrigger + 10 * point).toFixed(quote.digits))
                  }
                  className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-[#1570ef] hover:bg-blue-50"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Large Live Bid / Ask Prices matching Screenshot with superscript pipette */}
          <div className="grid grid-cols-2 gap-4 py-3">
            <div className="text-center">
              <div className="text-[14px] font-medium text-slate-400 mb-1">
                Bid (Sell)
              </div>
              <div className="inline-flex items-baseline tabular-nums text-[#dc2626]">
                <span className="text-[20px] font-medium">{bidParts.prefix}</span>
                <span className="text-[30px] font-bold tracking-tight">{bidParts.pips}</span>
                {bidParts.pipette && (
                  <span className="text-[15px] font-bold self-start mt-0.5 ml-[1px]">
                    {bidParts.pipette}
                  </span>
                )}
              </div>
            </div>
            <div className="text-center">
              <div className="text-[14px] font-medium text-slate-400 mb-1">
                Ask (Buy)
              </div>
              <div className="inline-flex items-baseline tabular-nums text-[#1570ef]">
                <span className="text-[20px] font-medium">{askParts.prefix}</span>
                <span className="text-[30px] font-bold tracking-tight">{askParts.pips}</span>
                {askParts.pipette && (
                  <span className="text-[15px] font-bold self-start mt-0.5 ml-[1px]">
                    {askParts.pipette}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* SL and TP Rows with Minus/Plus flanking */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="border-b border-slate-300 pb-2">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleStepSL(-1)}
                  className="w-8 h-8 flex items-center justify-center text-[#1570ef] hover:bg-blue-50 rounded"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="flex-1 text-center">
                  <input
                    type="text"
                    value={slStr}
                    onChange={(e) => setSlStr(e.target.value)}
                    placeholder="SL"
                    className="w-full text-center text-[15px] font-semibold tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleStepSL(1)}
                  className="w-8 h-8 flex items-center justify-center text-[#1570ef] hover:bg-blue-50 rounded"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="border-b border-slate-300 pb-2">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleStepTP(-1)}
                  className="w-8 h-8 flex items-center justify-center text-[#1570ef] hover:bg-blue-50 rounded"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="flex-1 text-center">
                  <input
                    type="text"
                    value={tpStr}
                    onChange={(e) => setTpStr(e.target.value)}
                    placeholder="TP"
                    className="w-full text-center text-[15px] font-semibold tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleStepTP(1)}
                  className="w-8 h-8 flex items-center justify-center text-[#1570ef] hover:bg-blue-50 rounded"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Fill Policy Selector */}
          <div className="pt-2">
            <div className="flex items-center justify-between border-b border-slate-200 py-3">
              <span className="text-[14px] text-slate-500">Fill policy</span>
              <div className="relative">
                <select
                  value={fillPolicy}
                  onChange={(e) => setFillPolicy(e.target.value)}
                  className="appearance-none bg-transparent pr-6 text-[14px] font-medium text-slate-900 focus:outline-none cursor-pointer text-right"
                >
                  <option value="Fill or Kill">Fill or Kill</option>
                  <option value="Immediate or Cancel">Immediate or Cancel</option>
                  <option value="Return">Return</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-0 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {/* Mini simulated chart preview matching MT5 order view */}
          <div className="mt-2 bg-slate-50/80 rounded-xl p-3 border border-slate-100 h-28 relative overflow-hidden flex flex-col justify-end">
            <div className="absolute inset-x-0 top-0 bottom-6 opacity-30 flex flex-col justify-between pointer-events-none px-2 py-1">
              <div className="border-b border-dashed border-slate-300 w-full" />
              <div className="border-b border-dashed border-slate-300 w-full" />
              <div className="border-b border-dashed border-slate-300 w-full" />
            </div>
            {/* SVG Sparkline */}
            <svg viewBox="0 0 300 60" className="w-full h-16 stroke-[#1570ef] fill-none stroke-[2]" preserveAspectRatio="none">
              <path d="M0,45 Q40,30 80,38 T160,20 T240,32 T300,15" />
            </svg>
            <div className="absolute right-2 top-2 bg-[#dc2626] text-white text-[10px] font-mono px-1 rounded">
              {quote.ask.toFixed(quote.digits)}
            </div>
            <div className="absolute right-2 bottom-6 bg-[#1570ef] text-white text-[10px] font-mono px-1 rounded">
              {quote.bid.toFixed(quote.digits)}
            </div>
          </div>

          {/* Attention warning text matching Screenshot */}
          <p className="text-[12px] text-slate-400 text-center leading-snug px-4 pt-1">
            Attention! The trade will be executed at market conditions, difference with requested price may be significant!
          </p>
        </div>

        {/* Bottom Action Buttons matching Screenshot */}
        <div className="border-t border-slate-200 bg-white shrink-0">
          {mode === 'MARKET' ? (
            <div className="grid grid-cols-2 divide-x divide-white/20">
              <button
                type="button"
                onClick={() => {
                  const ok = onExecuteMarket({
                    symbol,
                    side: 'sell',
                    volume,
                    sl: parsedSL && !Number.isNaN(parsedSL) ? parsedSL : null,
                    tp: parsedTP && !Number.isNaN(parsedTP) ? parsedTP : null,
                  });
                  if (ok) onClose();
                }}
                className="py-4 bg-[#dc4c46] hover:bg-[#c93e38] active:bg-[#b83530] text-white font-bold text-[14px] tracking-wide flex flex-col items-center justify-center transition-colors"
              >
                <span>SELL</span>
                <span className="text-[11px] font-normal opacity-90">BY MARKET</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const ok = onExecuteMarket({
                    symbol,
                    side: 'buy',
                    volume,
                    sl: parsedSL && !Number.isNaN(parsedSL) ? parsedSL : null,
                    tp: parsedTP && !Number.isNaN(parsedTP) ? parsedTP : null,
                  });
                  if (ok) onClose();
                }}
                className="py-4 bg-[#1570ef] hover:bg-[#125ec7] active:bg-[#0f4fa8] text-white font-bold text-[14px] tracking-wide flex flex-col items-center justify-center transition-colors"
              >
                <span>BUY</span>
                <span className="text-[11px] font-normal opacity-90">BY MARKET</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                const ok = onExecutePending({
                  symbol,
                  orderType: mode,
                  volume,
                  triggerPrice: effectiveTrigger,
                  sl: parsedSL && !Number.isNaN(parsedSL) ? parsedSL : null,
                  tp: parsedTP && !Number.isNaN(parsedTP) ? parsedTP : null,
                });
                if (ok) onClose();
              }}
              className="w-full py-4 bg-[#1570ef] hover:bg-blue-700 text-white font-bold text-[14px] tracking-wide transition-colors"
            >
              PLACE {MODE_LABELS[mode].toUpperCase()}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
