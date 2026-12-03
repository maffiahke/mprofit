'use client';

import React from 'react';
import { Channel } from '@/types/trading';

export function ChannelAvatar({
  variant,
  name,
}: {
  variant: Channel['avatarVariant'];
  name: string;
}) {
  switch (variant) {
    case 'mql5':
      return (
        <div className="w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center relative shrink-0 overflow-hidden">
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="#2563eb"
              strokeWidth="3"
              strokeDasharray="10 6"
            />
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="#dc2626"
              strokeWidth="3"
              strokeDasharray="5 27"
              strokeDashoffset="4"
            />
            <text
              x="24"
              y="22"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="800"
              fill="#0f172a"
            >
              MQL5
            </text>
            <text
              x="24"
              y="32"
              textAnchor="middle"
              fontSize="6.5"
              fontWeight="700"
              fill="#475569"
            >
              EN
            </text>
          </svg>
        </div>
      );
    case 'scalping':
      return (
        <div
          aria-label={name}
          className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-950 via-emerald-800 to-slate-900 flex flex-col items-center justify-center shrink-0 ring-1 ring-emerald-500/30 text-center px-1"
        >
          <span className="text-[7px] font-bold tracking-tight text-emerald-300 leading-none">
            SECRET
          </span>
          <span className="text-[6.5px] font-semibold text-white leading-tight">
            SCALPER
          </span>
          <span className="text-[6px] text-emerald-400 leading-none">ROOM</span>
        </div>
      );
    case 'ai-scanner':
      return (
        <div
          aria-label={name}
          className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-950 via-cyan-950 to-slate-900 flex flex-col items-center justify-center shrink-0 ring-1 ring-cyan-400/50"
        >
          <div className="w-6 h-6 rounded-full border border-cyan-400 flex items-center justify-center">
            <span className="text-[10px] font-bold text-cyan-300">AI</span>
          </div>
          <span className="text-[5.5px] font-semibold tracking-wider text-cyan-200 mt-0.5">
            SCANNER
          </span>
        </div>
      );
    case 'ultra-sync':
      return (
        <div
          aria-label={name}
          className="w-12 h-12 rounded-full bg-gradient-to-b from-slate-950 via-blue-950 to-slate-900 flex flex-col items-center justify-center shrink-0 ring-1 ring-blue-500/40"
        >
          <span className="text-[13px] font-extrabold italic tracking-tighter text-sky-400 leading-none">
            US
          </span>
          <span className="text-[6px] font-bold text-emerald-400 tracking-wide mt-0.5">
            MT5
          </span>
        </div>
      );
    case 'phoenix':
      return (
        <div
          aria-label={name}
          className="w-12 h-12 rounded-full bg-gradient-to-br from-neutral-950 via-amber-950 to-neutral-900 flex flex-col items-center justify-center shrink-0 ring-1 ring-amber-500/40"
        >
          <span className="text-[7.5px] font-bold text-amber-400 leading-none">
            TRADE
          </span>
          <span className="text-[6.5px] font-bold text-white leading-tight">
            MANAGER
          </span>
          <span className="text-[6.5px] font-bold text-orange-400 leading-none">
            MT5
          </span>
        </div>
      );
    case 'multi-strategy':
      return (
        <div
          aria-label={name}
          className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-900 via-teal-950 to-slate-950 flex flex-col items-center justify-center shrink-0 ring-1 ring-teal-400/40 text-center"
        >
          <span className="text-[7px] font-bold text-emerald-300 leading-none">
            MULTI
          </span>
          <span className="text-[6px] font-semibold text-white leading-tight">
            STRATEGY
          </span>
          <span className="text-[5.5px] text-teal-300 leading-none">SCANNER</span>
        </div>
      );
    case 'prop-firm':
      return (
        <div
          aria-label={name}
          className="w-12 h-12 rounded-full bg-slate-950 flex flex-col items-center justify-center shrink-0 ring-1 ring-teal-500/40"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-teal-400" fill="none">
            <path
              d="M12 3L4 6.5V12C4 16.8 7.4 20.9 12 22C16.6 20.9 20 16.8 20 12V6.5L12 3Z"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <path
              d="M8.5 12.2L10.8 14.5L15.5 9.8"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[5.5px] font-bold text-slate-300 mt-0.5">
            PROP FIRM
          </span>
        </div>
      );
    case 'elite-circle':
      return (
        <div
          aria-label={name}
          className="w-12 h-12 rounded-full bg-gradient-to-br from-neutral-900 via-amber-900 to-neutral-950 flex flex-col items-center justify-center shrink-0 ring-1 ring-amber-400/70 text-center"
        >
          <span className="text-[7.5px] font-extrabold text-amber-300 tracking-wide leading-none">
            ELITE
          </span>
          <span className="text-[6.5px] font-bold text-amber-200 leading-tight">
            TRADE
          </span>
          <span className="text-[6px] font-semibold text-amber-400 leading-none">
            CIRCLE
          </span>
        </div>
      );
    case 'forecast':
      return (
        <div
          aria-label={name}
          className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden"
        >
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <line x1="6" y1="16" x2="42" y2="16" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2 2" />
            <line x1="6" y1="30" x2="42" y2="30" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2 2" />
            <path
              d="M6 34 L14 26 L20 29 L28 17 L35 21 L42 12"
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6 26 L16 32 L25 24 L34 27 L42 19"
              fill="none"
              stroke="#ef4444"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );
    case 'apollo':
      return (
        <div
          aria-label={name}
          className="w-12 h-12 rounded-full bg-neutral-950 flex items-center justify-center shrink-0 overflow-hidden border border-slate-200"
        >
          <svg viewBox="0 0 48 48" className="w-full h-full">
            <path d="M0 0 L24 24 L0 48 Z" fill="#dc2626" />
            <path d="M48 0 L24 24 L48 48 Z" fill="#dc2626" />
            <polygon points="24,10 34,34 14,34" fill="#ffffff" />
            <polygon points="24,18 29,31 19,31" fill="#0f172a" />
          </svg>
        </div>
      );
  }
}
