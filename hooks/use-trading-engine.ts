'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_SYMBOLS_POOL,
  HISTORY_BARS,
  INITIAL_CHANNELS,
  INITIAL_WATCHLIST_SYMBOLS,
  TIMEFRAME_SECONDS,
  calculateMarginUSD,
  calculateProfitUSD,
  formatMT5DateTime,
  generateCandlesForSymbol,
  isMarketOpenNow,
} from '@/lib/market-data';
import {
  BalanceEntry,
  Candle,
  Channel,
  ClosedPosition,
  DealRecord,
  OrderType,
  PendingOrder,
  Position,
  SymbolQuote,
  Timeframe,
} from '@/types/trading';

/**
 * Admin win-rate control: assigns the scheduled outcome for a new position.
 * winRate is the percentage of positions rigged to win (null = market-driven).
 */
function assignRigOutcome(
  q: { digits: number },
  winRate: number | null
): { rigged: 'win' | 'loss'; rigHold: number; rigPoints: number } | {} {
  if (winRate === null || winRate === undefined) return {};
  const rigged: 'win' | 'loss' = Math.random() * 100 < winRate ? 'win' : 'loss';
  const point = Math.pow(10, -q.digits);
  return {
    rigged,
    rigHold: 22 + Math.floor(Math.random() * 58), // 22-80 ticks (~20-70s)
    rigPoints: (7 + Math.floor(Math.random() * 18)) * point, // 7-24 points
  };
}

const STORAGE_KEY = 'mt5_web_terminal_state_v1';

interface PersistedState {
  accountName: string;
  accountNumber: string;
  balance: number;
  watchlistOrder: string[];
  positions: Position[];
  pendingOrders: PendingOrder[];
  closedPositions: ClosedPosition[];
  balanceEntries: BalanceEntry[];
  deals: DealRecord[];
  ordersHistory: {
    id: string;
    ticket: number;
    symbol: string;
    type: string;
    volume: number;
    price: number;
    sl: number | null;
    tp: number | null;
    time: string;
    state: 'filled' | 'canceled' | 'placed';
  }[];
  channels: Channel[];
  nextTicket: number;
  /** Admin win-rate control for this account (null = normal market behavior). */
  winRate: number | null;
  /** Connected broker server (drives the drawer header). */
  brokerServer: string;
  /** Real/Demo flag of the connected account. */
  accountMode: 'Real' | 'Demo';
}

const DEFAULT_PERSISTED: PersistedState = {
  // No account is connected until the trader signs in with admin-issued
  // credentials; the terminal stays behind the login gate until then.
  accountName: '',
  accountNumber: '',
  balance: 0,
  winRate: null,
  brokerServer: '',
  accountMode: 'Demo',
  watchlistOrder: INITIAL_WATCHLIST_SYMBOLS.map((s) => s.symbol),
  positions: [],
  pendingOrders: [],
  closedPositions: [],
  balanceEntries: [],
  deals: [],
  ordersHistory: [],
  channels: INITIAL_CHANNELS,
  nextTicket: 1048291,
};

export interface ToastNotice {
  id: number;
  title: string;
  tone: 'info' | 'buy' | 'sell' | 'error';
  orderMeta?: {
    symbol: string;
    actionLabel: string;
    actionColor: 'buy' | 'sell';
    volume: string;
    status?: string;
  };
}

