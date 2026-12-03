'use client';

import React, { useState } from 'react';
import { BarChart2, Minus, Plus, X } from 'lucide-react';
import { Position, SymbolQuote } from '@/types/trading';
import { calculateProfitUSD } from '@/lib/market-data';

interface PositionActionModalProps {
  position: Position;
  quote: SymbolQuote;
  onClose: () => void;
  onClosePosition: (id: string) => void;
  onModifyPosition: (id: string, sl: number | null, tp: number | null) => void;
  onViewChart: (symbol: string) => void;
}

export function PositionActionModal({
  position,
  quote,
  onClose,
  onClosePosition,
  onModifyPosition,
  onViewChart,
}: PositionActionModalProps) {
  const [slStr, setSlStr] = useState<string>(
    position.sl !== null ? position.sl.toFixed(quote.digits) : ''
  );
  const [tpStr, setTpStr] = useState<string>(
    position.tp !== null ? position.tp.toFixed(quote.digits) : ''
  );

  const closePrice = position.side === 'buy' ? quote.bid : quote.ask;
  const liveProfit = calculateProfitUSD(
    quote,
    position.side,
    position.volume,
    position.openPrice,
    closePrice
  );
  const point = Math.pow(10, -quote.digits);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[16px] font-semibold text-slate-900">
                {position.symbol}
              </span>
              <span
                className={`text-[14px] font-medium ${
                  position.side === 'buy' ? 'text-[#1570ef]' : 'text-[#dc2626]'
                }`}
              >
                {position.side} {position.volume.toFixed(2)}
              </span>
            </div>
            <div className="text-[12px] text-slate-500 tabular-nums">
              #{position.ticket} · {position.openPrice.toFixed(quote.digits)} →{' '}
              {closePrice.toFixed(quote.digits)}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* SL / TP Modify Section */}
          <div className="grid grid-cols-2 gap-3">
            <div className="border-b-2 border-[#dc2626]/70 pb-1.5">
              <div className="text-[11px] font-medium text-slate-500 mb-1">SL</div>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    const base = slStr ? parseFloat(slStr) : closePrice;
                    setSlStr((base - 20 * point).toFixed(quote.digits));
                  }}
                  className="w-8 h-8 flex items-center justify-center text-[#1570ef] hover:bg-blue-50 rounded"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  value={slStr}
                  onChange={(e) => setSlStr(e.target.value)}
                  placeholder="Not set"
                  className="w-full text-center text-[14px] font-medium tabular-nums focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const base = slStr ? parseFloat(slStr) : closePrice;
                    setSlStr((base + 20 * point).toFixed(quote.digits));
                  }}
                  className="w-8 h-8 flex items-center justify-center text-[#1570ef] hover:bg-blue-50 rounded"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="border-b-2 border-[#16a34a]/70 pb-1.5">
              <div className="text-[11px] font-medium text-slate-500 mb-1">TP</div>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    const base = tpStr ? parseFloat(tpStr) : closePrice;
                    setTpStr((base - 20 * point).toFixed(quote.digits));
                  }}
                  className="w-8 h-8 flex items-center justify-center text-[#1570ef] hover:bg-blue-50 rounded"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="text"
                  value={tpStr}
                  onChange={(e) => setTpStr(e.target.value)}
                  placeholder="Not set"
                  className="w-full text-center text-[14px] font-medium tabular-nums focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const base = tpStr ? parseFloat(tpStr) : closePrice;
                    setTpStr((base + 20 * point).toFixed(quote.digits));
                  }}
                  className="w-8 h-8 flex items-center justify-center text-[#1570ef] hover:bg-blue-50 rounded"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => {
                const sl = slStr.trim() ? parseFloat(slStr) : null;
                const tp = tpStr.trim() ? parseFloat(tpStr) : null;
                onModifyPosition(
                  position.id,
                  sl !== null && !Number.isNaN(sl) ? sl : null,
                  tp !== null && !Number.isNaN(tp) ? tp : null
                );
                onClose();
              }}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-[14px] font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
            >
              Modify
            </button>
            <button
              type="button"
              onClick={() => {
                onViewChart(position.symbol);
                onClose();
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-[14px] font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
            >
              <BarChart2 className="w-4 h-4 text-[#1570ef]" />
              <span>Chart</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClosePosition(position.id);
              onClose();
            }}
            className="w-full py-3.5 rounded-xl bg-[#f59e0b] hover:bg-[#d97706] text-white font-semibold text-[14px] tracking-wide transition-colors tabular-nums"
          >
            CLOSE WITH {liveProfit >= 0 ? 'PROFIT' : 'LOSS'} ({liveProfit.toFixed(2)} USD)
          </button>
        </div>
      </div>
    </div>
  );
}
