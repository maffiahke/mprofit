'use client';

import React from 'react';
import { CurrencyCode } from '@/types/trading';

function FlagSVG({ code }: { code: CurrencyCode }) {
  switch (code) {
    case 'AUD':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <rect width="32" height="32" fill="#012169" />
          {/* Union Jack top-left */}
          <path d="M0 0 L16 0 L16 16 L0 16 Z" fill="#012169" />
          <path d="M0 0 L16 16 M16 0 L0 16" stroke="#ffffff" strokeWidth="2.8" />
          <path d="M0 0 L16 16 M16 0 L0 16" stroke="#C8102E" strokeWidth="1.2" />
          <path d="M8 0 V16 M0 8 H16" stroke="#ffffff" strokeWidth="4" />
          <path d="M8 0 V16 M0 8 H16" stroke="#C8102E" strokeWidth="2.2" />
          {/* Southern Cross stars */}
          <circle cx="24" cy="9" r="1.4" fill="#ffffff" />
          <circle cx="20" cy="14" r="1.2" fill="#ffffff" />
          <circle cx="27" cy="15" r="1.2" fill="#ffffff" />
          <circle cx="23.5" cy="22" r="1.5" fill="#ffffff" />
          <circle cx="8" cy="23.5" r="2.1" fill="#ffffff" />
        </svg>
      );
    case 'CAD':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <rect width="32" height="32" fill="#ffffff" />
          <rect x="0" y="0" width="8.5" height="32" fill="#D80621" />
          <rect x="23.5" y="0" width="8.5" height="32" fill="#D80621" />
          {/* Stylized maple leaf */}
          <path
            d="M16 7 L17.6 11.4 L21 10.6 L19.2 14 L22.2 15.5 L19.5 17.5 L20.2 20 L16.7 19.2 L16.7 24.5 H15.3 V19.2 L11.8 20 L12.5 17.5 L9.8 15.5 L12.8 14 L11 10.6 L14.4 11.4 Z"
            fill="#D80621"
          />
        </svg>
      );
    case 'CHF':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <rect width="32" height="32" fill="#DA291C" />
          <rect x="13" y="7" width="6" height="18" rx="0.5" fill="#ffffff" />
          <rect x="7" y="13" width="18" height="6" rx="0.5" fill="#ffffff" />
        </svg>
      );
    case 'JPY':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <rect width="32" height="32" fill="#F4F5F7" />
          <circle cx="16" cy="16" r="7.5" fill="#BC002D" />
        </svg>
      );
    case 'NZD':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <rect width="32" height="32" fill="#012169" />
          <path d="M0 0 L15 0 L15 15 L0 15 Z" fill="#012169" />
          <path d="M0 0 L15 15 M15 0 L0 15" stroke="#ffffff" strokeWidth="2.4" />
          <path d="M7.5 0 V15 M0 7.5 H15" stroke="#ffffff" strokeWidth="3.6" />
          <path d="M7.5 0 V15 M0 7.5 H15" stroke="#C8102E" strokeWidth="2" />
          {/* Red stars with white border */}
          <circle cx="23" cy="9" r="1.6" fill="#C8102E" stroke="#ffffff" strokeWidth="0.7" />
          <circle cx="19.5" cy="15" r="1.5" fill="#C8102E" stroke="#ffffff" strokeWidth="0.7" />
          <circle cx="26.5" cy="15" r="1.5" fill="#C8102E" stroke="#ffffff" strokeWidth="0.7" />
          <circle cx="23" cy="23" r="1.8" fill="#C8102E" stroke="#ffffff" strokeWidth="0.7" />
        </svg>
      );
    case 'USD':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <rect width="32" height="32" fill="#ffffff" />
          <rect y="0" width="32" height="3" fill="#B22234" />
          <rect y="6" width="32" height="3" fill="#B22234" />
          <rect y="12" width="32" height="3" fill="#B22234" />
          <rect y="18" width="32" height="3" fill="#B22234" />
          <rect y="24" width="32" height="3" fill="#B22234" />
          <rect y="30" width="32" height="2" fill="#B22234" />
          <rect x="0" y="0" width="16" height="17" fill="#3C3B6E" />
          <circle cx="4.5" cy="4.5" r="1" fill="#ffffff" />
          <circle cx="10.5" cy="4.5" r="1" fill="#ffffff" />
          <circle cx="7.5" cy="8.5" r="1" fill="#ffffff" />
          <circle cx="4.5" cy="12.5" r="1" fill="#ffffff" />
          <circle cx="10.5" cy="12.5" r="1" fill="#ffffff" />
        </svg>
      );
    case 'EUR':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <rect width="32" height="32" fill="#003399" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = 16 + Math.cos(rad) * 9;
            const cy = 16 + Math.sin(rad) * 9;
            return <circle key={deg} cx={cx} cy={cy} r="1.4" fill="#FFCC00" />;
          })}
        </svg>
      );
    case 'GBP':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <rect width="32" height="32" fill="#012169" />
          <path d="M0 0 L32 32 M32 0 L0 32" stroke="#ffffff" strokeWidth="5" />
          <path d="M0 0 L32 32 M32 0 L0 32" stroke="#C8102E" strokeWidth="2.4" />
          <path d="M16 0 V32 M0 16 H32" stroke="#ffffff" strokeWidth="7" />
          <path d="M16 0 V32 M0 16 H32" stroke="#C8102E" strokeWidth="4" />
        </svg>
      );
    case 'XAU':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <defs>
            <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="50%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
          </defs>
          <rect width="32" height="32" fill="url(#goldGrad)" />
          <text
            x="16"
            y="20"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="#ffffff"
          >
            Au
          </text>
        </svg>
      );
    default: {
      const upper = String(code).toUpperCase();
      const label = upper.slice(0, upper.length <= 3 ? 3 : 2);
      const palette = [
        'bg-[#1976d2] text-white',
        'bg-[#0f766e] text-white',
        'bg-[#b45309] text-white',
        'bg-[#4338ca] text-white',
        'bg-[#be123c] text-white',
        'bg-[#334155] text-white',
        'bg-[#047857] text-white',
        'bg-[#6d28d9] text-white',
      ];
      let hash = 0;
      for (let i = 0; i < upper.length; i++) {
        hash = (hash * 31 + upper.charCodeAt(i)) % palette.length;
      }
      const colorClass =
        upper === 'BTC'
          ? 'bg-[#f7931a] text-white'
          : upper === 'ETH'
          ? 'bg-[#627eea] text-white'
          : upper === 'XAG'
          ? 'bg-gradient-to-br from-slate-300 via-slate-500 to-slate-700 text-white'
          : upper === 'WTI' || upper === 'BRN' || upper === 'NG'
          ? 'bg-slate-900 text-amber-300'
          : palette[hash];
      return (
        <span
          className={`w-full h-full flex items-center justify-center font-bold tracking-tighter select-none ${
            label.length >= 3 ? 'text-[7.5px]' : 'text-[8.5px]'
          } ${colorClass}`}
        >
          {label}
        </span>
      );
    }
  }
}

export function CurrencyFlags({
  base,
  quote,
  size = 'md',
}: {
  base: CurrencyCode;
  quote: CurrencyCode;
  size?: 'sm' | 'md';
}) {
  const outer = size === 'sm' ? 'w-7 h-7' : 'w-9 h-9';
  const circle = size === 'sm' ? 'w-[18px] h-[18px]' : 'w-[23px] h-[23px]';

  return (
    <div className={`relative shrink-0 ${outer}`} aria-hidden="true">
      <div
        className={`absolute top-0 left-0 ${circle} rounded-full overflow-hidden ring-1 ring-black/10 bg-slate-100`}
      >
        <FlagSVG code={base} />
      </div>
      <div
        className={`absolute bottom-0 right-0 ${circle} rounded-full overflow-hidden ring-[1.5px] ring-white shadow-xs bg-slate-100`}
      >
        <FlagSVG code={quote} />
      </div>
    </div>
  );
}
