'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Folder,
  Home,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { SymbolCategory, SymbolQuote } from '@/types/trading';
import { SYMBOL_CATEGORY_ORDER } from '@/lib/mt5-catalog';

interface AddSymbolViewProps {
  allSymbols: SymbolQuote[];
  watchlistSymbols: string[];
  onBack: () => void;
  onAddSymbol: (symbol: string) => void;
  onRemoveSymbol?: (symbol: string) => void;
  isDesktopPanel?: boolean;
}

export function AddSymbolView({
  allSymbols,
  watchlistSymbols,
  onBack,
  onAddSymbol,
  onRemoveSymbol,
  isDesktopPanel = false,
}: AddSymbolViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<SymbolCategory | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const watchlistSet = useMemo(() => new Set(watchlistSymbols), [watchlistSymbols]);

  const categoryBuckets = useMemo(() => {
    const map = new Map<SymbolCategory, SymbolQuote[]>();
    for (const cat of SYMBOL_CATEGORY_ORDER) {
      map.set(cat, []);
    }
    for (const item of allSymbols) {
      const bucket = map.get(item.category);
      if (bucket) {
        bucket.push(item);
      }
    }
    return map;
  }, [allSymbols]);

  const trimmedSearch = searchQuery.trim().toLowerCase();

  const visibleSymbols = useMemo(() => {
    if (trimmedSearch) {
      return allSymbols.filter(
        (s) =>
          s.symbol.toLowerCase().includes(trimmedSearch) ||
          s.description.toLowerCase().includes(trimmedSearch) ||
          s.category.toLowerCase().includes(trimmedSearch)
      );
    }
    if (selectedCategory) {
      return categoryBuckets.get(selectedCategory) || [];
    }
    return [];
  }, [allSymbols, categoryBuckets, selectedCategory, trimmedSearch]);

  const handleToggleSymbol = (symbol: string) => {
    if (watchlistSet.has(symbol)) {
      if (onRemoveSymbol && watchlistSymbols.length > 1) {
        onRemoveSymbol(symbol);
      }
    } else {
      onAddSymbol(symbol);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white select-none">
      {/* Top App Bar */}
      <header className="h-14 px-2 flex items-center gap-3 bg-white shrink-0">
        <button
          type="button"
          onClick={() => {
            if (trimmedSearch) {
              setSearchQuery('');
            } else if (selectedCategory) {
              setSelectedCategory(null);
            } else {
              onBack();
            }
          }}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 active:bg-slate-200 transition-colors text-[#111827] cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-6 h-6 stroke-[1.9]" />
        </button>
        <h1
          className={`text-[20px] font-medium text-[#111827] tracking-tight ${
            isDesktopPanel ? '' : ''
          }`}
        >
          Add symbol
        </h1>
      </header>

      {/* Search Row */}
      <div className="px-4 py-2.5 flex items-center gap-4 border-b border-[#e5e7eb] bg-white shrink-0">
        <Search className="w-[21px] h-[21px] text-[#374151] stroke-[1.8] shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Find symbols"
          className="w-full text-[17px] text-[#111827] placeholder:text-[#9ca3af] bg-transparent focus:outline-none caret-[#1976d2]"
          autoComplete="off"
          spellCheck={false}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-slate-100 text-[#6b7280] shrink-0 cursor-pointer"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Breadcrumb Bar (Home icon + optional active folder/search trail) */}
      <div className="px-4 pt-3 pb-2 flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            setSelectedCategory(null);
            setSearchQuery('');
          }}
          className="p-0.5 rounded hover:bg-slate-100 text-[#6b7280] hover:text-[#111827] transition-colors cursor-pointer"
          aria-label="Symbol folders home"
        >
          <Home className="w-[21px] h-[21px] stroke-[1.75]" />
        </button>
        {trimmedSearch ? (
          <>
            <ChevronRight className="w-4 h-4 text-[#9ca3af] shrink-0" />
            <span className="text-[14.5px] text-[#6b7280] truncate">
              Found {visibleSymbols.length} symbol{visibleSymbols.length === 1 ? '' : 's'}
            </span>
          </>
        ) : (
          selectedCategory && (
            <>
              <ChevronRight className="w-4 h-4 text-[#9ca3af] shrink-0" />
              <span className="text-[15px] font-medium text-[#111827] truncate">
                {selectedCategory}
              </span>
            </>
          )
        )}
      </div>

      {/* Folder List OR Symbols List */}
      <div className="flex-1 overflow-y-auto">
        {!selectedCategory && !trimmedSearch ? (
          <div className="py-0.5">
            {SYMBOL_CATEGORY_ORDER.map((category) => {
              const items = categoryBuckets.get(category) || [];
              const totalCount = items.length;
              const addedCount = items.reduce(
                (acc, item) => (watchlistSet.has(item.symbol) ? acc + 1 : acc),
                0
              );

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 active:bg-slate-100 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <Folder className="w-[24px] h-[24px] fill-[#f6c431] text-[#e5ad12] stroke-[1.3] shrink-0" />
                    <span className="text-[16.5px] font-normal text-[#111827] truncate">
                      {category}
                    </span>
                  </div>
                  <span className="text-[16px] font-normal text-[#6b7280] tabular-nums shrink-0 pl-3">
                    {addedCount}/{totalCount}
                  </span>
                </button>
              );
            })}
          </div>
        ) : visibleSymbols.length === 0 ? (
          <div className="py-16 px-6 text-center text-[15px] text-[#6b7280]">
            No matching symbols found.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {visibleSymbols.map((item) => {
              const isAdded = watchlistSet.has(item.symbol);
              return (
                <button
                  key={item.symbol}
                  type="button"
                  onClick={() => handleToggleSymbol(item.symbol)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 active:bg-slate-100 transition-colors text-left cursor-pointer"
                >
                  <div className="flex items-center min-w-0">
                    <div className="min-w-0">
                      <div className="font-condensed text-[17px] font-medium text-[#111827] leading-snug tracking-normal truncate">
                        {item.symbol}
                      </div>
                      <div className="text-[12.5px] text-[#6b7280] leading-tight truncate">
                        {item.description}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 pl-3">
                    {isAdded ? (
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-50 text-emerald-600">
                        <Check className="w-4 h-4 stroke-[2.5]" />
                      </span>
                    ) : (
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full text-[#1976d2]">
                        <Plus className="w-5 h-5 stroke-[2]" />
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
