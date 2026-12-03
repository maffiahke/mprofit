'use client';

import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { SymbolCategory, SymbolQuote } from '@/types/trading';
import { calculateMarginUSD } from '@/lib/market-data';

interface SymbolPropertiesViewProps {
  quote: SymbolQuote;
  onBack: () => void;
}

function getCategoryMeta(category: SymbolCategory) {
  switch (category) {
    case 'Crypto M':
      return {
        exchange: 'CRYPTO',
        sector: 'Cryptocurrency',
        calculation: 'CFD-Leverage',
        is24x7: true,
      };
    case 'US Shares M':
      return {
        exchange: 'US Equities',
        sector: 'Technology / Equities',
        calculation: 'CFD-Leverage',
        is24x7: false,
      };
    case 'EU Shares M':
      return {
        exchange: 'EU Equities',
        sector: 'European Equities',
        calculation: 'CFD-Leverage',
        is24x7: false,
      };
    case 'Indices M':
      return {
        exchange: 'INDEX',
        sector: 'Indices',
        calculation: 'CFD',
        is24x7: false,
      };
    case 'Metals M':
      return {
        exchange: 'XCCY',
        sector: 'Metals',
        calculation: 'Forex',
        is24x7: false,
      };
    case 'OIL M':
      return {
        exchange: 'OTC',
        sector: 'Energy',
        calculation: 'CFD',
        is24x7: false,
      };
    case 'Synthetic algorithmic indices M':
    case 'Synthetic basket indices M':
      return {
        exchange: 'SYNTH',
        sector: 'Synthetic Indices',
        calculation: 'CFD',
        is24x7: true,
      };
    case 'Forex Exotic M':
    case 'Forex M':
    default:
      return {
        exchange: 'XCCY',
        sector: 'Currency',
        calculation: 'Forex',
        is24x7: false,
      };
  }
}

