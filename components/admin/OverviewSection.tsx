'use client';

import React from 'react';
import { ArrowUpRight, CheckCircle2, Clock, Server, Users, Wallet } from 'lucide-react';
import { AdminDashboardData, AdminSection } from '@/types/admin';

interface OverviewSectionProps {
  data: AdminDashboardData;
  onNavigate: (section: AdminSection) => void;
}

function formatUSD(val: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(val);
}

function formatCompactUSD(val: number): string {
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(2)}M`;
  if (val >= 1_000) return `$${(val / 1_000).toFixed(1)}K`;
  return `$${val.toFixed(0)}`;
}

export function OverviewSection({ data, onNavigate }: OverviewSectionProps) {
  const totalEquity = data.users.reduce((acc, u) => acc + u.equity, 0);
  const activeUsers = data.users.filter((u) => u.status === 'active').length;
  const realCount = data.users.filter((u) => u.accountMode === 'Real').length;
  const demoCount = data.users.filter((u) => u.accountMode === 'Demo').length;
  const monthlyGatewayVolume = data.gateways.reduce((acc, g) => acc + g.monthlyVolume, 0);
  const enabledGateways = data.gateways.filter((g) => g.enabled).length;
  const onlineBrokers = data.brokers.filter((b) => b.status === 'online').length;
  const totalBrokerAccounts = data.brokers.reduce((acc, b) => acc + b.activeAccounts, 0);

  const maxDeposit = Math.max(...data.volumeSeries.map((p) => p.deposits), 1);

  return (
    <div className="space-y-6">
      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Client Equity Under Management</span>
            <Wallet className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
            {formatUSD(totalEquity)}
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            Across {data.users.length} monitored accounts
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Active Trader Accounts</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
            {activeUsers} <span className="text-sm font-normal text-slate-400">/ {data.users.length}</span>
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {realCount} Real · {demoCount} Demo
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Monthly Gateway Volume</span>
            <ArrowUpRight className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
            {formatCompactUSD(monthlyGatewayVolume)}
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {enabledGateways} of {data.gateways.length} gateways enabled
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Broker Execution Nodes</span>
            <Server className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900 font-mono tabular-nums">
            {onlineBrokers} <span className="text-sm font-normal text-slate-400">/ {data.brokers.length} online</span>
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {totalBrokerAccounts.toLocaleString()} connected terminals
          </div>
        </div>
      </div>

      {/* Main Analytics + Operational Snapshot */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-6">
        {/* 7-Day Net Cashflow Chart */}
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                7-Day Cashflow &amp; Clearing Volume
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Daily client deposits vs. withdrawals across active payment rails
              </p>
            </div>
            <div className="flex items-center gap-5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#1D4ED8]" aria-hidden="true" />
                Deposits
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-slate-300" aria-hidden="true" />
                Withdrawals
              </span>
            </div>
          </div>

          <div className="mt-6 h-[240px] flex items-end justify-between gap-3 sm:gap-5 px-1">
            {data.volumeSeries.map((pt) => {
              const depHeight = Math.max(12, Math.round((pt.deposits / maxDeposit) * 175));
              const wdHeight = Math.max(8, Math.round((pt.withdrawals / maxDeposit) * 175));
              return (
                <div key={pt.label} className="flex-1 flex flex-col items-center gap-2 min-w-0">
                  <div className="text-[11px] font-mono tabular-nums text-slate-500 truncate">
                    {formatCompactUSD(pt.deposits)}
                  </div>
                  <div className="w-full max-w-[44px] h-[180px] flex items-end justify-center gap-1.5">
                    <div
                      className="w-1/2 bg-[#1D4ED8] rounded-t-sm transition-all"
                      style={{ height: `${depHeight}px` }}
                      title={`Deposits: ${formatUSD(pt.deposits)}`}
                    />
                    <div
                      className="w-1/2 bg-slate-300 rounded-t-sm transition-all"
                      style={{ height: `${wdHeight}px` }}
                      title={`Withdrawals: ${formatUSD(pt.withdrawals)}`}
                    />
                  </div>
                  <div className="text-xs text-slate-500 whitespace-nowrap">{pt.label}</div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Broker Nodes Summary */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Broker Server Fleet</h2>
                <p className="text-xs text-slate-500 mt-0.5">Live MT5 routing status</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('brokers')}
                className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap"
              >
                Manage servers
              </button>
            </div>

            <div className="divide-y divide-slate-100 mt-2">
              {data.brokers.map((brk) => (
                <div key={brk.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">{brk.name}</div>
                    <div className="text-xs text-slate-500 truncate">
                      {brk.region} · {brk.executionType} · {brk.maxLeverage}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div
                      className={`inline-flex items-center gap-1 text-xs font-medium ${
                        brk.status === 'online'
                          ? 'text-emerald-700'
                          : brk.status === 'maintenance'
                          ? 'text-amber-700'
                          : 'text-red-700'
                      }`}
                    >
                      {brk.status === 'online' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      <span className="capitalize">{brk.status}</span>
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-slate-500">
                      {brk.activeAccounts.toLocaleString()} accts
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 mt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Margin Call / Stop Out</span>
            <span className="font-mono tabular-nums font-medium text-slate-800">
              {data.settings.marginCallLevel}% / {data.settings.stopOutLevel}%
            </span>
          </div>
        </section>
      </div>

      {/* Recent Operations Log */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Recent Operations Ledger</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Latest administrative changes across accounts, gateways, and servers
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('users')}
            className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap"
          >
            View all traders
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-medium text-slate-500 bg-slate-50/70">
                <th className="py-2.5 px-6">Action</th>
                <th className="py-2.5 px-4">Target</th>
                <th className="py-2.5 px-4">Actor</th>
                <th className="py-2.5 px-6 text-right">Timestamp (UTC)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {data.activity.slice(0, 8).map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-6 font-medium text-slate-900">{item.action}</td>
                  <td className="py-3 px-4 text-slate-600">{item.target}</td>
                  <td className="py-3 px-4 text-slate-500">{item.actor}</td>
                  <td className="py-3 px-6 text-right font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap">
                    {item.timestamp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
