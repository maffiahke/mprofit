'use client';

/**
 * Chart view ported 1:1 from the reference chart-1.html:
 * TradingView lightweight-charts on a dark #0b0b0f panel, real history from
 * TwelveData (with synthetic-feed fallback), live candles from the terminal
 * tick engine, lazy older-bar loading on scroll-left, TradingView-style
 * SELL/BUY buttons and a live stats bottom bar.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createChart,
  CrosshairMode,
  LineStyle,
  type IChartApi,
  type ISeriesApi,
  type IPriceLine,
  type LogicalRange,
  type UTCTimestamp,
} from 'lightweight-charts';
import type { Candle, PendingOrder, Position, SymbolQuote, Timeframe } from '@/types/trading';

interface ChartViewProps {
  quote: SymbolQuote;
  allQuotes: SymbolQuote[];
  candles: Candle[];
  timeframe: Timeframe;
  countdownSec: number;
  positions: Position[];
  pendingOrders: PendingOrder[];
  onChangeSymbol: (symbol: string) => void;
  onChangeTimeframe: (tf: Timeframe) => void;
  onQuickTrade: (side: 'buy' | 'sell', volume: number) => void;
  onOpenNewOrder: (symbol: string) => void;
  onOpenDrawer: () => void;
  onPlacePendingOrder: (args: {
    symbol: string;
    orderType: 'BUY_LIMIT' | 'SELL_LIMIT' | 'BUY_STOP' | 'SELL_STOP';
    volume: number;
    triggerPrice: number;
    sl?: number | null;
    tp?: number | null;
  }) => boolean;
  isDesktopPanel?: boolean;
}

/* ============================ CONFIG ============================ */
const TWELVEDATA_KEY = '33d3e9a628ac45d1ad94f961cf7ed93d';
const TWELVEDATA_URL = 'https://api.twelvedata.com/time_series';

const INITIAL_BARS = 300;
const PAGE_BARS = 500;
const MAX_BARS = 5000;
const PREFETCH_BARS = 20;
const HISTORY_DAYS = 150;
const FLAT_FILTER_THRESHOLD = 0.2;

const TF_SECONDS: Record<Timeframe, number> = {
  M1: 60,
  M5: 300,
  M15: 900,
  M30: 1800,
  H1: 3600,
  H4: 14400,
  D1: 86400,
  W1: 604800,
  MN: 2592000,
};

const TD_INTERVAL: Record<Timeframe, string> = {
  M1: '1min',
  M5: '5min',
  M15: '15min',
  M30: '30min',
  H1: '1h',
  H4: '4h',
  D1: '1day',
  W1: '1week',
  MN: '1month',
};

const TF_BTNS: { tf: Timeframe; label: string }[] = [
  { tf: 'M1', label: '1m' },
  { tf: 'M5', label: '5m' },
  { tf: 'M15', label: '15m' },
  { tf: 'M30', label: '30m' },
  { tf: 'H1', label: '1H' },
  { tf: 'H4', label: '4H' },
  { tf: 'D1', label: '1D' },
];

/* ============================ SYMBOL MAPPING ============================ */

/** Map an engine symbol (EURUSD.m, XAUUSD.m, BTCUSD.m) to a TwelveData pair. */
function toTwelveData(code: string): string | null {
  const base = code.replace(/\.m$/i, '').toUpperCase();
  if (/^[A-Z]{6}$/.test(base)) return `${base.slice(0, 3)}/${base.slice(3)}`;
  const metals: Record<string, string> = {
    XAUUSD: 'XAU/USD',
    XAGUSD: 'XAG/USD',
    BTCUSD: 'BTC/USD',
    ETHUSD: 'ETH/USD',
    XPTUSD: 'XPT/USD',
    XPDUSD: 'XPD/USD',
  };
  if (metals[base]) return metals[base];
  const m = base.match(/^(XAU|XAG|BTC|ETH|XPT|XPD)([A-Z]{3})$/);
  if (m) return `${m[1]}/${m[2]}`;
  return null;
}

function pipOf(digits: number): number {
  if (digits <= 1) return 1;
  if (digits === 2) return 0.01;
  return Math.pow(10, -(digits - 1));
}

/* ============================ VALIDATION / CLEANING ============================ */

interface RawCandle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