export function SymbolPropertiesView({ quote, onBack }: SymbolPropertiesViewProps) {
  const [showUsdPerLot, setShowUsdPerLot] = useState(true);

  const meta = getCategoryMeta(quote.category);
  const usdMarginPerLot = calculateMarginUSD(quote, 1, 3000).toFixed(2);
  const marginDisplay = showUsdPerLot ? `~${usdMarginPerLot} / ~${usdMarginPerLot}` : '1.00 / 1.00';

  const propertyRows: { label: string; value: string }[] = [
    { label: 'Exchange', value: meta.exchange },
    { label: 'Sector', value: meta.sector },
    { label: 'Digits', value: String(quote.digits) },
    { label: 'Contract size', value: String(quote.contractSize) },
    { label: 'Spread', value: 'Floating' },
    { label: 'Stop levels', value: '0' },
    { label: 'Margin currency', value: String(quote.base) },
    { label: 'Profit currency', value: String(quote.quote) },
    { label: 'Calculation', value: meta.calculation },
    { label: 'Hedged margin', value: String(quote.contractSize) },
    { label: 'Trade', value: 'Full access' },
    { label: 'Chart mode', value: 'By bid price' },
    { label: 'Execution', value: 'Market Execution' },
    { label: 'GTC mode', value: 'Good till cancelled' },
    { label: 'Fill policy', value: 'Fill or Kill' },
    { label: 'Expiration', value: 'All' },
    { label: 'Orders', value: 'All' },
    { label: 'Minimal volume', value: '0.01' },
    { label: 'Maximal volume', value: '100' },
    { label: 'Volume step', value: '0.01' },
  ];

  const quoteSessions: { day: string; hours: string }[] = [
    { day: 'Sunday', hours: meta.is24x7 ? '00:00-24:00' : '' },
    { day: 'Monday', hours: '00:00-24:00' },
    { day: 'Tuesday', hours: '00:00-24:00' },
    { day: 'Wednesday', hours: '00:00-24:00' },
    { day: 'Thursday', hours: '00:00-24:00' },
    { day: 'Friday', hours: meta.is24x7 ? '00:00-24:00' : '00:00-23:58' },
    { day: 'Saturday', hours: meta.is24x7 ? '00:00-24:00' : '' },
  ];

  const tradeSessions: { day: string; hours: string }[] = [
    { day: 'Sunday', hours: meta.is24x7 ? '00:00-24:00' : '' },
    { day: 'Monday', hours: meta.is24x7 ? '00:00-24:00' : '00:02-24:00' },
    { day: 'Tuesday', hours: '00:00-24:00' },
    { day: 'Wednesday', hours: '00:00-24:00' },
    { day: 'Thursday', hours: '00:00-24:00' },
    { day: 'Friday', hours: meta.is24x7 ? '00:00-24:00' : '00:00-23:58' },
    { day: 'Saturday', hours: meta.is24x7 ? '00:00-24:00' : '' },
  ];

  return (
    <div className="flex flex-col h-full bg-white select-none">
      {/* Top App Bar */}
      <header className="sticky top-0 z-20 h-14 px-2 flex items-center gap-3 bg-white shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 active:bg-slate-200 transition-colors text-[#111827] cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-6 h-6 stroke-[1.9]" />
        </button>
        <div className="min-w-0">
          <h1 className="text-[19px] font-medium text-[#111827] leading-tight truncate">
            {quote.symbol}
          </h1>
          <p className="text-[13.5px] text-[#6b7280] leading-tight truncate mt-0.5">
            {quote.description}
          </p>
        </div>
      </header>

      {/* Scrollable Properties Ledger */}
      <div className="flex-1 overflow-y-auto pb-8">
        {/* PROPERTIES Section */}
        <section>
          <div className="px-4 pt-3 pb-2 border-b border-[#e5e7eb]">
            <h2 className="font-condensed text-[15px] font-bold tracking-tight text-[#111827] uppercase">
              PROPERTIES
            </h2>
          </div>
          <div className="py-1">
            {propertyRows.map((row) => (
              <div
                key={row.label}
                className="pl-7 pr-4 py-[11px] flex items-center justify-between gap-4 text-[16px] leading-snug"
              >
                <span className="text-[#111827] font-normal">{row.label}</span>
                <span className="text-[#111827] font-normal tabular-nums text-right">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* MARGIN RATE: INITIAL / MAINTENANCE Section */}
        <section className="mt-2">
          <div className="px-4 pt-3 pb-2 border-b border-[#e5e7eb]">
            <h2 className="font-condensed text-[15px] font-bold tracking-tight text-[#111827] uppercase">
              MARGIN RATE: INITIAL / MAINTENANCE
            </h2>
          </div>
          <div className="py-1">
            <div className="pl-7 pr-4 py-3 flex items-center justify-between gap-4">
              <span className="text-[16px] text-[#111827]">
                Show values in USD per lot
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={showUsdPerLot}
                onClick={() => setShowUsdPerLot((v) => !v)}
                className="relative inline-flex items-center w-[42px] h-[22px] shrink-0 cursor-pointer focus:outline-none"
                aria-label="Show values in USD per lot"
              >
                <span
                  className={`w-[36px] h-[14px] rounded-full transition-colors mx-auto ${
                    showUsdPerLot ? 'bg-[#a8c7fa]' : 'bg-[#d1d5db]'
                  }`}
                />
                <span
                  className={`absolute top-1/2 -translate-y-1/2 w-[20px] h-[20px] rounded-full shadow-md transition-transform ${
                    showUsdPerLot
                      ? 'translate-x-[20px] bg-[#1a73e8]'
                      : 'translate-x-[1px] bg-white border border-slate-200'
                  }`}
                />
              </button>
            </div>

            <div className="pl-7 pr-4 py-[11px] flex items-center justify-between gap-4 text-[16px]">
              <span className="text-[#111827]">Type</span>
              <span className="text-[#111827] text-right">Notional value</span>
            </div>

            <div className="ml-7 border-l-2 border-[#e5e7eb] pl-3 pr-4 my-1">
              <div className="py-[10px] flex items-center justify-between gap-4 text-[16px]">
                <span className="text-[#111827]">Market buy</span>
                <span className="text-[#111827] tabular-nums text-right">
                  {marginDisplay}
                </span>
              </div>
              <div className="py-[10px] flex items-center justify-between gap-4 text-[16px]">
                <span className="text-[#111827]">Market sell</span>
                <span className="text-[#111827] tabular-nums text-right">
                  {marginDisplay}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* QUOTES SESSIONS Section */}
        <section className="mt-2">
          <div className="px-4 pt-3 pb-2 border-b border-[#e5e7eb]">
            <h2 className="font-condensed text-[15px] font-bold tracking-tight text-[#111827] uppercase">
              QUOTES SESSIONS
            </h2>
          </div>
          <div className="py-1">
            {quoteSessions.map((row) => (
              <div
                key={`qs-${row.day}`}
                className="pl-7 pr-4 py-[11px] flex items-center justify-between gap-4 text-[16px]"
              >
                <span className="text-[#111827]">{row.day}</span>
                <span className="text-[#111827] tabular-nums text-right">
                  {row.hours}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* TRADES SESSIONS Section */}
        <section className="mt-2">
          <div className="px-4 pt-3 pb-2 border-b border-[#e5e7eb]">
            <h2 className="font-condensed text-[15px] font-bold tracking-tight text-[#111827] uppercase">
              TRADES SESSIONS
            </h2>
          </div>
          <div className="py-1">
            {tradeSessions.map((row) => (
              <div
                key={`ts-${row.day}`}
                className="pl-7 pr-4 py-[11px] flex items-center justify-between gap-4 text-[16px]"
              >
                <span className="text-[#111827]">{row.day}</span>
                <span className="text-[#111827] tabular-nums text-right">
                  {row.hours}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
