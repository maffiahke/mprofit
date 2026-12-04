'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, CreditCard, PauseCircle, Plus, SlidersHorizontal, X } from 'lucide-react';
import { GatewayCategory, PaymentGateway } from '@/types/admin';

interface GatewaysSectionProps {
  gateways: PaymentGateway[];
  busy: boolean;
  onAction: (action: string, payload: Record<string, unknown>) => Promise<void>;
}

const CATEGORIES: ('All' | GatewayCategory)[] = [
  'All',
  'Card',
  'Crypto',
  'Bank Wire',
  'Mobile Money',
  'E-Wallet',
];

export function GatewaysSection({ gateways, busy, onAction }: GatewaysSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState<'All' | GatewayCategory>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingGateway, setEditingGateway] = useState<PaymentGateway | null>(null);

  // Add gateway state
  const [newName, setNewName] = useState('');
  const [newProvider, setNewProvider] = useState('');
  const [newCategory, setNewCategory] = useState<GatewayCategory>('Card');
  const [newCurrencies, setNewCurrencies] = useState('USD, EUR');
  const [newMin, setNewMin] = useState('10');
  const [newMax, setNewMax] = useState('25000');
  const [newFee, setNewFee] = useState('1.5');
  const [newEndpoint, setNewEndpoint] = useState('https://api.provider.com/v1/checkout');
  const [newApiKey, setNewApiKey] = useState('');
  const [newMode, setNewMode] = useState<'live' | 'sandbox'>('live');

  // Edit gateway state
  const [editMin, setEditMin] = useState('10');
  const [editMax, setEditMax] = useState('25000');
  const [editFee, setEditFee] = useState('1.5');
  const [editMode, setEditMode] = useState<'live' | 'sandbox'>('live');
  const [editEndpoint, setEditEndpoint] = useState('');
  const [editApiKey, setEditApiKey] = useState('');

  const visibleGateways = useMemo(() => {
    if (categoryFilter === 'All') return gateways;
    return gateways.filter((g) => g.category === categoryFilter);
  }, [gateways, categoryFilter]);

  const openEdit = (gw: PaymentGateway) => {
    setEditingGateway(gw);
    setEditMin(String(gw.minDeposit));
    setEditMax(String(gw.maxDeposit));
    setEditFee(String(gw.feePercent));
    setEditMode(gw.mode);
    setEditEndpoint(gw.endpointUrl);
    setEditApiKey('');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAction('createGateway', {
      name: newName,
      provider: newProvider,
      category: newCategory,
      currencies: newCurrencies,
      minDeposit: parseFloat(newMin) || 10,
      maxDeposit: parseFloat(newMax) || 25000,
      feePercent: parseFloat(newFee) || 0,
      endpointUrl: newEndpoint,
      apiKey: newApiKey,
      mode: newMode,
    });
    setNewName('');
    setNewProvider('');
    setNewApiKey('');
    setShowAddModal(false);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGateway) return;
    await onAction('updateGateway', {
      id: editingGateway.id,
      minDeposit: parseFloat(editMin) || 10,
      maxDeposit: parseFloat(editMax) || 10000,
      feePercent: parseFloat(editFee) || 0,
      mode: editMode,
      endpointUrl: editEndpoint,
      apiKey: editApiKey || undefined,
    });
    setEditingGateway(null);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="h-10 px-4 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Payment Gateway</span>
        </button>
      </div>

      {/* Gateway Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-5">Gateway</th>
                <th className="py-3 px-4">Rails &amp; Currencies</th>
                <th className="py-3 px-4">Limits (USD)</th>
                <th className="py-3 px-4 text-right">Fee %</th>
                <th className="py-3 px-4 text-right">30d Volume</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {visibleGateways.map((gw) => (
                <tr key={gw.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-2.5">
                      <CreditCard className="w-4 h-4 text-slate-400 shrink-0" />
                      <div>
                        <div className="font-medium text-slate-900">{gw.name}</div>
                        <div className="text-xs text-slate-500 font-mono">
                          {gw.provider} · {gw.maskedKey}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="text-slate-800">{gw.category}</div>
                    <div className="text-xs text-slate-500">
                      {gw.currencies.join(', ')} · {gw.settlementTime}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-700 whitespace-nowrap">
                    ${gw.minDeposit.toLocaleString()} – ${gw.maxDeposit.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800">
                    {gw.feePercent.toFixed(2)}%
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-slate-900 whitespace-nowrap">
                    ${gw.monthlyVolume.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {gw.enabled ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          Enabled · {gw.mode === 'live' ? 'Live' : 'Sandbox'}
                        </span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <PauseCircle className="w-3.5 h-3.5" />
                        <span>Disabled</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onAction('toggleGateway', { id: gw.id })}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          gw.enabled
                            ? 'border-slate-200 text-slate-700 hover:bg-slate-100'
                            : 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                        }`}
                      >
                        {gw.enabled ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(gw)}
                        className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                        aria-label={`Configure ${gw.name}`}
                        title="Configure Gateway"
                      >
                        <SlidersHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Gateway Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="w-full max-w-lg max-h-[88vh] overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Add Payment Gateway</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Gateway Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Paystack Africa"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Provider</label>
                  <input
                    type="text"
                    required
                    value={newProvider}
                    onChange={(e) => setNewProvider(e.target.value)}
                    placeholder="e.g. Paystack Ltd"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as GatewayCategory)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Currencies (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={newCurrencies}
                    onChange={(e) => setNewCurrencies(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Min Deposit (USD)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newMin}
                    onChange={(e) => setNewMin(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Max Deposit (USD)
                  </label>
                  <input
                    type="number"
                    min="10"
                    value={newMax}
                    onChange={(e) => setNewMax(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Fee (%)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.05"
                    value={newFee}
                    onChange={(e) => setNewFee(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Mode</label>
                  <select
                    value={newMode}
                    onChange={(e) => setNewMode(e.target.value as 'live' | 'sandbox')}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    <option value="live">Live Production</option>
                    <option value="sandbox">Sandbox Testing</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  API Endpoint URL
                </label>
                <input
                  type="url"
                  value={newEndpoint}
                  onChange={(e) => setNewEndpoint(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Public / Merchant Key (stored masked)
                </label>
                <input
                  type="password"
                  value={newApiKey}
                  onChange={(e) => setNewApiKey(e.target.value)}
                  placeholder="Optional merchant identifier"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
                >
                  Save Gateway
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Gateway Modal */}
      {editingGateway && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setEditingGateway(null)}
        >
          <div
            className="w-full max-w-md max-h-[88vh] overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">{editingGateway.name}</h3>
                <p className="text-xs text-slate-500">{editingGateway.provider}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingGateway(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Min Deposit (USD)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={editMin}
                    onChange={(e) => setEditMin(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Max Deposit (USD)
                  </label>
                  <input
                    type="number"
                    min="10"
                    value={editMax}
                    onChange={(e) => setEditMax(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Fee (%)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.05"
                    value={editFee}
                    onChange={(e) => setEditFee(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Mode</label>
                  <select
                    value={editMode}
                    onChange={(e) => setEditMode(e.target.value as 'live' | 'sandbox')}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1D4ED8]"
                  >
                    <option value="live">Live</option>
                    <option value="sandbox">Sandbox</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Endpoint URL
                </label>
                <input
                  type="url"
                  value={editEndpoint}
                  onChange={(e) => setEditEndpoint(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Rotate Key ({editingGateway.maskedKey})
                </label>
                <input
                  type="password"
                  value={editApiKey}
                  onChange={(e) => setEditApiKey(e.target.value)}
                  placeholder="Leave blank to keep existing key"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#1D4ED8]"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingGateway(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-lg bg-[#0F172A] text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
                >
                  Update Gateway
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