function isValidCandle(c: RawCandle | null | undefined): c is RawCandle {
  if (!c) return false;
  if (!Number.isFinite(c.time) || c.time <= 0) return false;
  if (!Number.isFinite(c.open) || c.open <= 0) return false;
  if (!Number.isFinite(c.high) || c.high <= 0) return false;
  if (!Number.isFinite(c.low) || c.low <= 0) return false;
  if (!Number.isFinite(c.close) || c.close <= 0) return false;
  if (c.high < Math.max(c.open, c.close)) return false;
  if (c.low > Math.min(c.open, c.close)) return false;
  if (c.high < c.low) return false;
  return true;
}

function mergeCandles(list: RawCandle[]): RawCandle[] {
  const map = new Map<number, RawCandle>();
  for (const c of list) {
    if (!isValidCandle(c)) continue;
    map.set(c.time, c);
  }
  return Array.from(map.values()).sort((a, b) => a.time - b.time);
}

function dropFormingCandle(candles: RawCandle[], tf: Timeframe): RawCandle[] {
  const sec = TF_SECONDS[tf];
  const nowBucket = Math.floor(Date.now() / 1000 / sec) * sec;
  return candles.filter((c) => c.time < nowBucket);
}

function clipToRange(candles: RawCandle[], tf: Timeframe, days: number): RawCandle[] {
  const sec = TF_SECONDS[tf];
  const nowBucket = Math.floor(Date.now() / 1000 / sec) * sec;
  const minTime = nowBucket - days * 86400;
  return candles.filter((c) => c.time >= minTime && c.time < nowBucket);
}

function sanitizeSeries(candles: RawCandle[]): RawCandle[] {
  if (!Array.isArray(candles) || candles.length === 0) return [];
  const out: RawCandle[] = [];
  let lastTime = -Infinity;
  for (const c of candles) {
    if (!isValidCandle(c)) continue;
    if (c.time <= lastTime) continue;
    out.push(c);
    lastTime = c.time;
  }
  return out;
}

function dropFlatCandles(candles: RawCandle[], thresholdPct = FLAT_FILTER_THRESHOLD): RawCandle[] {
  if (!Array.isArray(candles) || candles.length < 20) return candles;
  const ranges = candles.map((c) => c.high - c.low).filter((r) => Number.isFinite(r) && r > 0);
  if (ranges.length === 0) return candles;
  const sorted = ranges.slice().sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  if (!Number.isFinite(median) || median <= 0) return candles;
  const floor = median * thresholdPct;
  return candles.filter((c) => c.high - c.low >= floor);
}

/**
 * Shift a fetched history series so its last close lines up with the terminal's
 * live feed price — the handoff from real history to the live tick stream is
 * then invisible (no spike candle at the seam).
 */
function alignCandlesToFeed(candles: RawCandle[], feedMid: number): RawCandle[] {
  if (candles.length === 0 || !Number.isFinite(feedMid) || feedMid <= 0) return candles;
  const lastClose = candles[candles.length - 1].close;
  const delta = feedMid - lastClose;
  if (Math.abs(delta) < 1e-9) return candles;
  return candles.map((c) => ({
    time: c.time,
    open: c.open + delta,
    high: c.high + delta,
    low: c.low + delta,
    close: c.close + delta,
  }));
}

/* ============================ TWELVEDATA FETCH ============================ */

function parseTwelveDataTime(dt: unknown): number {
  if (typeof dt !== 'string') return NaN;
  if (/Z$|[+-]\d{2}:?\d{2}$/.test(dt)) {
    return Math.floor(new Date(dt).getTime() / 1000);
  }
  const isoish = dt.includes('T') ? dt : dt.replace(' ', 'T');
  return Math.floor(new Date(`${isoish}Z`).getTime() / 1000);
}

