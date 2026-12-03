'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Menu,
  MoreVertical,
  Plus,
  Search,
  Send,
  UserRound,
  X,
} from 'lucide-react';
import { Channel } from '@/types/trading';
import { ChannelAvatar } from '@/components/ChannelAvatar';

interface MessagesViewProps {
  accountName: string;
  accountNumber?: string;
  brokerName?: string;
  brokerServer?: string;
  accountMode?: 'Real' | 'Demo';
  balance?: number;
  equity?: number;
  leverage?: string;
  channels: Channel[];
  onSendMessage: (channelId: string, text: string) => void;
  onCreateChannel: (name: string, description: string) => void;
  onUpdateAccountName: (name: string) => void;
  onOpenDrawer: () => void;
  onLogout?: () => void;
  isDesktopPanel?: boolean;
}

export function MessagesView({
  accountName,
  accountNumber = '2002333507',
  brokerName = 'JustMarkets',
  brokerServer = 'JustMarkets-Demo2',
  accountMode = 'Demo',
  balance = 200,
  equity = 200,
  leverage = '1:500',
  channels,
  onSendMessage,
  onCreateChannel,
  onUpdateAccountName,
  onOpenDrawer,
  onLogout,
  isDesktopPanel = false,
}: MessagesViewProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChannelId, setActiveChannelId] = useState<string | null>(null);
  const [draftMessage, setDraftMessage] = useState('');
  const [showMqidModal, setShowMqidModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNewChannelModal, setShowNewChannelModal] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);

  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelDesc, setNewChannelDesc] = useState('');
  const [renameInput, setRenameInput] = useState(accountName);
  const [copiedMqid, setCopiedMqid] = useState(false);

  const activeChannel = channels.find((c) => c.id === activeChannelId) || null;

  const filteredChannels = channels.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (activeChannel) {
    return (
      <div className="flex flex-col h-full bg-white">
        <header className="sticky top-0 z-20 flex items-center justify-between h-14 px-2 bg-white border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setActiveChannelId(null)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-800"
              aria-label="Back to channels"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <h2 className="text-[16px] font-semibold text-slate-900 truncate">
                  {activeChannel.name}
                </h2>
                {activeChannel.verified && (
                  <BadgeCheck className="w-4 h-4 text-[#1570ef] shrink-0" />
                )}
              </div>
              <p className="text-[12px] text-slate-500">
                {activeChannel.membersText} subscribers
              </p>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70">
          {activeChannel.messages.map((msg) => (
            <div
              key={msg.id}
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[14px] shadow-2xs ${
                msg.isOwn
                  ? 'ml-auto bg-[#1570ef] text-white'
                  : 'bg-white border border-slate-200/80 text-slate-800'
              }`}
            >
              {!msg.isOwn && (
                <div className="text-[11.5px] font-semibold text-[#1570ef] mb-0.5">
                  {msg.sender}
                </div>
              )}
              <p className="leading-snug">{msg.text}</p>
              <div
                className={`text-[10.5px] mt-1 text-right ${
                  msg.isOwn ? 'text-blue-100' : 'text-slate-400'
                }`}
              >
                {msg.time}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draftMessage.trim()) return;
            onSendMessage(activeChannel.id, draftMessage);
            setDraftMessage('');
          }}
          className="p-2.5 border-t border-slate-200 bg-white flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={draftMessage}
            onChange={(e) => setDraftMessage(e.target.value)}
            placeholder="Write a message..."
            className="flex-1 bg-slate-100 rounded-full px-4 py-2 text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <button
            type="submit"
            className="min-w-[42px] min-h-[42px] rounded-full bg-[#1570ef] text-white flex items-center justify-center hover:bg-blue-700 transition-colors"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Top Bar matching Screenshot 5 */}
      <header className="sticky top-0 z-20 flex items-center justify-between h-14 px-2 sm:px-3 bg-white border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          {!isDesktopPanel && (
            <button
              type="button"
              onClick={onOpenDrawer}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-800 shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6 stroke-[1.8]" />
            </button>
          )}
          <h1
            className={`text-[19px] font-medium text-slate-900 truncate ${
              isDesktopPanel ? 'pl-1' : ''
            }`}
          >
            {accountName}
          </h1>
          <button
            type="button"
            onClick={() => setShowMqidModal(true)}
            className="border-[1.5px] border-slate-500 rounded-[4px] px-1.5 py-[1px] text-[10px] font-bold tracking-tight text-slate-600 hover:border-[#1570ef] hover:text-[#1570ef] transition-colors shrink-0"
          >
            MQID
          </button>
        </div>

        <div className="flex items-center gap-0.5 shrink-0 relative">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className={`min-w-[42px] min-h-[42px] flex items-center justify-center rounded-full transition-colors ${
              searchOpen ? 'bg-blue-50 text-[#1570ef]' : 'hover:bg-slate-100 text-slate-800'
            }`}
            aria-label="Search channels"
          >
            <Search className="w-5 h-5 stroke-[1.8]" />
          </button>
          <button
            type="button"
            onClick={() => setShowNewChannelModal(true)}
            className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-800"
            aria-label="Create channel"
          >
            <Plus className="w-6 h-6 stroke-[1.8]" />
          </button>
          <button
            type="button"
            onClick={() => setShowMoreMenu((v) => !v)}
            className="min-w-[40px] min-h-[42px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-800"
            aria-label="More options"
          >
            <MoreVertical className="w-5 h-5 stroke-[1.8]" />
          </button>

          {showMoreMenu && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setShowMoreMenu(false)}
              />
              <div className="absolute right-0 top-12 w-44 bg-white border border-slate-200/90 rounded-xl shadow-xl py-1.5 z-30 divide-y divide-slate-100 animate-in fade-in zoom-in-95 duration-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreMenu(false);
                    setShowProfileModal(true);
                  }}
                  className="w-full px-4 py-2.5 text-left text-[15px] text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer font-normal"
                >
                  Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMoreMenu(false);
                    if (onLogout) {
                      onLogout();
                    }
                  }}
                  className="w-full px-4 py-2.5 text-left text-[15px] text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer font-normal"
                >
                  Log out
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Optional Search Input */}
      {searchOpen && (
        <div className="px-4 py-2 border-b border-slate-100 bg-slate-50/70 shrink-0">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search channels..."
              autoFocus
              className="w-full text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Channel List */}
      <div className="flex-1 overflow-y-auto bg-white">
        <div className="px-4 pt-3 pb-1.5 text-[12px] font-medium text-slate-600 tracking-wide uppercase">
          POPULAR CHANNELS
        </div>

        <div className="divide-y divide-slate-100/70">
          {filteredChannels.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setActiveChannelId(ch.id)}
              className="w-full px-4 py-2.5 flex items-center gap-3.5 hover:bg-slate-50 active:bg-slate-100/80 transition-colors text-left"
            >
              <ChannelAvatar variant={ch.avatarVariant} name={ch.name} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 min-w-0">
                    <span className="text-[15.5px] font-semibold text-slate-900 truncate">
                      {ch.name}
                    </span>
                    {ch.verified && (
                      <BadgeCheck className="w-4 h-4 text-[#1570ef] shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-[12.5px] text-slate-500 shrink-0 tabular-nums">
                    <UserRound className="w-3.5 h-3.5 text-slate-400" />
                    <span>{ch.membersText}</span>
                  </div>
                </div>
                <p className="text-[13.5px] text-slate-600 truncate mt-0.5">
                  {ch.preview}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* MQID Modal */}
      {showMqidModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setShowMqidModal(false)}
        >
          <div
            className="w-full max-w-xs bg-white rounded-2xl p-5 shadow-xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">MetaQuotes ID</h2>
              <button
                type="button"
                onClick={() => setShowMqidModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[13px] text-slate-600">
              Use this ID to receive push notifications from desktop MetaTrader 5 terminals.
            </p>
            <div className="bg-slate-100 rounded-xl py-3 text-center font-mono text-[18px] font-bold tracking-widest text-slate-900">
              A48F29C1
            </div>
          </div>
        </div>
      )}

      {/* New Channel Modal */}
      {showNewChannelModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setShowNewChannelModal(false)}
        >
          <form
            className="w-full max-w-sm bg-white rounded-2xl p-5 shadow-xl space-y-3.5"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!newChannelName.trim()) return;
              onCreateChannel(newChannelName, newChannelDesc);
              setNewChannelName('');
              setNewChannelDesc('');
              setShowNewChannelModal(false);
            }}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">New Channel</h2>
              <button
                type="button"
                onClick={() => setShowNewChannelModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5">
              <input
                type="text"
                required
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                placeholder="Channel name"
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[#1570ef]"
              />
              <textarea
                rows={3}
                value={newChannelDesc}
                onChange={(e) => setNewChannelDesc(e.target.value)}
                placeholder="Channel description..."
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-[14px] focus:outline-none focus:border-[#1570ef] resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#1570ef] text-white text-[14px] font-semibold hover:bg-blue-700 transition-colors"
            >
              Create Channel
            </button>
          </form>
        </div>
      )}

      {/* Rename Profile Modal */}
      {showRenameModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setShowRenameModal(false)}
        >
          <form
            className="w-full max-w-xs bg-white rounded-2xl p-5 shadow-xl space-y-3"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateAccountName(renameInput);
              setShowRenameModal(false);
            }}
          >
            <h2 className="text-[16px] font-semibold text-slate-900">Display Name</h2>
            <input
              type="text"
              value={renameInput}
              onChange={(e) => setRenameInput(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-[14px] focus:outline-none focus:border-[#1570ef]"
            />
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowRenameModal(false)}
                className="px-4 py-2 rounded-lg text-[13px] font-medium text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-[13px] font-semibold bg-[#1570ef] text-white hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Profile Modal */}
      {showProfileModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowProfileModal(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <UserRound className="w-5 h-5 text-blue-600" />
                <h2 className="text-[16px] font-bold text-slate-900">Trader Profile</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-13 h-13 rounded-full bg-blue-600 text-white font-bold text-lg flex items-center justify-center shrink-0 shadow-sm">
                {accountName.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 truncate">
                    {accountName}
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setRenameInput(accountName);
                      setShowRenameModal(true);
                    }}
                    className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
                    title="Edit profile name"
                  >
                    <UserRound className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-xs text-slate-500 font-mono mt-0.5">
                  #{accountNumber}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 space-y-2 text-xs border border-slate-100">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Broker:</span>
                <span className="font-semibold text-slate-900">{brokerName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Server:</span>
                <span className="font-mono text-slate-900">{brokerServer}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Account Mode:</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    accountMode === 'Real'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {accountMode}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Balance:</span>
                <span className="font-mono font-bold text-slate-900">
                  ${balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Equity:</span>
                <span className="font-mono font-bold text-emerald-700">
                  ${equity.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Leverage:</span>
                <span className="font-mono text-slate-900">{leverage}</span>
              </div>
            </div>

            {/* MetaQuotes ID badge */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-blue-50/70 border border-blue-100">
              <div>
                <div className="text-[10px] uppercase font-bold text-blue-700">MetaQuotes ID</div>
                <div className="text-xs font-mono font-semibold text-blue-900">MQID: 9482071</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText('9482071');
                  setCopiedMqid(true);
                  setTimeout(() => setCopiedMqid(false), 2000);
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white border border-blue-200 text-blue-700 hover:bg-blue-50 cursor-pointer"
              >
                {copiedMqid ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="pt-2 flex items-center gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setShowProfileModal(false);
                  if (onLogout) onLogout();
                }}
                className="w-full py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition-colors cursor-pointer"
              >
                Log out
              </button>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
