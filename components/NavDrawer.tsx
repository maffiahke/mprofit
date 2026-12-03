'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  HelpCircle,
  Info,
  Mail,
  Newspaper,
  Send,
  Settings,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { MainTab } from '@/types/trading';

interface NavDrawerProps {
  open: boolean;
  accountName: string;
  accountNumber: string;
  accountMode?: 'Real' | 'Demo';
  brokerServer?: string;
  activeTab: MainTab;
  onClose: () => void;
  onSelectTab: (tab: MainTab) => void;
  onManageAccounts: () => void;
}

type DrawerModal =
  | null
  | 'news'
  | 'mailbox'
  | 'journal'
  | 'settings'
  | 'calendar'
  | 'guide'
  | 'about';

const INITIAL_MAILBOX = [
  {
    id: 'mail-1',
    subject: 'Welcome to JustMarkets Demo Account #2002333507',
    sender: 'JustMarkets Support',
    time: '2026.12.02 08:31',
    body: 'Your MetaTrader 5 demo trading account (#2002333507) has been provisioned with 200.00 USD starting balance and 1:500 leverage on JustMarkets-Demo2.',
    unread: true,
  },
  {
    id: 'mail-2',
    subject: 'Market Update: RBA & BOC Cross Volatility',
    sender: 'JustMarkets Analytics',
    time: '2026.12.02 08:15',
    body: 'AUDCAD.m intraday spread remains tight ahead of commodity currency releases. Watch key M5 support around 0.94410.',
    unread: true,
  },
  {
    id: 'mail-3',
    subject: 'One-Click Trading Enabled on Chart Toolbar',
    sender: 'Trading Desk',
    time: '2026.12.02 07:45',
    body: 'You can toggle the instant SELL/BUY panel directly from the top-right icon on the Charts screen.',
    unread: true,
  },
  {
    id: 'mail-4',
    subject: 'Margin Requirements & Stop Out Policy',
    sender: 'Risk Management',
    time: '2026.12.01 19:20',
    body: 'Standard margin call level is 100% and stop out level is 20% for JustMarkets-Demo2 accounts.',
    unread: true,
  },
  {
    id: 'mail-5',
    subject: 'New Instruments Added: XAUUSD.m & Major Crosses',
    sender: 'JustMarkets Support',
    time: '2026.12.01 16:10',
    body: 'Use the + icon on the Quotes screen to add Gold (XAUUSD.m), EURUSD.m, GBPUSD.m, or USDJPY.m to your watchlist.',
    unread: true,
  },
  {
    id: 'mail-6',
    subject: 'Push Notifications & MQID Setup',
    sender: 'MetaQuotes',
    time: '2026.12.01 14:00',
    body: 'Your MetaQuotes ID (A48F29C1) is active in the Messages tab for desktop terminal alerts.',
    unread: true,
  },
  {
    id: 'mail-7',
    subject: 'Weekly Trading Schedule Notice',
    sender: 'Operations',
    time: '2026.12.01 11:30',
    body: 'All FX pairs trade 24/5 from Monday 00:00 to Friday 23:59 server time.',
    unread: true,
  },
  {
    id: 'mail-8',
    subject: 'Security Reminder: Account Credentials',
    sender: 'JustMarkets Security',
    time: '2026.12.01 09:00',
    body: 'Never share your master trading password. Investor password grants read-only access.',
    unread: true,
  },
];

const NEWS_ITEMS = [
  {
    id: 'n1',
    title: 'Australian Dollar edges lower against Canadian Dollar ahead of North American session',
    source: 'FXWire Pro',
    time: '11:18',
  },
  {
    id: 'n2',
    title: 'JPY crosses hold steady as US Treasury yields consolidate near 4.21%',
    source: 'MarketWatch Feed',
    time: '10:42',
  },
  {
    id: 'n3',
    title: 'Gold (XAU/USD) hovers near $2,642 resistance on quiet pre-NY liquidity',
    source: 'Commodities Desk',
    time: '09:55',
  },
  {
    id: 'n4',
    title: 'Swiss Franc firms modestly against Euro and British Pound in European morning trade',
    source: 'FXWire Pro',
    time: '08:30',
  },
];

const CALENDAR_EVENTS = [
  { time: '13:30', ccy: 'CAD', impact: 'High', event: 'Trade Balance (MoM)', forecast: '-0.8B' },
  { time: '14:45', ccy: 'USD', impact: 'Medium', event: 'S&P Global Services PMI', forecast: '55.4' },
  { time: '15:00', ccy: 'USD', impact: 'High', event: 'ISM Non-Manufacturing PMI', forecast: '55.6' },
  { time: '19:30', ccy: 'AUD', impact: 'High', event: 'RBA Governor Speech', forecast: '—' },
];

