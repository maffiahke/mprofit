'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Server,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { AdminDashboardData, AdminSection } from '@/types/admin';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import { OverviewSection } from '@/components/admin/OverviewSection';
import { UsersSection } from '@/components/admin/UsersSection';
import { GatewaysSection } from '@/components/admin/GatewaysSection';
import { BrokersSection } from '@/components/admin/BrokersSection';
import { SettingsSection } from '@/components/admin/SettingsSection';

const NAV_ITEMS: {
  id: AdminSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users Management', icon: Users },
  { id: 'gateways', label: 'Payment Gateways', icon: CreditCard },
  { id: 'brokers', label: 'Brokers Management', icon: Server },
  { id: 'settings', label: 'Admin Settings', icon: Settings },
];

export function AdminDashboard() {
  const router = useRouter();
  const { token, admin, logout } = useAdminAuth();

  const [section, setSection] = useState<AdminSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetch('/api/admin/data', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          logout();
          router.replace('/admin/login');
          return;
        }
        if (!res.ok) {
          setError('Failed to load brokerage operations data.');
          return;
        }
        const json = (await res.json()) as AdminDashboardData;
        if (active) {
          setError(null);
          setData(json);
        }
      })
      .catch(() => {
        if (active) setError('Network error while loading dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, logout, router]);

  const handleAction = useCallback(
    async (action: string, payload: Record<string, unknown>) => {
      if (!token) return;
      setBusy(true);
      setError(null);
      try {
        const res = await fetch('/api/admin/data', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ action, payload }),
        });
        if (res.status === 401) {
          logout();
          router.replace('/admin/login');
          return;
        }
        const json = (await res.json()) as AdminDashboardData & { error?: string };
        if (!res.ok) {
          setError(json.error || 'Action could not be completed.');
          return;
        }
        setData(json);
      } catch {
        setError('Network error while saving changes.');
      } finally {
        setBusy(false);
      }
    },
    [token, logout, router]
  );

  const handleSignOut = () => {
    logout();
    router.replace('/admin/login');
  };

  const activeNav = NAV_ITEMS.find((n) => n.id === section) || NAV_ITEMS[0];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F172A] text-slate-200">
      {/* Brand Wordmark */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-md bg-[#1D4ED8] flex items-center justify-center text-white font-bold text-xs tracking-tight shrink-0">
            JM
          </div>
          <span className="text-sm font-semibold tracking-tight text-white whitespace-nowrap truncate">
            JustMarkets Admin
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-white"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSection(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full px-3.5 h-10 rounded-lg flex items-center gap-3 text-sm font-medium transition-colors text-left whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Account & Terminal Link */}
      <div className="p-4 border-t border-slate-800 space-y-2 shrink-0">
        <div className="px-2 py-1">
          <div className="text-xs font-medium text-white truncate">
            {admin?.name || 'Administrator'}
          </div>
          <div className="text-[11px] text-slate-400 truncate">
            {admin?.email || 'admin@justmarkets-terminal.com'}
          </div>
        </div>

        <Link
          href="/"
          className="w-full px-3 h-9 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white flex items-center justify-between transition-colors"
        >
          <span>Open Trading Terminal</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          className="w-full px-3 h-9 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sidebar (260px) */}
      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-[260px] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb left, clean actions right */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 flex items-center gap-2 truncate">
              <span className="hidden sm:inline">Operations</span>
              <span className="hidden sm:inline text-slate-300">/</span>
              <h1 className="font-semibold text-slate-900 truncate">{activeNav.label}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 hidden sm:inline-flex items-center gap-1.5"
            >
              <span>Trading Terminal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3.5 py-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto">
          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center justify-between"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="text-red-500 hover:text-red-700"
              >
                Dismiss
              </button>
            </div>
          )}

          {loading || !data ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-[116px] bg-white border border-slate-200 rounded-xl animate-pulse"
                  />
                ))}
              </div>
              <div className="h-[320px] bg-white border border-slate-200 rounded-xl animate-pulse" />
            </div>
          ) : (
            <>
              {section === 'overview' && (
                <OverviewSection data={data} onNavigate={setSection} />
              )}
              {section === 'users' && (
                <UsersSection
                  users={data.users}
                  brokers={data.brokers}
                  busy={busy}
                  onAction={handleAction}
                />
              )}
              {section === 'gateways' && (
                <GatewaysSection
                  gateways={data.gateways}
                  busy={busy}
                  onAction={handleAction}
                />
              )}
              {section === 'brokers' && (
                <BrokersSection
                  brokers={data.brokers}
                  users={data.users}
                  busy={busy}
                  onAction={handleAction}
                />
              )}
              {section === 'settings' && (
                <SettingsSection
                  settings={data.settings}
                  busy={busy}
                  onAction={handleAction}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