async function fetchHistoryTwelveData(
  tdSymbol: string,
  tf: Timeframe,
  bars: number,
  endTimeSec: number | null = null
): Promise<RawCandle[]> {
  const interval = TD_INTERVAL[tf];
  let url =
    `${TWELVEDATA_URL}` +
    `?symbol=${encodeURIComponent(tdSymbol)}` +
    `&interval=${encodeURIComponent(interval)}` +
    `&outputsize=${bars}` +
    `&order=DESC` +
    `&timezone=UTC` +
    `&apikey=${encodeURIComponent(TWELVEDATA_KEY)}`;

  if (endTimeSec != null) {
    const d = new Date(endTimeSec * 1000);
    const fmtDT = d.toISOString().slice(0, 19).replace('T', ' ');
    url += `&end_date=${encodeURIComponent(fmtDT)}`;
  }

  const res = await fetch(url);
  if (!res.ok) throw new Error(`TwelveData HTTP ${res.status}`);

  const data = await res.json();
  if (data.status === 'error' || data.code) {
    throw new Error(data.message || 'TwelveData error');
  }
  if (!Array.isArray(data.values)) {
    throw new Error('TwelveData malformed response');
  }

  const values = data.values.slice().reverse();
  return values
    .map((v: { datetime: string; open: string; high: string; low: string; close: string }) => {
      const t = parseTwelveDataTime(v.datetime);
      const candle: RawCandle = {
        time: t,
        open: Number(v.open),
        high: Number(v.high),
        low: Number(v.low),
        close: Number(v.close),
      };
      return isValidCandle(candle) ? candle : null;
    })
    .filter(Boolean) as RawCandle[];
}

/* ============================ AGGREGATOR ============================ */

class CandleAggregator {
  bucket: number;
  max: number;
  candles: RawCandle[] = [];
  onUpdate: ((candle: RawCandle, isNew: boolean) => void) | null = null;
  seamBridgeDone = false;

  constructor(bucketSeconds: number, max = MAX_BARS) {
    this.bucket = bucketSeconds;
    this.max = max;
  }

  seed(list: RawCandle[], tf: Timeframe) {
    let arr = mergeCandles(list);
    arr = dropFormingCandle(arr, tf);
    arr = sanitizeSeries(arr);
    this.candles = arr.slice(-this.max);
    this.seamBridgeDone = false;
  }

  prependOlder(olderList: RawCandle[]): number {
    if (!Array.isArray(olderList) || olderList.length === 0) return 0;
    const existing = new Set(this.candles.map((c) => c.time));
    const fresh = olderList.filter((c) => isValidCandle(c) && !existing.has(c.time));
    if (fresh.length === 0) return 0;
    const merged = mergeCandles([...fresh, ...this.candles]);
    this.candles = merged.slice(-this.max);
    return fresh.length;
  }

  push(price: number, tsMs: number): RawCandle | null {
    if (!Number.isFinite(price) || price <= 0) return null;
    if (!Number.isFinite(tsMs)) return null;
    if (this.candles.length === 0) return null;

    const t = Math.floor(tsMs / 1000);
    const bucketStart = t - (t % this.bucket);
    const last = this.candles[this.candles.length - 1];

    if (bucketStart < last.time) return null;

    if (bucketStart === last.time) {
      last.high = Math.max(last.high, price);
      last.low = Math.min(last.low, price);
      last.close = price;
      this.seamBridgeDone = true;
      if (this.onUpdate) this.onUpdate(last, false);
      return last;
    }

    const openPrice = !this.seamBridgeDone && last ? last.close : price;
    const c: RawCandle = {
      time: bucketStart,
      open: openPrice,
      high: Math.max(openPrice, price),
      low: Math.min(openPrice, price),
      close: price,
    };
    if (!isValidCandle(c)) return null;

    this.candles.push(c);
    if (this.candles.length > this.max) this.candles.shift();
    this.seamBridgeDone = true;
    if (this.onUpdate) this.onUpdate(c, true);
    return c;
  }
}

/* ============================ CACHES ============================ */

const aggregators = new Map<string, CandleAggregator>();
const reachedHistoryStart = new Set<string>();
const fallbackKeys = new Set<string>();

function getAggregator(code: string, tf: Timeframe): CandleAggregator {
  const key = `${code}|${tf}`;
  let agg = aggregators.get(key);
  if (!agg) {
    agg = new CandleAggregator(TF_SECONDS[tf], MAX_BARS);
    aggregators.set(key, agg);
  }
  return agg;
}

/* ============================ COMPONENT ============================ */