export function NavDrawer({
  open,
  accountName,
  accountNumber,
  accountMode = 'Demo',
  brokerServer,
  onClose,
  onSelectTab,
  onManageAccounts,
}: NavDrawerProps) {
  const [activeModal, setActiveModal] = useState<DrawerModal>(null);
  const [mailbox, setMailbox] = useState(INITIAL_MAILBOX);
  const [selectedMailId, setSelectedMailId] = useState<string | null>(null);
  const [chartSounds, setChartSounds] = useState(true);
  const [advancedQuotes, setAdvancedQuotes] = useState(true);

  if (!open && !activeModal) return null;

  const unreadCount = mailbox.filter((m) => m.unread).length;
  const selectedMail = mailbox.find((m) => m.id === selectedMailId) || null;

  const displayAccountNumber = accountNumber === '51948207' ? '2002333507' : accountNumber;

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/45" onClick={onClose} />
          <aside className="relative z-10 w-[84vw] max-w-[330px] bg-white h-full flex flex-col shadow-2xl overflow-hidden">
            {/* Top Account Header matching Screenshot */}
            <div className="relative pt-6 pb-4 px-5 border-b border-[#e5e7eb] bg-white shrink-0 overflow-hidden">
              {/* Diagonal Green Demo Ribbon (hidden for real accounts) */}
              {accountMode === 'Demo' && (
                <div className="absolute top-[11px] -right-[26px] w-[96px] rotate-45 bg-[#4caf50] text-white text-center text-[11.5px] font-medium py-[2px] shadow-2xs select-none pointer-events-none">
                  Demo
                </div>
              )}

              <div className="flex items-start gap-4">
                {/* JM Blue Square Avatar */}
                <div className="w-[46px] h-[46px] bg-[#1e73e8] rounded-[2px] flex items-center justify-center text-white font-normal text-[19px] tracking-tight shrink-0 mt-0.5">
                  {accountName.slice(0, 2).toUpperCase() || 'JM'}
                </div>

                {/* Account Info (click to open accounts view) */}
                <div
                  className="min-w-0 flex-1 pr-6 cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label="Open accounts view"
                  onClick={() => {
                    onClose();
                    onManageAccounts();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onClose();
                      onManageAccounts();
                    }
                  }}
                >
                  <div className="text-[17px] font-normal text-[#111827] leading-tight truncate hover:underline">
                    {accountName || 'Mwachala Jay'}
                  </div>
                  <div className="font-condensed text-[15px] font-normal text-[#757575] leading-tight truncate mt-0.5 hover:underline">
                    {displayAccountNumber} - {brokerServer || 'JustMarkets-Demo2'}
                  </div>

                  <div className="flex items-center gap-3 mt-3.5">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onManageAccounts();
                      }}
                      className="text-[14px] font-medium text-[#1976d2] hover:underline text-left cursor-pointer"
                    >
                      Manage accounts
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Menu List matching exact order & icons from Screenshot */}
            <nav className="flex-1 py-2 overflow-y-auto bg-white">
              <button
                type="button"
                onClick={() => {
                  onSelectTab('trade');
                  onClose();
                }}
                className="w-full px-5 h-[48px] flex items-center gap-6 hover:bg-slate-50 active:bg-slate-100 text-left transition-colors"
              >
                <TrendingUp className="w-[22px] h-[22px] text-[#5f6368] stroke-[1.9] shrink-0" />
                <span className="text-[15.5px] font-medium text-[#111827]">Trade</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  setActiveModal('news');
                }}
                className="w-full px-5 h-[48px] flex items-center gap-6 hover:bg-slate-50 active:bg-slate-100 text-left transition-colors"
              >
                <Newspaper className="w-[22px] h-[22px] text-[#5f6368] stroke-[1.8] shrink-0" />
                <span className="text-[15.5px] font-medium text-[#111827]">News</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  setSelectedMailId(null);
                  setActiveModal('mailbox');
                }}
                className="w-full px-5 h-[48px] flex items-center justify-between hover:bg-slate-50 active:bg-slate-100 text-left transition-colors"
              >
                <div className="flex items-center gap-6">
                  <Mail className="w-[22px] h-[22px] text-[#5f6368] stroke-[1.8] shrink-0" />
                  <span className="text-[15.5px] font-medium text-[#111827]">Mailbox</span>
                </div>
                {unreadCount > 0 && (
                  <span className="w-[21px] h-[21px] rounded-full bg-[#e53935] text-white text-[12px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  setActiveModal('journal');
                }}
                className="w-full px-5 h-[48px] flex items-center gap-6 hover:bg-slate-50 active:bg-slate-100 text-left transition-colors"
              >
                <BookOpen className="w-[22px] h-[22px] text-[#5f6368] stroke-[1.8] shrink-0" />
                <span className="text-[15.5px] font-medium text-[#111827]">Journal</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  setActiveModal('settings');
                }}
                className="w-full px-5 h-[48px] flex items-center gap-6 hover:bg-slate-50 active:bg-slate-100 text-left transition-colors"
              >
                <Settings className="w-[22px] h-[22px] text-[#5f6368] stroke-[1.8] shrink-0" />
                <span className="text-[15.5px] font-medium text-[#111827]">Settings</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  setActiveModal('calendar');
                }}
                className="w-full px-5 h-[48px] flex items-center gap-4 hover:bg-slate-50 active:bg-slate-100 text-left transition-colors"
              >
                <div className="flex items-center gap-6">
                  <Calendar className="w-[22px] h-[22px] text-[#5f6368] stroke-[1.8] shrink-0" />
                  <span className="text-[15.5px] font-medium text-[#111827]">
                    Economic calendar
                  </span>
                </div>
                <span className="border-[1.5px] border-[#1976d2] text-[#1976d2] rounded-full px-2.5 py-[1px] text-[12px] font-medium leading-tight shrink-0">
                  Ads
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectTab('messages');
                  onClose();
                }}
                className="w-full px-5 h-[48px] flex items-center gap-6 hover:bg-slate-50 active:bg-slate-100 text-left transition-colors"
              >
                <Users className="w-[22px] h-[22px] text-[#5f6368] stroke-[1.8] shrink-0" />
                <span className="text-[15.5px] font-medium text-[#111827]">
                  Traders Community
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectTab('messages');
                  onClose();
                }}
                className="w-full px-5 h-[48px] flex items-center gap-6 hover:bg-slate-50 active:bg-slate-100 text-left transition-colors"
              >
                <Send className="w-[22px] h-[22px] text-[#5f6368] stroke-[1.8] shrink-0" />
                <span className="text-[15.5px] font-medium text-[#111827]">
                  MQL5 Algo Trading
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  setActiveModal('guide');
                }}
                className="w-full px-5 h-[48px] flex items-center gap-6 hover:bg-slate-50 active:bg-slate-100 text-left transition-colors"
              >
                <HelpCircle className="w-[22px] h-[22px] text-[#5f6368] stroke-[1.8] shrink-0" />
                <span className="text-[15.5px] font-medium text-[#111827]">User guide</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  setActiveModal('about');
                }}
                className="w-full px-5 h-[48px] flex items-center gap-6 hover:bg-slate-50 active:bg-slate-100 text-left transition-colors"
              >
                <Info className="w-[22px] h-[22px] text-[#5f6368] stroke-[1.8] shrink-0" />
                <span className="text-[15.5px] font-medium text-[#111827]">About</span>
              </button>
            </nav>
          </aside>
        </div>
      )}

      {/* News Modal */}
      {activeModal === 'news' && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-slate-900">Market News</h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100 overflow-y-auto">
              {NEWS_ITEMS.map((item) => (
                <div key={item.id} className="p-4">
                  <div className="text-[14.5px] font-medium text-slate-900 leading-snug">
                    {item.title}
                  </div>
                  <div className="text-[12px] text-slate-500 mt-1.5">
                    {item.source} · {item.time}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mailbox Modal */}
      {activeModal === 'mailbox' && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl max-h-[82vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-slate-900">
                {selectedMail ? 'Message' : `Mailbox (${unreadCount} unread)`}
              </h2>
              <button
                type="button"
                onClick={() => {
                  if (selectedMail) setSelectedMailId(null);
                  else setActiveModal(null);
                }}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {selectedMail ? (
              <div className="p-5 space-y-3 overflow-y-auto">
                <h3 className="text-[16px] font-semibold text-slate-900">
                  {selectedMail.subject}
                </h3>
                <div className="text-[12.5px] text-slate-500">
                  From: {selectedMail.sender} · {selectedMail.time}
                </div>
                <p className="text-[14px] text-slate-700 leading-relaxed pt-2 border-t border-slate-100">
                  {selectedMail.body}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedMailId(null)}
                  className="mt-2 text-[13.5px] font-medium text-[#1976d2] hover:underline"
                >
                  Back to inbox
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 overflow-y-auto">
                {mailbox.map((mail) => (
                  <button
                    key={mail.id}
                    type="button"
                    onClick={() => {
                      setSelectedMailId(mail.id);
                      setMailbox((prev) =>
                        prev.map((m) => (m.id === mail.id ? { ...m, unread: false } : m))
                      );
                    }}
                    className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div
                        className={`text-[14px] truncate ${
                          mail.unread ? 'font-bold text-slate-950' : 'font-normal text-slate-700'
                        }`}
                      >
                        {mail.subject}
                      </div>
                      <div className="text-[12px] text-slate-500 mt-0.5">
                        {mail.sender} · {mail.time}
                      </div>
                    </div>
                    {mail.unread && (
                      <span className="w-2 h-2 rounded-full bg-[#1976d2] mt-1.5 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Journal Modal */}
      {activeModal === 'journal' && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-slate-900">Terminal Journal</h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-2 font-mono text-[12px] text-slate-700 overflow-y-auto">
              <div>2026.12.02 08:31:45 · Network: connected to JustMarkets-Demo2</div>
              <div>2026.12.02 08:31:45 · Account #{displayAccountNumber}: authorized (1:500)</div>
              <div>2026.12.02 08:31:45 · Balance: deposit 200.00 USD confirmed</div>
              <div>2026.12.02 09:14:44 · Market Watch: 9 symbols synchronized</div>
              <div>2026.12.02 11:22:14 · Chart AUDCAD.m M5 loaded (96 bars)</div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {activeModal === 'settings' && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-slate-900">Settings</h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <button
                type="button"
                onClick={() => setAdvancedQuotes((v) => !v)}
                className="w-full flex items-center justify-between py-2 text-left"
              >
                <div>
                  <div className="text-[14.5px] font-medium text-slate-900">Advanced Quotes</div>
                  <div className="text-[12px] text-slate-500">Show spreads, % change & High/Low</div>
                </div>
                <span
                  className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                    advancedQuotes ? 'bg-[#1976d2] justify-end' : 'bg-slate-200 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                </span>
              </button>
              <button
                type="button"
                onClick={() => setChartSounds((v) => !v)}
                className="w-full flex items-center justify-between py-2 text-left"
              >
                <div>
                  <div className="text-[14.5px] font-medium text-slate-900">Order Execution Sounds</div>
                  <div className="text-[12px] text-slate-500">Play audio confirmation on fills</div>
                </div>
                <span
                  className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                    chartSounds ? 'bg-[#1976d2] justify-end' : 'bg-slate-200 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Economic Calendar Modal */}
      {activeModal === 'calendar' && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-slate-900">Economic Calendar</h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {CALENDAR_EVENTS.map((ev, i) => (
                <div key={i} className="px-4 py-3 flex items-center justify-between text-[13.5px]">
                  <div>
                    <div className="font-semibold text-slate-900">{ev.event}</div>
                    <div className="text-[12px] text-slate-500">
                      {ev.time} · {ev.ccy} · Impact: {ev.impact}
                    </div>
                  </div>
                  <div className="font-mono font-semibold text-slate-700">{ev.forecast}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* User Guide Modal */}
      {activeModal === 'guide' && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-slate-900">User guide</h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ul className="text-[13.5px] text-slate-600 space-y-2 list-disc pl-4">
              <li>Tap any pair in Quotes to open its Chart, New Order, or Properties.</li>
              <li>Use the top-right red/blue icon on Charts to toggle One-Click Trading.</li>
              <li>Tap the crosshair icon to inspect exact OHLC bar levels.</li>
              <li>Manage open positions, SL/TP, and History reports from the bottom bar.</li>
            </ul>
          </div>
        </div>
      )}

      {/* About Modal */}
      {activeModal === 'about' && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-xs bg-white rounded-2xl p-5 shadow-2xl space-y-2 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 bg-[#1e73e8] rounded-xl flex items-center justify-center text-white font-bold text-[18px] mx-auto">
              JM
            </div>
            <h2 className="text-[17px] font-semibold text-slate-900 pt-1">
              MetaTrader 5 Web Terminal
            </h2>
            <p className="text-[13px] text-slate-500">
              JustMarkets-Demo2 · Build 4260
            </p>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="mt-3 w-full py-2 rounded-xl bg-slate-100 text-[13.5px] font-medium text-slate-800 hover:bg-slate-200"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