export function useTradingEngine() {
  const [quotesMap, setQuotesMap] = useState<Record<string, SymbolQuote>>(() => {
    const map: Record<string, SymbolQuote> = {};
    for (const s of ALL_SYMBOLS_POOL) {
      map[s.symbol] = { ...s };
    }
    return map;
  });

  const [persisted, setPersisted] = useState<PersistedState>(DEFAULT_PERSISTED);
  const [hydrated, setHydrated] = useState(false);

  const [activeSymbol, setActiveSymbol] = useState<string>('AUDCAD.m');
  const [inspectedSymbol, setInspectedSymbol] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<Timeframe>('M5');
  const [candlesMap, setCandlesMap] = useState<Record<string, Candle[]>>({});
  const [countdownSec, setCountdownSec] = useState<number>(296); // 04:56 matching screenshot 2
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const quotesRef = useRef(quotesMap);
  const winRateRef = useRef<number | null>(null);
  useEffect(() => {
    quotesRef.current = quotesMap;
  }, [quotesMap]);

  const persistedRef = useRef(persisted);
  useEffect(() => {
    persistedRef.current = persisted;
  }, [persisted]);

  const inspectedSymbolRef = useRef<string | null>(inspectedSymbol);
  useEffect(() => {
    inspectedSymbolRef.current = inspectedSymbol;
  }, [inspectedSymbol]);

  const showToast = useCallback(
    (
      title: string,
      tone: ToastNotice['tone'] = 'info',
      orderMeta?: ToastNotice['orderMeta']
    ) => {
      setToast({ id: Date.now(), title, tone, orderMeta });
    },
    []
  );

  // Hydrate persisted account state from localStorage
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setPersisted((prev) => ({
            ...prev,
            ...parsed,
            watchlistOrder:
              parsed.watchlistOrder && parsed.watchlistOrder.length > 0
                ? parsed.watchlistOrder
                : prev.watchlistOrder,
            channels:
              parsed.channels && parsed.channels.length > 0 ? parsed.channels : prev.channels,
          }));
        }
      } catch {
        // Ignore storage errors
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors
    }
  }, [persisted, hydrated]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  // Ensure candles exist for activeSymbol + timeframe
  useEffect(() => {
    const key = `${activeSymbol}_${timeframe}`;
    setCandlesMap((prev) => {
      if (prev[key]) return prev;
      const quote = quotesRef.current[activeSymbol];
      if (!quote) return prev;
      return {
        ...prev,
        [key]: generateCandlesForSymbol(quote, timeframe, HISTORY_BARS[timeframe]),
      };
    });
    // Reset countdown to a realistic bar remainder when switching timeframe
    const tfSec = TIMEFRAME_SECONDS[timeframe];
    setCountdownSec(timeframe === 'M5' ? 296 : Math.max(12, Math.floor(tfSec * 0.72)));
  }, [activeSymbol, timeframe]);

  // 1-second bar countdown timer (frozen while the market is closed)
  useEffect(() => {
    const timer = setInterval(() => {
      const activeQ = quotesRef.current[activeSymbol];
      if (activeQ && !isMarketOpenNow(activeQ.category, activeSymbol)) {
        return; // Market closed: countdown & candles stay frozen
      }
      setCountdownSec((prev) => {
        if (prev <= 1) {
          // Roll a new candle bar for active chart
          const key = `${activeSymbol}_${timeframe}`;
          const quote = quotesRef.current[activeSymbol];
          if (quote) {
            setCandlesMap((cPrev) => {
              const existing = cPrev[key];
              if (!existing || existing.length === 0) return cPrev;
              const last = existing[existing.length - 1];
              const stepSec = TIMEFRAME_SECONDS[timeframe];
              // Pin the new bar to the real current timeframe boundary so the
              // axis never drifts ahead of the actual date/time.
              const nextTime = Math.floor(Date.now() / 1000 / stepSec) * stepSec;
              const nextCandle: Candle = {
                time: Math.max(nextTime, last.time + stepSec),
                open: last.close,
                high: Math.max(last.close, quote.bid),
                low: Math.min(last.close, quote.bid),
                close: quote.bid,
              };
              return {
                ...cPrev,
                [key]: [...existing.slice(1), nextCandle],
              };
            });
          }
          return TIMEFRAME_SECONDS[timeframe];
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeSymbol, timeframe]);

  // Keep the outcome-control rate reachable inside the tick interval
  useEffect(() => {
    winRateRef.current = persisted.winRate ?? null;
  }, [persisted.winRate]);

  // Live admin-control sync: poll the account's win-rate every 15s so admin
  // changes apply immediately — open positions are re-outfitted on the spot
  // (rate >= 50 -> every open position flips to a fast win).
  useEffect(() => {
    const acc = persisted.accountNumber;
    if (!acc) return;
    let cancelled = false;
    const sync = async () => {
      try {
        const res = await fetch('/api/trader/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ accountNumber: acc }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled || !data?.found) return;
        const newRate = typeof data.winRate === 'number' ? data.winRate : null;
        if (newRate === winRateRef.current) return;
        winRateRef.current = newRate;
        setPersisted((prev) => {
          if (prev.winRate === newRate) return prev;
          let positions = prev.positions;
          if (newRate !== null) {
            const outcome: 'win' | 'loss' = newRate >= 50 ? 'win' : 'loss';
            // Apply the new control to every open position right away: short
            // hold (2-6 ticks) so the enforced result lands within seconds.
            positions = prev.positions.map((pos) => {
              if (pos.rigged === outcome) return { ...pos, rigHold: Math.min(pos.rigHold ?? 99, 2 + Math.floor(Math.random() * 5)) };
              const sym = ALL_SYMBOLS_POOL.find((s) => s.symbol === pos.symbol);
              const point = Math.pow(10, -(sym ? sym.digits : 5));
              return {
                ...pos,
                rigged: outcome,
                rigHold: 2 + Math.floor(Math.random() * 5),
                rigPoints: (10 + Math.floor(Math.random() * 15)) * point,
              };
            });
          } else {
            // Control removed -> positions fall back to market-driven
            positions = prev.positions.map((pos) =>
              pos.rigged ? { ...pos, rigged: undefined, rigHold: undefined, rigPoints: undefined } : pos
            );
          }
          return { ...prev, winRate: newRate, positions };
        });
      } catch {
        // Network hiccup — retry on the next interval
      }
    };
    sync();
    const iv = setInterval(sync, 15000);
    return () => {
      cancelled = true;
      clearInterval(iv);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [persisted.accountNumber]);

  // Live market tick engine + SL/TP/Pending Order triggers
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(
        now.getSeconds()
      )}`;

      setQuotesMap((prev) => {
        const next: Record<string, SymbolQuote> = { ...prev };
        const watchlist = persistedRef.current.watchlistOrder;
        const inspected = inspectedSymbolRef.current;

        // Always tick activeSymbol, inspected action-sheet symbol, open position symbols,
        // and ~6 visible watchlist symbols per cycle so Quotes & Action Sheet stay live.
        const picks = new Set<string>([activeSymbol]);
        if (inspected && next[inspected]) {
          picks.add(inspected);
        }
        for (const pos of persistedRef.current.positions) {
          picks.add(pos.symbol);
        }
        for (const ord of persistedRef.current.pendingOrders) {
          picks.add(ord.symbol);
        }

        if (watchlist.length > 0) {
          const targetCount = Math.min(watchlist.length, 6);
          for (let i = 0; i < targetCount * 2 && picks.size < targetCount + 2; i++) {
            picks.add(watchlist[Math.floor(Math.random() * watchlist.length)]);
          }
        }

        picks.forEach((sym) => {
          const q = next[sym];
          if (!q) return;
          // Market closed: quote stays completely frozen (no ticks at all).
          // Only BTC stays live on weekends.
          if (!isMarketOpenNow(q.category, sym)) return;
          const point = Math.pow(10, -q.digits);
          let stepPoints = Math.floor((Math.random() - 0.49) * 8);
          if (stepPoints === 0) {
            if (sym !== activeSymbol && sym !== inspected) return;
            stepPoints = q.bidDir === 'up' ? -1 : 1;
          }

          // Admin win-rate control: drift the live quote in favor of open
          // rigged-to-win positions so they show profit immediately and the
          // scheduled close fills naturally in the money.
          if (winRateRef.current !== null) {
            const rigPos = persistedRef.current.positions.find(
              (pp) => pp.symbol === sym && pp.rigged === 'win'
            );
            if (rigPos) {
              const pts = rigPos.rigPoints ?? 12 * point;
              const target =
                rigPos.side === 'buy' ? rigPos.openPrice + pts : rigPos.openPrice - pts;
              const belowTarget = rigPos.side === 'buy' ? q.bid < target : q.ask > target;
              if (belowTarget) {
                stepPoints +=
                  rigPos.side === 'buy'
                    ? 2 + Math.floor(Math.random() * 3)
                    : -(2 + Math.floor(Math.random() * 3));
              } else {
                // At/through target: hover gently instead of running away
                stepPoints += rigPos.side === 'buy' ? -1 : 1;
              }
            }
          }

          const newBid = Number(Math.max(point * 10, q.bid + stepPoints * point).toFixed(q.digits));
          const spreadJitter = Math.random() > 0.75 ? (Math.random() > 0.5 ? 1 : -1) : 0;
          const newSpread = Math.max(4, q.spreadPoints + spreadJitter);
          const newAsk = Number((newBid + newSpread * point).toFixed(q.digits));

          const newLow = Math.min(q.low, newBid);
          const newHigh = Math.max(q.high, newAsk);
          const diffFromOpen = newBid - q.open;
          const changePoints = Math.round(diffFromOpen / point);
          const changePct = Number(((diffFromOpen / q.open) * 100).toFixed(2));

          next[sym] = {
            ...q,
            bid: newBid,
            ask: newAsk,
            low: newLow,
            high: newHigh,
            spreadPoints: newSpread,
            changePoints,
            changePct,
            bidDir: newBid > q.bid ? 'up' : newBid < q.bid ? 'down' : q.bidDir,
            askDir: newAsk > q.ask ? 'up' : newAsk < q.ask ? 'down' : q.askDir,
            time: timeStr,
          };
        });

        // Update live candle for active chart (frozen while market closed)
        const activeQuote = next[activeSymbol];
        const activeMarketOpen = activeQuote
          ? isMarketOpenNow(activeQuote.category, activeSymbol)
          : true;
        if (activeQuote && activeMarketOpen) {
          const cKey = `${activeSymbol}_${timeframe}`;
          setCandlesMap((cPrev) => {
            const list = cPrev[cKey];
            if (!list || list.length === 0) return cPrev;
            const last = list[list.length - 1];
            const updated: Candle = {
              ...last,
              close: activeQuote.bid,
              high: Math.max(last.high, activeQuote.bid),
              low: Math.min(last.low, activeQuote.bid),
            };
            return {
              ...cPrev,
              [cKey]: [...list.slice(0, -1), updated],
            };
          });
        }

        // Check Pending Orders & Position SL/TP hits (frozen while market closed)
        setPersisted((pState) => {
          if (!activeMarketOpen || (pState.positions.length === 0 && pState.pendingOrders.length === 0)) {
            return pState;
          }

          let changed = false;
          let balance = pState.balance;
          let nextTicket = pState.nextTicket;
          const remainingPositions: Position[] = [];
          const newClosed: ClosedPosition[] = [...pState.closedPositions];
          const newDeals: DealRecord[] = [...pState.deals];
          const newOrdersHist = [...pState.ordersHistory];

          for (const pos of pState.positions) {
            const q = next[pos.symbol];
            if (!q) {
              remainingPositions.push(pos);
              continue;
            }
            const exitPrice = pos.side === 'buy' ? q.bid : q.ask;

            // Admin win-rate control: rigged positions ignore natural SL/TP and
            // close on their scheduled tick with an outcome-matching fill.
            if (pos.rigged && winRateRef.current !== null) {
              const hold = (pos.rigHold ?? 0) - 1;
              if (hold > 0) {
                changed = true;
                remainingPositions.push({ ...pos, rigHold: hold });
                continue;
              }
              const wantWin = pos.rigged === 'win';
              const naturalProfit = calculateProfitUSD(q, pos.side, pos.volume, pos.openPrice, exitPrice);
              const naturalMatches = naturalProfit >= 0 === wantWin;
              const pts = pos.rigPoints ?? Math.pow(10, -q.digits) * 12;
              const fillPrice = naturalMatches
                ? exitPrice
                : wantWin
                ? pos.side === 'buy'
                  ? pos.openPrice + pts
                  : pos.openPrice - pts
                : pos.side === 'buy'
                ? pos.openPrice - pts
                : pos.openPrice + pts;
              const realizedProfit = calculateProfitUSD(
                q,
                pos.side,
                pos.volume,
                pos.openPrice,
                fillPrice
              );
              const nowStrRig = formatMT5DateTime(now);
              changed = true;
              balance = Number((balance + realizedProfit).toFixed(2));
              newClosed.unshift({
                id: `closed-${pos.ticket}`,
                ticket: pos.ticket,
                symbol: pos.symbol,
                side: pos.side,
                volume: pos.volume,
                openPrice: pos.openPrice,
                closePrice: fillPrice,
                openTime: pos.openTime,
                closeTime: nowStrRig,
                profit: realizedProfit,
                swap: pos.swap,
                commission: pos.commission,
                sl: pos.sl,
                tp: pos.tp,
              });
              const rigCloseTicket = nextTicket++;
              newDeals.unshift({
                id: `deal-${rigCloseTicket}`,
                ticket: rigCloseTicket,
                orderTicket: rigCloseTicket,
                symbol: pos.symbol,
                type: pos.side === 'buy' ? 'sell' : 'buy',
                direction: 'out',
                volume: pos.volume,
                price: fillPrice,
                profit: realizedProfit,
                swap: pos.swap,
                commission: pos.commission,
                time: nowStrRig,
              });
              continue;
            }

            const hitSL =
              pos.sl !== null &&
              (pos.side === 'buy' ? exitPrice <= pos.sl : exitPrice >= pos.sl);
            const hitTP =
              pos.tp !== null &&
              (pos.side === 'buy' ? exitPrice >= pos.tp : exitPrice <= pos.tp);

            if (hitSL || hitTP) {
              changed = true;
              const triggerFill = hitSL ? (pos.sl as number) : (pos.tp as number);
              const realizedProfit = calculateProfitUSD(
                q,
                pos.side,
                pos.volume,
                pos.openPrice,
                triggerFill
              );
              const nowStr = formatMT5DateTime(now);
              balance = Number((balance + realizedProfit).toFixed(2));
              newClosed.unshift({
                id: `closed-${pos.ticket}`,
                ticket: pos.ticket,
                symbol: pos.symbol,
                side: pos.side,
                volume: pos.volume,
                openPrice: pos.openPrice,
                closePrice: triggerFill,
                openTime: pos.openTime,
                closeTime: nowStr,
                profit: realizedProfit,
                swap: pos.swap,
                commission: pos.commission,
                sl: pos.sl,
                tp: pos.tp,
              });
              const closeTicket = nextTicket++;
              newDeals.unshift({
                id: `deal-${closeTicket}`,
                ticket: closeTicket,
                orderTicket: closeTicket,
                symbol: pos.symbol,
                type: pos.side === 'buy' ? 'sell' : 'buy',
                direction: 'out',
                volume: pos.volume,
                price: triggerFill,
                profit: realizedProfit,
                swap: pos.swap,
                commission: pos.commission,
                time: nowStr,
              });
            } else {
              remainingPositions.push(pos);
            }
          }

          const remainingPending: PendingOrder[] = [];
          for (const ord of pState.pendingOrders) {
            const q = next[ord.symbol];
            if (!q) {
              remainingPending.push(ord);
              continue;
            }
            let triggered = false;
            if (ord.orderType === 'BUY_LIMIT' && q.ask <= ord.triggerPrice) triggered = true;
            if (ord.orderType === 'BUY_STOP' && q.ask >= ord.triggerPrice) triggered = true;
            if (ord.orderType === 'SELL_LIMIT' && q.bid >= ord.triggerPrice) triggered = true;
            if (ord.orderType === 'SELL_STOP' && q.bid <= ord.triggerPrice) triggered = true;

            if (triggered) {
              changed = true;
              const side =
                ord.orderType === 'BUY_LIMIT' || ord.orderType === 'BUY_STOP' ? 'buy' : 'sell';
              const fillPrice = side === 'buy' ? q.ask : q.bid;
              const nowStr = formatMT5DateTime(now);
              remainingPositions.unshift({
                id: `pos-${ord.ticket}`,
                ticket: ord.ticket,
                symbol: ord.symbol,
                side,
                volume: ord.volume,
                openPrice: fillPrice,
                sl: ord.sl,
                tp: ord.tp,
                openTime: nowStr,
                swap: 0,
                commission: 0,
                ...assignRigOutcome(q, winRateRef.current),
              });
              const dealTicket = nextTicket++;
              newDeals.unshift({
                id: `deal-${dealTicket}`,
                ticket: dealTicket,
                orderTicket: ord.ticket,
                symbol: ord.symbol,
                type: side,
                direction: 'in',
                volume: ord.volume,
                price: fillPrice,
                profit: 0,
                swap: 0,
                commission: 0,
                time: nowStr,
              });
              newOrdersHist.unshift({
                id: `oh-${ord.ticket}`,
                ticket: ord.ticket,
                symbol: ord.symbol,
                type: ord.orderType.toLowerCase().replace('_', ' '),
                volume: ord.volume,
                price: fillPrice,
                sl: ord.sl,
                tp: ord.tp,
                time: nowStr,
                state: 'filled',
              });
            } else {
              remainingPending.push(ord);
            }
          }

          if (!changed) return pState;
          return {
            ...pState,
            balance,
            positions: remainingPositions,
            pendingOrders: remainingPending,
            closedPositions: newClosed,
            deals: newDeals,
            ordersHistory: newOrdersHist,
            nextTicket,
          };
        });

        return next;
      });
    }, 750);

    return () => clearInterval(interval);
  }, [activeSymbol, timeframe]);

  const watchlistQuotes = useMemo(() => {
    return persisted.watchlistOrder
      .map((sym) => quotesMap[sym])
      .filter((q): q is SymbolQuote => Boolean(q));
  }, [persisted.watchlistOrder, quotesMap]);

  const availableToAddQuotes = useMemo(() => {
    const activeSet = new Set(persisted.watchlistOrder);
    return ALL_SYMBOLS_POOL.filter((s) => !activeSet.has(s.symbol));
  }, [persisted.watchlistOrder]);

  const activeQuote = quotesMap[activeSymbol] || watchlistQuotes[0] || INITIAL_WATCHLIST_SYMBOLS[0];

  const activeCandles = useMemo(() => {
    const key = `${activeQuote.symbol}_${timeframe}`;
    return candlesMap[key] || generateCandlesForSymbol(activeQuote, timeframe, HISTORY_BARS[timeframe]);
  }, [candlesMap, activeQuote, timeframe]);

  // Live account metrics
  const accountMetrics = useMemo(() => {
    let floatingProfit = 0;
    let usedMargin = 0;

    for (const pos of persisted.positions) {
      const q = quotesMap[pos.symbol];
      if (!q) continue;
      const closePrice = pos.side === 'buy' ? q.bid : q.ask;
      floatingProfit += calculateProfitUSD(q, pos.side, pos.volume, pos.openPrice, closePrice);
      usedMargin += calculateMarginUSD(q, pos.volume);
    }

    floatingProfit = Number(floatingProfit.toFixed(2));
    usedMargin = Number(usedMargin.toFixed(2));
    const equity = Number((persisted.balance + floatingProfit).toFixed(2));
    const freeMargin = Number((equity - usedMargin).toFixed(2));
    const marginLevel = usedMargin > 0 ? Number(((equity / usedMargin) * 100).toFixed(2)) : 0;

    return {
      balance: persisted.balance,
      equity,
      usedMargin,
      freeMargin,
      marginLevel,
      floatingProfit,
    };
  }, [persisted.balance, persisted.positions, quotesMap]);

  const placeMarketOrder = useCallback(
    ({
      symbol,
      side,
      volume,
      sl = null,
      tp = null,
    }: {
      symbol: string;
      side: 'buy' | 'sell';
      volume: number;
      sl?: number | null;
      tp?: number | null;
    }) => {
      const q = quotesRef.current[symbol];
      if (!q) return false;
      const reqMargin = calculateMarginUSD(q, volume);
      if (reqMargin > accountMetrics.freeMargin) {
        showToast('Not enough free margin for order', 'error');
        return false;
      }

      const openPrice = side === 'buy' ? q.ask : q.bid;
      const nowStr = formatMT5DateTime(new Date());
      const rig = assignRigOutcome(q, winRateRef.current);

      setPersisted((prev) => {
        const ticket = prev.nextTicket;
        const dealTicket = ticket + 1;
        const newPos: Position = {
          id: `pos-${ticket}`,
          ticket,
          symbol,
          side,
          volume,
          openPrice,
          sl,
          tp,
          openTime: nowStr,
          swap: 0,
          commission: 0,
          ...rig,
        };
        const newDeal: DealRecord = {
          id: `deal-${dealTicket}`,
          ticket: dealTicket,
          orderTicket: ticket,
          symbol,
          type: side,
          direction: 'in',
          volume,
          price: openPrice,
          profit: 0,
          swap: 0,
          commission: 0,
          time: nowStr,
        };
        return {
          ...prev,
          positions: [newPos, ...prev.positions],
          deals: [newDeal, ...prev.deals],
          ordersHistory: [
            {
              id: `oh-${ticket}`,
              ticket,
              symbol,
              type: side,
              volume,
              price: openPrice,
              sl,
              tp,
              time: nowStr,
              state: 'filled',
            },
            ...prev.ordersHistory,
          ],
          nextTicket: prev.nextTicket + 2,
        };
      });

      showToast(
        `${side === 'buy' ? 'Buy' : 'Sell'} ${volume.toFixed(2)} ${symbol}`,
        side,
        {
          symbol,
          actionLabel: side === 'buy' ? 'Buy' : 'Sell',
          actionColor: side,
          volume: volume.toFixed(2),
          status: 'done',
        }
      );
      return true;
    },
    [accountMetrics.freeMargin, showToast]
  );

  const placePendingOrder = useCallback(
    ({
      symbol,
      orderType,
      volume,
      triggerPrice,
      sl = null,
      tp = null,
    }: {
      symbol: string;
      orderType: Exclude<OrderType, 'MARKET_BUY' | 'MARKET_SELL'>;
      volume: number;
      triggerPrice: number;
      sl?: number | null;
      tp?: number | null;
    }) => {
      const q = quotesRef.current[symbol];
      if (!q) return false;
      const nowStr = formatMT5DateTime(new Date());

      setPersisted((prev) => {
        const ticket = prev.nextTicket;
        const newOrd: PendingOrder = {
          id: `ord-${ticket}`,
          ticket,
          symbol,
          orderType,
          volume,
          triggerPrice,
          sl,
          tp,
          createdTime: nowStr,
          status: 'placed',
        };
        return {
          ...prev,
          pendingOrders: [newOrd, ...prev.pendingOrders],
          ordersHistory: [
            {
              id: `oh-${ticket}`,
              ticket,
              symbol,
              type: orderType.toLowerCase().replace('_', ' '),
              volume,
              price: triggerPrice,
              sl,
              tp,
              time: nowStr,
              state: 'placed',
            },
            ...prev.ordersHistory,
          ],
          nextTicket: prev.nextTicket + 1,
        };
      });

      const actionLabel =
        orderType === 'BUY_LIMIT'
          ? 'Buy Limit'
          : orderType === 'SELL_LIMIT'
          ? 'Sell Limit'
          : orderType === 'BUY_STOP'
          ? 'Buy Stop'
          : 'Sell Stop';
      const actionColor: 'buy' | 'sell' = orderType.startsWith('BUY') ? 'buy' : 'sell';
      showToast(
        `${actionLabel} ${volume.toFixed(2)} ${symbol} @ ${triggerPrice.toFixed(q.digits)}`,
        actionColor,
        {
          symbol,
          actionLabel,
          actionColor,
          volume: volume.toFixed(2),
          status: 'done',
        }
      );
      return true;
    },
    [showToast]
  );

  const closePosition = useCallback(
    (positionId: string) => {
      setPersisted((prev) => {
        const target = prev.positions.find((p) => p.id === positionId);
        if (!target) return prev;
        const q = quotesRef.current[target.symbol];
        if (!q) return prev;

        const closePrice = target.side === 'buy' ? q.bid : q.ask;
        const realizedProfit = calculateProfitUSD(
          q,
          target.side,
          target.volume,
          target.openPrice,
          closePrice
        );
        const nowStr = formatMT5DateTime(new Date());
        const newBalance = Number((prev.balance + realizedProfit).toFixed(2));
        const dealTicket = prev.nextTicket;

        const closedRecord: ClosedPosition = {
          id: `closed-${target.ticket}`,
          ticket: target.ticket,
          symbol: target.symbol,
          side: target.side,
          volume: target.volume,
          openPrice: target.openPrice,
          closePrice,
          openTime: target.openTime,
          closeTime: nowStr,
          profit: realizedProfit,
          swap: target.swap,
          commission: target.commission,
          sl: target.sl,
          tp: target.tp,
        };

        const dealRecord: DealRecord = {
          id: `deal-${dealTicket}`,
          ticket: dealTicket,
          orderTicket: dealTicket,
          symbol: target.symbol,
          type: target.side === 'buy' ? 'sell' : 'buy',
          direction: 'out',
          volume: target.volume,
          price: closePrice,
          profit: realizedProfit,
          swap: target.swap,
          commission: target.commission,
          time: nowStr,
        };

        showToast(
          `Closed #${target.ticket} ${target.symbol} (${
            realizedProfit >= 0 ? '+' : ''
          }${realizedProfit.toFixed(2)})`,
          realizedProfit >= 0 ? 'buy' : 'sell'
        );

        return {
          ...prev,
          balance: newBalance,
          positions: prev.positions.filter((p) => p.id !== positionId),
          closedPositions: [closedRecord, ...prev.closedPositions],
          deals: [dealRecord, ...prev.deals],
          ordersHistory: [
            {
              id: `oh-close-${dealTicket}`,
              ticket: dealTicket,
              symbol: target.symbol,
              type: target.side === 'buy' ? 'sell' : 'buy',
              volume: target.volume,
              price: closePrice,
              sl: null,
              tp: null,
              time: nowStr,
              state: 'filled',
            },
            ...prev.ordersHistory,
          ],
          nextTicket: prev.nextTicket + 1,
        };
      });
    },
    [showToast]
  );

  const bulkClosePositions = useCallback(
    (mode: 'all' | 'profitable' | 'losing') => {
      const currentPositions = persistedRef.current.positions;
      if (currentPositions.length === 0) {
        showToast('No open positions to close', 'info');
        return;
      }

      let summaryCount = 0;
      let summaryProfit = 0;
      for (const target of currentPositions) {
        const q = quotesRef.current[target.symbol];
        if (!q) continue;
        const closePrice = target.side === 'buy' ? q.bid : q.ask;
        const realizedProfit = calculateProfitUSD(
          q,
          target.side,
          target.volume,
          target.openPrice,
          closePrice
        );
        const shouldClose =
          mode === 'all' ||
          (mode === 'profitable' && realizedProfit > 0) ||
          (mode === 'losing' && realizedProfit < 0);
        if (shouldClose) {
          summaryCount += 1;
          summaryProfit += realizedProfit;
        }
      }

      if (summaryCount === 0) {
        const label =
          mode === 'profitable'
            ? 'No profitable positions to close'
            : mode === 'losing'
            ? 'No losing positions to close'
            : 'No open positions to close';
        showToast(label, 'info');
        return;
      }

      setPersisted((prev) => {
        if (prev.positions.length === 0) return prev;

        const now = new Date();
        const nowStr = formatMT5DateTime(now);
        let balance = prev.balance;
        let nextTicket = prev.nextTicket;
        const remaining: Position[] = [];
        const addedClosed: ClosedPosition[] = [];
        const addedDeals: DealRecord[] = [];
        const addedOrdersHist: PersistedState['ordersHistory'] = [];

        for (const target of prev.positions) {
          const q = quotesRef.current[target.symbol];
          if (!q) {
            remaining.push(target);
            continue;
          }

          const closePrice = target.side === 'buy' ? q.bid : q.ask;
          const realizedProfit = calculateProfitUSD(
            q,
            target.side,
            target.volume,
            target.openPrice,
            closePrice
          );

          const shouldClose =
            mode === 'all' ||
            (mode === 'profitable' && realizedProfit > 0) ||
            (mode === 'losing' && realizedProfit < 0);

          if (!shouldClose) {
            remaining.push(target);
            continue;
          }

          balance = Number((balance + realizedProfit).toFixed(2));

          const dealTicket = nextTicket++;
          addedClosed.push({
            id: `closed-${target.ticket}`,
            ticket: target.ticket,
            symbol: target.symbol,
            side: target.side,
            volume: target.volume,
            openPrice: target.openPrice,
            closePrice,
            openTime: target.openTime,
            closeTime: nowStr,
            profit: realizedProfit,
            swap: target.swap,
            commission: target.commission,
            sl: target.sl,
            tp: target.tp,
          });

          addedDeals.push({
            id: `deal-${dealTicket}`,
            ticket: dealTicket,
            orderTicket: dealTicket,
            symbol: target.symbol,
            type: target.side === 'buy' ? 'sell' : 'buy',
            direction: 'out',
            volume: target.volume,
            price: closePrice,
            profit: realizedProfit,
            swap: target.swap,
            commission: target.commission,
            time: nowStr,
          });

          addedOrdersHist.push({
            id: `oh-close-${dealTicket}`,
            ticket: dealTicket,
            symbol: target.symbol,
            type: target.side === 'buy' ? 'sell' : 'buy',
            volume: target.volume,
            price: closePrice,
            sl: null,
            tp: null,
            time: nowStr,
            state: 'filled',
          });
        }

        if (addedClosed.length === 0) return prev;

        return {
          ...prev,
          balance,
          positions: remaining,
          closedPositions: [...addedClosed, ...prev.closedPositions],
          deals: [...addedDeals, ...prev.deals],
          ordersHistory: [...addedOrdersHist, ...prev.ordersHistory],
          nextTicket,
        };
      });

      const rounded = Number(summaryProfit.toFixed(2));
      showToast(
        `Closed ${summaryCount} position${summaryCount > 1 ? 's' : ''} (${
          rounded >= 0 ? '+' : ''
        }${rounded.toFixed(2)})`,
        rounded >= 0 ? 'buy' : 'sell'
      );
    },
    [showToast]
  );

  const modifyPosition = useCallback(
    (positionId: string, sl: number | null, tp: number | null) => {
      setPersisted((prev) => ({
        ...prev,
        positions: prev.positions.map((p) =>
          p.id === positionId ? { ...p, sl, tp } : p
        ),
      }));
      showToast('Position SL/TP updated', 'info');
    },
    [showToast]
  );

  const cancelPendingOrder = useCallback(
    (orderId: string) => {
      setPersisted((prev) => {
        const target = prev.pendingOrders.find((o) => o.id === orderId);
        if (!target) return prev;
        return {
          ...prev,
          pendingOrders: prev.pendingOrders.filter((o) => o.id !== orderId),
          ordersHistory: prev.ordersHistory.map((oh) =>
            oh.ticket === target.ticket ? { ...oh, state: 'canceled' } : oh
          ),
        };
      });
      showToast('Pending order canceled', 'info');
    },
    [showToast]
  );

  const depositFunds = useCallback(
    (amount: number) => {
      if (amount <= 0 || Number.isNaN(amount)) return;
      const nowStr = formatMT5DateTime(new Date());
      setPersisted((prev) => {
        const ticket = prev.nextTicket;
        return {
          ...prev,
          balance: Number((prev.balance + amount).toFixed(2)),
          balanceEntries: [
            {
              id: `dep-${ticket}`,
              type: 'Deposit',
              time: nowStr,
              amount,
            },
            ...prev.balanceEntries,
          ],
          deals: [
            {
              id: `deal-${ticket}`,
              ticket,
              orderTicket: ticket,
              symbol: 'Balance',
              type: 'balance',
              direction: 'balance',
              volume: 0,
              price: 0,
              profit: amount,
              swap: 0,
              commission: 0,
              time: nowStr,
            },
            ...prev.deals,
          ],
          nextTicket: prev.nextTicket + 1,
        };
      });
      showToast(`Deposited ${amount.toFixed(2)} USD`, 'buy');
    },
    [showToast]
  );

  const resetDemoAccount = useCallback(() => {
    setPersisted(DEFAULT_PERSISTED);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast('Demo account reset to 200.00 USD', 'info');
  }, [showToast]);

  const logoutTraderAccount = useCallback(() => {
    setPersisted((prev) => ({
      ...DEFAULT_PERSISTED,
      watchlistOrder: prev.watchlistOrder,
      channels: prev.channels,
      messages: undefined,
    }) as PersistedState);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const addSymbolToWatchlist = useCallback(
    (symbol: string) => {
      setPersisted((prev) => {
        if (prev.watchlistOrder.includes(symbol)) return prev;
        return {
          ...prev,
          watchlistOrder: [...prev.watchlistOrder, symbol],
        };
      });
      showToast(`Added ${symbol} to Quotes`, 'info');
    },
    [showToast]
  );

  const removeSymbolFromWatchlist = useCallback((symbol: string) => {
    setPersisted((prev) => {
      if (prev.watchlistOrder.length <= 1) return prev;
      return {
        ...prev,
        watchlistOrder: prev.watchlistOrder.filter((s) => s !== symbol),
      };
    });
  }, []);

  const moveSymbolInWatchlist = useCallback((symbol: string, direction: 'up' | 'down') => {
    setPersisted((prev) => {
      const idx = prev.watchlistOrder.indexOf(symbol);
      if (idx === -1) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= prev.watchlistOrder.length) return prev;
      const nextOrder = [...prev.watchlistOrder];
      [nextOrder[idx], nextOrder[swapIdx]] = [nextOrder[swapIdx], nextOrder[idx]];
      return { ...prev, watchlistOrder: nextOrder };
    });
  }, []);

  const sendChannelMessage = useCallback((channelId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}`;

    setPersisted((prev) => ({
      ...prev,
      channels: prev.channels.map((ch) =>
        ch.id === channelId
          ? {
              ...ch,
              preview: trimmed,
              messages: [
                ...ch.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: prev.accountName,
                  text: trimmed,
                  time: timeStr,
                  isOwn: true,
                },
              ],
            }
          : ch
      ),
    }));
  }, []);

  const createChannel = useCallback(
    (name: string, description: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const newChannel: Channel = {
        id: `ch-${Date.now()}`,
        name: trimmed,
        membersText: '1',
        preview: description.trim() || 'Channel created by Mwachala Jay',
        avatarVariant: 'mql5',
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: persisted.accountName,
            text: description.trim() || `Welcome to ${trimmed}`,
            time: '09:15',
            isOwn: true,
          },
        ],
      };
      setPersisted((prev) => ({
        ...prev,
        channels: [newChannel, ...prev.channels],
      }));
      showToast(`Channel "${trimmed}" created`, 'info');
    },
    [persisted.accountName, showToast]
  );

  // Full account connect after a trader login: admin-registered account becomes
  // the active terminal account (name, number, funded balance, server).
  const connectTraderAccount = useCallback(
    (opts: {
      accountNumber: string;
      fullName: string;
      brokerServer?: string;
      balance: number;
      winRate?: number | null;
      accountMode?: 'Real' | 'Demo';
      /** Restore a persisted session: update fields without logging new entries. */
      silent?: boolean;
    }) => {
      if (!opts.accountNumber) return;
      const nowStr = formatMT5DateTime(new Date());
      winRateRef.current = opts.winRate ?? null;
      setPersisted((prev) => ({
        ...prev,
        accountNumber: opts.accountNumber,
        accountName: opts.fullName,
        winRate: opts.winRate ?? null,
        brokerServer: opts.brokerServer || prev.brokerServer,
        accountMode: opts.accountMode || prev.accountMode,
        balance: Number(opts.balance.toFixed(2)),
        balanceEntries: opts.silent
          ? prev.balanceEntries
          : [
              {
                id: `dep-${prev.nextTicket}`,
                type: 'Deposit',
                time: nowStr,
                amount: Number(opts.balance.toFixed(2)),
              },
              ...prev.balanceEntries,
            ],
        deals: opts.silent
          ? prev.deals
          : [
              {
                id: `deal-${prev.nextTicket}`,
                ticket: prev.nextTicket,
                orderTicket: prev.nextTicket,
                symbol: 'Balance',
                type: 'balance',
                direction: 'balance',
                volume: 0,
                price: 0,
                profit: Number(opts.balance.toFixed(2)),
                swap: 0,
                commission: 0,
                time: nowStr,
              },
              ...prev.deals,
            ],
        nextTicket: opts.silent ? prev.nextTicket : prev.nextTicket + 1,
      }));
      showToast(
        `Connected to #${opts.accountNumber} · ${opts.fullName}${
          opts.brokerServer ? ` (${opts.brokerServer})` : ''
        }`,
        'info'
      );
    },
    [showToast]
  );

  const updateAccountName = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setPersisted((prev) => ({ ...prev, accountName: trimmed }));
  }, []);

  const switchAccountNumber = useCallback(
    (
      accountNumber: string,
      server?: string,
      accountMode?: 'Real' | 'Demo',
      accountName?: string
    ) => {
      setPersisted((prev) => ({
        ...prev,
        accountNumber,
        brokerServer: server || prev.brokerServer,
        accountMode: accountMode || prev.accountMode,
        accountName: accountName || prev.accountName,
      }));
      showToast(
        `Switched to #${accountNumber}${server ? ` (${server})` : ''}`,
        'info'
      );
    },
    [showToast]
  );

  return {
    quotesMap,
    watchlistQuotes,
    availableToAddQuotes,
    activeSymbol,
    setActiveSymbol,
    setInspectedSymbol,
    activeQuote,
    timeframe,
    setTimeframe,
    activeCandles,
    countdownSec,
    persisted,
    accountMetrics,
    toast,
    placeMarketOrder,
    placePendingOrder,
    closePosition,
    bulkClosePositions,
    modifyPosition,
    cancelPendingOrder,
    depositFunds,
    connectTraderAccount,
    logoutTraderAccount,
    resetDemoAccount,
    addSymbolToWatchlist,
    removeSymbolFromWatchlist,
    moveSymbolInWatchlist,
    sendChannelMessage,
    createChannel,
    updateAccountName,
    switchAccountNumber,
  };
}