export function ChartView({
  quote,
  candles,
  timeframe,
  positions,
  onChangeTimeframe,
  onQuickTrade,
  onOpenDrawer,
}: ChartViewProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const chartApiRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const priceLinesRef = useRef<IPriceLine[]>([]);

  const [live, setLive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [emptyTitle, setEmptyTitle] = useState('Loading history…');
  const [emptySub, setEmptySub] = useState('');
  const [showEmpty, setShowEmpty] = useState(false);
  const [lazySpin, setLazySpin] = useState(false);
  const [stats, setStats] = useState({ bars: 0, span: '—', ticks: 0 });
  const [autoFollow, setAutoFollow] = useState(true);

  const autoFollowRef = useRef(true);
  autoFollowRef.current = autoFollow;

  const lazyInFlightRef = useRef(false);
  const loadTokenRef = useRef(0);
  const tickCountRef = useRef(0);

  const code = quote.symbol;
  const aggKey = `${code}|${timeframe}`;

  const digits = quote.digits;
  const pip = pipOf(digits);
  const spread = quote.ask - quote.bid;

  const fmt = useCallback(
    (v: number) =>
      v.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits }),
    [digits]
  );

  /* -------- chart creation (reference styling) -------- */
  useEffect(() => {
    if (!chartRef.current) return;
    const chart = createChart(chartRef.current, {
      layout: { background: { color: '#0b0b0f' }, textColor: '#8a8a94' },
      grid: {
        vertLines: { color: 'rgba(212,255,0,.05)' },
        horzLines: { color: 'rgba(212,255,0,.05)' },
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        borderColor: '#23232b',
        rightOffset: 12,
        shiftVisibleRangeOnNewBar: true,
      },
      rightPriceScale: { borderColor: '#23232b' },
      crosshair: { mode: CrosshairMode.Normal },
      handleScroll: true,
      handleScale: true,
      width: chartRef.current.clientWidth,
      height: chartRef.current.clientHeight,
    });
    const series = chart.addCandlestickSeries({
      upColor: '#00ff88',
      downColor: '#ff3e3e',
      borderVisible: false,
      wickUpColor: '#00ff88',
      wickDownColor: '#ff3e3e',
    });
    chartApiRef.current = chart;
    seriesRef.current = series;

    const ro = new ResizeObserver(() => {
      if (!chartRef.current) return;
      chart.applyOptions({
        width: chartRef.current.clientWidth,
        height: chartRef.current.clientHeight,
      });
    });
    ro.observe(chartRef.current);

    return () => {
      ro.disconnect();
      chart.remove();
      chartApiRef.current = null;
      seriesRef.current = null;
      priceLinesRef.current = [];
    };
  }, []);

  /* -------- scroll handling: auto-follow + lazy load -------- */
  const triggerLazyLoad = useCallback(async () => {
    if (lazyInFlightRef.current) return;
    const agg = aggregators.get(aggKey);
    if (!agg || agg.candles.length === 0) return;
    if (reachedHistoryStart.has(aggKey)) return;
    if (fallbackKeys.has(aggKey)) return;

    const oldestLoaded = agg.candles[0].time;
    const sec = TF_SECONDS[timeframe];
    const nowBucket = Math.floor(Date.now() / 1000 / sec) * sec;
    const oldestAllowed = nowBucket - HISTORY_DAYS * 86400;
    if (oldestLoaded <= oldestAllowed) {
      reachedHistoryStart.add(aggKey);
      return;
    }

    const tdSymbol = toTwelveData(code);
    if (!tdSymbol) {
      reachedHistoryStart.add(aggKey);
      return;
    }

    lazyInFlightRef.current = true;
    setLazySpin(true);

    try {
      const older = await fetchHistoryTwelveData(tdSymbol, timeframe, PAGE_BARS, oldestLoaded - 1);
      let cleanOlder = sanitizeSeries(older);
      cleanOlder = dropFlatCandles(cleanOlder);

      if (cleanOlder.length === 0) {
        reachedHistoryStart.add(aggKey);
        return;
      }

      const chart = chartApiRef.current;
      const prevRange = chart?.timeScale().getVisibleLogicalRange() ?? null;
      const added = agg.prependOlder(cleanOlder);
      if (added === 0) {
        reachedHistoryStart.add(aggKey);
        return;
      }
      seriesRef.current?.setData(agg.candles as never);
      if (prevRange) {
        chart?.timeScale().setVisibleLogicalRange({
          from: prevRange.from + added,
          to: prevRange.to + added,
        } as LogicalRange);
      }
      setStats((s) => ({ ...s, bars: agg.candles.length }));
    } catch {
      reachedHistoryStart.add(aggKey);
    } finally {
      lazyInFlightRef.current = false;
      setLazySpin(false);
    }
  }, [aggKey, code, timeframe]);

  useEffect(() => {
    const chart = chartApiRef.current;
    if (!chart) return;
    const handler = (range: LogicalRange | null) => {
      if (!range) return;
      const agg = aggregators.get(aggKey);
      if (!agg) return;
      const total = agg.candles.length;
      setAutoFollow(range.to >= total - 3);
      if (range.from <= PREFETCH_BARS) triggerLazyLoad();
    };
    chart.timeScale().subscribeVisibleLogicalRangeChange(handler);
    return () => chart.timeScale().unsubscribeVisibleLogicalRangeChange(handler);
  }, [aggKey, triggerLazyLoad]);

  /* -------- position price lines -------- */
  useEffect(() => {
    const series = seriesRef.current;
    if (!series) return;
    for (const line of priceLinesRef.current) {
      try {
        series.removePriceLine(line);
      } catch {
        // series disposed
      }
    }
    priceLinesRef.current = [];
    for (const pos of positions) {
      if (pos.symbol !== code) continue;
      try {
        priceLinesRef.current.push(
          series.createPriceLine({
            price: pos.openPrice,
            color: pos.side === 'buy' ? '#2962ff' : '#ff3e3e',
            lineWidth: 1,
            lineStyle: LineStyle.Dashed,
            axisLabelVisible: true,
            title: `${pos.side} ${pos.volume.toFixed(2)}`,
          })
        );
      } catch {
        // ignore
      }
    }
  }, [positions, code]);

  /* -------- history load (TwelveData, synthetic fallback) -------- */
  useEffect(() => {
    const token = ++loadTokenRef.current;
    const agg = getAggregator(code, timeframe);
    const key = aggKey;

    const paint = () => {
      if (token !== loadTokenRef.current) return;
      seriesRef.current?.setData(agg.candles as never);
      const total = agg.candles.length;
      const from = Math.max(0, total - 120 - 12);
      try {
        chartApiRef.current
          ?.timeScale()
          .setVisibleLogicalRange({ from, to: total - 1 + 12 } as LogicalRange);
      } catch {
        // ignore
      }
      setStats((s) => ({
        ...s,
        bars: total,
        span:
          total >= 2
            ? `${((agg.candles[total - 1].time - agg.candles[0].time) / 86400).toFixed(1)}d`
            : '—',
      }));
      setShowEmpty(false);
    };

    if (agg.candles.length > 0) {
      paint();
      return;
    }

    // Seed preview from the terminal feed immediately so the chart is never blank
    if (candles.length > 0) {
      agg.seed(
        candles.map((c) => ({ time: c.time, open: c.open, high: c.high, low: c.low, close: c.close })),
        timeframe
      );
      paint();
    }

    const tdSymbol = toTwelveData(code);
    if (!tdSymbol) {
      fallbackKeys.add(key);
      setLoading(false);
      setShowEmpty(agg.candles.length === 0);
      return;
    }

    setLoading(true);
    setShowEmpty(agg.candles.length === 0);
    setEmptyTitle('Loading history…');
    setEmptySub(`Fetching ${INITIAL_BARS} ${code} bars.`);

    fetchHistoryTwelveData(tdSymbol, timeframe, INITIAL_BARS, null)
      .then((bars) => {
        if (token !== loadTokenRef.current) return;
        let cleaned = mergeCandles(bars);
        cleaned = clipToRange(cleaned, timeframe, HISTORY_DAYS);
        cleaned = sanitizeSeries(cleaned);
        cleaned = dropFlatCandles(cleaned);
        if (cleaned.length === 0) throw new Error('TwelveData returned no bars');
        cleaned = alignCandlesToFeed(cleaned, (quote.bid + quote.ask) / 2);
        agg.seed(cleaned, timeframe);
        agg.onUpdate = (candle) => {
          if (!isValidCandle(candle)) return;
          try {
            seriesRef.current?.update({
              time: candle.time as UTCTimestamp,
              open: candle.open,
              high: candle.high,
              low: candle.low,
              close: candle.close,
            });
          } catch {
            // ignore transient update errors
          }
        };
        paint();
        setLive(true);
      })
      .catch((e: Error) => {
        if (token !== loadTokenRef.current) return;
        // Real history unavailable — keep the terminal feed's synthetic candles
        fallbackKeys.add(key);
        if (agg.candles.length === 0 && candles.length > 0) {
          agg.seed(
            candles.map((c) => ({
              time: c.time,
              open: c.open,
              high: c.high,
              low: c.low,
              close: c.close,
            })),
            timeframe
          );
        }
        if (agg.candles.length === 0) {
          setEmptyTitle('History not available');
          setEmptySub(e.message);
          setShowEmpty(true);
        } else {
          paint();
        }
      })
      .finally(() => {
        if (token === loadTokenRef.current) setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aggKey]);

  /* -------- live ticks from the terminal feed -------- */
  useEffect(() => {
    const agg = aggregators.get(aggKey);
    if (!agg) return;
    tickCountRef.current += 1;
    const mid = (quote.bid + quote.ask) / 2;
    const pushed = agg.push(mid, Date.now());
    if (pushed) {
      setStats((s) => ({
        ...s,
        bars: agg.candles.length,
        ticks: tickCountRef.current,
        span:
          agg.candles.length >= 2
            ? `${((agg.candles[agg.candles.length - 1].time - agg.candles[0].time) / 86400).toFixed(1)}d`
            : s.span,
      }));
    }
    if (autoFollowRef.current) {
      try {
        chartApiRef.current?.timeScale().scrollToRealTime();
      } catch {
        // ignore
      }
    }
  }, [quote, aggKey]);

  const retry = useCallback(() => {
    const tdSymbol = toTwelveData(code);
    if (!tdSymbol) return;
    reachedHistoryStart.delete(aggKey);
    fallbackKeys.delete(aggKey);
    aggregators.delete(aggKey);
    const token = ++loadTokenRef.current;
    setLoading(true);
    setShowEmpty(false);
    fetchHistoryTwelveData(tdSymbol, timeframe, INITIAL_BARS, null)
      .then((bars) => {
        if (token !== loadTokenRef.current) return;
        let cleaned = mergeCandles(bars);
        cleaned = clipToRange(cleaned, timeframe, HISTORY_DAYS);
        cleaned = sanitizeSeries(cleaned);
        cleaned = dropFlatCandles(cleaned);
        if (cleaned.length === 0) throw new Error('TwelveData returned no bars');
        cleaned = alignCandlesToFeed(cleaned, (quote.bid + quote.ask) / 2);
        const agg = getAggregator(code, timeframe);
        agg.seed(cleaned, timeframe);
        agg.onUpdate = (candle) => {
          if (!isValidCandle(candle)) return;
          try {
            seriesRef.current?.update({
              time: candle.time as UTCTimestamp,
              open: candle.open,
              high: candle.high,
              low: candle.low,
              close: candle.close,
            });
          } catch {
            // ignore
          }
        };
        seriesRef.current?.setData(agg.candles as never);
        setLive(true);
      })
      .catch((e: Error) => {
        setEmptyTitle('History not available');
        setEmptySub(e.message);
        setShowEmpty(true);
      })
      .finally(() => setLoading(false));
  }, [aggKey, code, timeframe]);

  const statusText = useMemo(() => (live ? 'Live' : loading ? 'Connecting…' : 'Feed'), [live, loading]);

  return (
    <div className="flex flex-col h-full bg-[#050505]">
      {/* Top bar — symbol pill, live status, TradingView-style SELL/BUY */}
      <header className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#0f0f12] border-b border-[#23232b] shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenDrawer}
            className="flex items-center gap-2 bg-[#1a1a1f] border border-[#23232b] rounded-full px-3.5 py-2 cursor-pointer transition-colors hover:border-[#d4ff00]"
          >
            <span className="text-[14px] font-extrabold tracking-[0.5px] text-[#d4ff00]">
              {code.replace(/\.m$/i, '')}
            </span>
            <span className="text-[10px] text-[#8a8a94]">▼</span>
          </button>
          <span
            className={`w-2 h-2 rounded-full shrink-0 transition-colors ${
              live ? 'bg-[#00ff88] shadow-[0_0_10px_#00ff88] animate-pulse' : 'bg-[#ff3e3e] shadow-[0_0_10px_#ff3e3e]'
            }`}
          />
          <span className="text-[11px] text-[#8a8a94] font-semibold uppercase tracking-[1px]">
            {statusText}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onQuickTrade('sell', 0.01)}
            className="flex flex-col items-start justify-center min-w-[110px] px-3.5 py-1.5 rounded-md bg-[#ff3e3e] text-white transition-all hover:brightness-110 active:translate-y-0"
          >
            <span className="text-[10px] font-extrabold uppercase tracking-[1px] opacity-90">Sell</span>
            <span className="text-[15px] font-extrabold tabular-nums mt-px">{fmt(quote.bid)}</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickTrade('buy', 0.01)}
            className="flex flex-col items-start justify-center min-w-[110px] px-3.5 py-1.5 rounded-md bg-[#2962ff] text-white transition-all hover:brightness-110 active:translate-y-0"
          >
            <span className="text-[10px] font-extrabold uppercase tracking-[1px] opacity-90">Buy</span>
            <span className="text-[15px] font-extrabold tabular-nums mt-px">{fmt(quote.ask)}</span>
          </button>
        </div>
      </header>

      {/* Timeframe bar */}
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0f0f12] border-b border-[#23232b] overflow-x-auto shrink-0 [scrollbar-width:none]">
        {TF_BTNS.map(({ tf, label }) => (
          <button
            key={tf}
            type="button"
            onClick={() => onChangeTimeframe(tf)}
            className={`shrink-0 rounded-md px-3 py-[5px] text-[11px] font-extrabold tracking-[0.5px] transition-all ${
              timeframe === tf
                ? 'bg-[#d4ff00] text-black border border-[#d4ff00]'
                : 'bg-[#1a1a1f] text-[#8a8a94] border border-[#23232b] hover:text-white hover:border-[#333]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div ref={wrapRef} className="relative flex-1 min-h-0 bg-[#0b0b0f]">
        <div ref={chartRef} className="w-full h-full" />

        {/* Lazy-load spinner */}
        <div
          className={`absolute top-3 left-1/2 -translate-x-1/2 bg-[#0f0f12]/90 border border-[#23232b] rounded-full px-4 py-1.5 text-[11px] font-bold tracking-[1px] text-[#ffaa00] items-center gap-2 pointer-events-none z-10 ${
            lazySpin ? 'flex' : 'hidden'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full border-2 border-[#ffaa004d] border-t-[#ffaa00] animate-spin" />
          Loading older bars…
        </div>

        {/* Empty / error state */}
        {showEmpty && (
          <div className="absolute inset-0 z-[5] flex flex-col items-center justify-center gap-3 text-center text-[#8a8a94] px-5 pointer-events-none">
            <div className="text-[32px] text-[#ff3e3e] opacity-60">⚠</div>
            <div className="text-[14px] font-bold text-white">{emptyTitle}</div>
            <div className="text-[12px] max-w-[340px] leading-[1.5]">{emptySub}</div>
            <button
              type="button"
              onClick={retry}
              className="pointer-events-auto mt-1.5 bg-[#d4ff00] text-black border-none rounded-full px-5 py-2 text-[12px] font-extrabold tracking-[0.5px] cursor-pointer hover:bg-white"
            >
              Retry
            </button>
          </div>
        )}
      </div>

      {/* Bottom stats bar */}
      <footer className="flex items-center justify-between gap-3 px-4 py-2 bg-[#0f0f12] border-t border-[#23232b] text-[11px] text-[#8a8a94] shrink-0">
        <div className="flex items-center gap-4 tabular-nums">
          <span>
            Spread <strong className="text-white font-bold">{fmt(spread)}</strong>
          </span>
          <span>
            Pips <strong className="text-white font-bold">{(spread / pip).toFixed(1)}</strong>
          </span>
        </div>
        <div className="flex items-center gap-4 tabular-nums">
          <span>
            Bars <strong className="text-white font-bold">{stats.bars}</strong>
          </span>
          <span>
            Span <strong className="text-white font-bold">{stats.span}</strong>
          </span>
          <span>
            Ticks <strong className="text-white font-bold">{stats.ticks}</strong>
          </span>
        </div>
      </footer>
    </div>
  );
}
