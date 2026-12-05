'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Copy,
  Menu,
  Minus,
  Plus,
  Shapes,
  SlidersVertical,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Candle,
  ChartIndicators,
  PendingOrder,
  Position,
  SymbolQuote,
  Timeframe,
} from '@/types/trading';
import { calculateMarginUSD, isMarketOpenNow, splitPriceForMT5 } from '@/lib/market-data';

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

const TIMEFRAMES: Timeframe[] = ['M1', 'M5', 'M15', 'M30', 'H1', 'H4', 'D1', 'W1', 'MN'];
const LOT_STEPS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1.0, 2.0, 5.0];

function formatCountdown(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatAxisDate(ts: number, timeframe: Timeframe): string {
  const d = new Date(ts * 1000);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = d.getUTCDate();
  const mon = months[d.getUTCMonth()];
  if (timeframe === 'D1' || timeframe === 'W1' || timeframe === 'MN') {
    return `${day} ${mon}`;
  }
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${day} ${mon} ${hh}:${mm}`;
}

// Wave glyph extracted 1:1 from the MT5 indicators reference image (32x29 px
// crop). The alpha mask reproduces the reference bitmap exactly; currentColor
// keeps it themable (slate/blue/white contexts).
const WAVE_MASK_HREF =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAdCAYAAADLnm6HAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAO2SURBVEhLtZY5iFRZFIZdu90QFQV11MQFwUDUQMREQQMZnEQRMRYRIwfcIhMDAxF1JtLExHCCcUEQwUR0cJ1J3DBwAcEVx323/L6i/uLW69ctiF3w1a137zn/Offc5dWARqPR3wxu4e+1cBsuwgQYUjXuT7bCR/gA7+EADK4z/Nk4+1/AwCZg8BewFIbWOQxsUTcmGe+NOp/dYPAv8B90wyCpM+5LSMpgMqTy7Iy7IPYj4CUYXJaBNibQXQqHOlH7R8IMmAbtGYC2trFVfChEbyV8hsdwHLTRvzkeo5IIBQOsgGfg+llKd7LJJIkkUPpH73fYCOoYWD+X5AlsiVFJBMSZrAEDW7607+A1TILST3vLnwQSdCpsgucQHTVexbkkQjoPg6cQhwfwP+Q4HYXST0zAinjOV8MN0NaPwbMZ1TxXDRwMLkcgs3YNx8FiMBn7ZTrob9BRsAAug2MG/tTCwKLOWVCnq7cEfHb2ma0JLAGTcvw0fAU312awzLPB851AJuC4rf3X4DfIKbHtuIjKBAy0DTLTm+CyiOPrIYFOgWK7Ws8mm9vuLrgJHdevvftbz81T4GBdApdAkUfwK1hij+JwmAJWIGup8GR4CO7uP0FbZzoW5rd+N4MWDPQrZVUkwUfDQXBNDajAFXgL/4A2t8ASm8RCiEY0J8Lf4Ph5KGNIM4kygZRX7BsDeyBBLKu//ZjQX5BSe8ScoX5WynYf6Oey7AV1c19IRwLBsrlRLGXK66wNZMnfgGvuTHZA9sFhaAqCQWzvQDS8yAyaCrXxy8Dj4RgYSEFbnYN3+R9ggkl2EfgxwH1QyyqawEywXy19tU9leiSwBcpzLQZ15u7+OZBlySUTvNlcFpkLKfN2yJI5MRPLZm8ev2DHSTABjVMB11SnZK5dxC2jrQInIL7e77G/B1m2daBWc8bQIwGFr4PXqjdd+vwT4aszjiFBtFkFBk8FZ4H3hzefz77AopdWeiQg2cX7wc3mMiyHBA4G1y5+VyF7xkSctcFNbCdoG/uO2UspHEFfOIq4FG6m9Fft8uybLifFwPrJBUjpk0CZeNM/IsHZOZOIeBFVA1af9fEW/BdMQs6A7xKrWvXr8C8Hbb3R/DgTXx6lQB3VkrpB/QtWZ1uLX+1swDWz/M7iECjaNu4DS1s+J6Gyr5ZqRy4jN9AGsAIdJYOI9xYg9lW/Wqodnn/3gEnMgx6bBsoE6pIog5d+tZQPEfNV63+9uuB98T3b2vHywQQMmrLnXiht+uIHEmgM+AbagbmkSZ1UYgAAAABJRU5ErkJggg==';

function IndicatorsWaveIcon({ className }: { className?: string }) {
  const rawId = useId();
  const maskId = `wave-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg
      viewBox="0 0 32 29"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="32"
          height="29"
        >
          <image
            href={WAVE_MASK_HREF}
            x="0"
            y="0"
            width="32"
            height="29"
            preserveAspectRatio="none"
          />
        </mask>
      </defs>
      <rect width="32" height="29" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
}

export function ChartView({
  quote,
  allQuotes,
  candles,
  timeframe,
  countdownSec,
  positions,
  pendingOrders,
  onChangeSymbol,
  onChangeTimeframe,
  onQuickTrade,
  onOpenNewOrder,
  onOpenDrawer,
  onPlacePendingOrder,
  isDesktopPanel = false,
}: ChartViewProps) {
  const [lot, setLot] = useState<number>(0.01);
  // One-click trading (SELL/BUY bar above the chart) is active by default
  const [showOneClick, setShowOneClick] = useState<boolean>(true);
  // Pending order bar (docked at the bottom), toggled from the split-ring icon
  const [showPendingBar, setShowPendingBar] = useState<boolean>(false);
  const [pendingType, setPendingType] = useState<string>('Sell Limit');
  const [pendingPrice, setPendingPrice] = useState<string>('');
  const [stopLevelsOpen, setStopLevelsOpen] = useState<boolean>(false);
  const [pendingSl, setPendingSl] = useState<string>('');
  const [pendingTp, setPendingTp] = useState<string>('');
  const [expiration, setExpiration] = useState<string>('GTC');
  const [pendingComment, setPendingComment] = useState<string>('');
  const [sheetY, setSheetY] = useState<number>(0);
  const [sheetDragging, setSheetDragging] = useState<boolean>(false);
  // Peek on open (handle + symbol + tabs); drag up to expand fully
  const [sheetExpanded, setSheetExpanded] = useState<boolean>(false);
  const sheetDragStartRef = useRef<number | null>(null);
  const sheetDragDyRef = useRef<number>(0);
  const sheetDragExpandedRef = useRef<boolean>(false);
  const sheetDismissRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Slide-in offset: starts below the screen on open, transitions to 0
  const [sheetSlide, setSheetSlide] = useState<number>(0);

  // Always reopen in the peek state
  useEffect(() => {
    if (showPendingBar) {
      setSheetExpanded(false);
      setSheetSlide(700);
      const t = setTimeout(() => setSheetSlide(0), 20);
      return () => clearTimeout(t);
    }
    setSheetSlide(0);
  }, [showPendingBar]);

  // Prefill the trigger price whenever the sheet opens, tab or symbol changes
  useEffect(() => {
    if (!showPendingBar || pendingType === 'Execution') return;
    const isBuy = pendingType.startsWith('Buy');
    const base = isBuy ? quote.ask : quote.bid;
    setPendingPrice(base.toFixed(quote.digits));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showPendingBar, pendingType, quote.symbol, quote.ask, quote.bid, quote.digits]);

  // Market session status ("Market closed" black status, MT5 weekend hours)
  const [marketOpen, setMarketOpen] = useState<boolean>(() =>
    isMarketOpenNow(quote.category, quote.symbol)
  );
  useEffect(() => {
    const update = () => setMarketOpen(isMarketOpenNow(quote.category, quote.symbol));
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [quote.category, quote.symbol]);

  const [crosshairActive, setCrosshairActive] = useState<boolean>(false);
  const pillGradientId = `pill-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const chartKey = `${quote.symbol}_${timeframe}`;
  const [crosshairState, setCrosshairState] = useState<{
    key: string;
    x: number;
    y: number;
    width: number;
  } | null>(null);
  const [showTimeframeMenu, setShowTimeframeMenu] = useState<boolean>(false);
  const [showSymbolMenu, setShowSymbolMenu] = useState<boolean>(false);
  const [showIndicatorsMenu, setShowIndicatorsMenu] = useState<boolean>(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState<boolean>(false);
  const [showObjectsMenu, setShowObjectsMenu] = useState<boolean>(false);
  const [showWindowsMenu, setShowWindowsMenu] = useState<boolean>(false);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showAskLine, setShowAskLine] = useState<boolean>(true);
  const [showTradeLevels, setShowTradeLevels] = useState<boolean>(true);
  const [priceLines, setPriceLines] = useState<
    { id: string; symbol: string; price: number; color: string }[]
  >([]);
  const [radialMenu, setRadialMenu] = useState<{
    cx: number;
    cy: number;
    tapX: number;
    tapY: number;
    tapPrice: number;
    containerWidth: number;
  } | null>(null);
  const [indicators, setIndicators] = useState<ChartIndicators>({
    sma20: false,
    ema50: false,
    bollinger: false,
    rsi14: false,
  });

  // Viewport pan, zoom & stretch state keyed by symbol+timeframe
  const [visibleCount, setVisibleCount] = useState<number>(42);
  const [yStretchState, setYStretchState] = useState<{
    key: string;
    scale: number;
    yShift: number;
  }>({ key: chartKey, scale: 1, yShift: 0 });
  const [panState, setPanState] = useState<{ key: string; offset: number }>({
    key: chartKey,
    offset: 0,
  });

  const panOffset = panState.key === chartKey ? panState.offset : 0;
  const yStretch = yStretchState.key === chartKey ? yStretchState.scale : 1;
  const yShift = yStretchState.key === chartKey ? yStretchState.yShift : 0;
  const crosshairPos =
    crosshairState && crosshairState.key === chartKey ? crosshairState : null;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const tapCandidateRef = useRef<{
    pointerId: number;
    clientX: number;
    clientY: number;
    localX: number;
    localY: number;
    rectWidth: number;
    rectHeight: number;
    yMax: number;
    yMin: number;
  } | null>(null);
  const pinchStartRef = useRef<{
    distX: number;
    distY: number;
    dist: number;
    startVisible: number;
    startStretch: number;
  } | null>(null);
  const dragRef = useRef<{
    mode: 'none' | 'pan' | 'y-stretch' | 'x-stretch';
    startX: number;
    startY: number;
    startPan: number;
    startVisible: number;
    startStretch: number;
    startYShift: number;
    plotSpan: number;
    plotH: number;
  }>({
    mode: 'none',
    startX: 0,
    startY: 0,
    startPan: 0,
    startVisible: 42,
    startStretch: 1,
    startYShift: 0,
    plotSpan: 0.002,
    plotH: 300,
  });

  const symbolPositions = useMemo(
    () => positions.filter((p) => p.symbol === quote.symbol),
    [positions, quote.symbol]
  );

  const symbolOrders = useMemo(
    () => pendingOrders.filter((o) => o.symbol === quote.symbol),
    [pendingOrders, quote.symbol]
  );

  // Compute technical indicators arrays aligned to candles
  const indicatorSeries = useMemo(() => {
    const closes = candles.map((c) => c.close);
    const sma20: (number | null)[] = closes.map((_, i) => {
      if (i < 19) return null;
      let sum = 0;
      for (let j = i - 19; j <= i; j++) sum += closes[j];
      return sum / 20;
    });

    const ema50: (number | null)[] = [];
    const k = 2 / (50 + 1);
    let prevEma: number | null = null;
    for (let i = 0; i < closes.length; i++) {
      if (i < 49) {
        ema50.push(null);
      } else if (i === 49) {
        let sum = 0;
        for (let j = 0; j < 50; j++) sum += closes[j];
        prevEma = sum / 50;
        ema50.push(prevEma);
      } else {
        prevEma = closes[i] * k + (prevEma as number) * (1 - k);
        ema50.push(prevEma);
      }
    }

    const bbUpper: (number | null)[] = [];
    const bbLower: (number | null)[] = [];
    for (let i = 0; i < closes.length; i++) {
      const mean = sma20[i];
      if (mean === null) {
        bbUpper.push(null);
        bbLower.push(null);
      } else {
        let sq = 0;
        for (let j = i - 19; j <= i; j++) {
          const d = closes[j] - mean;
          sq += d * d;
        }
        const std = Math.sqrt(sq / 20);
        bbUpper.push(mean + 2 * std);
        bbLower.push(mean - 2 * std);
      }
    }

    const rsi14: (number | null)[] = closes.map(() => null);
    if (closes.length > 14) {
      let gains = 0;
      let losses = 0;
      for (let i = 1; i <= 14; i++) {
        const diff = closes[i] - closes[i - 1];
        if (diff >= 0) gains += diff;
        else losses -= diff;
      }
      let avgGain = gains / 14;
      let avgLoss = losses / 14;
      rsi14[14] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
      for (let i = 15; i < closes.length; i++) {
        const diff = closes[i] - closes[i - 1];
        const g = diff > 0 ? diff : 0;
        const l = diff < 0 ? -diff : 0;
        avgGain = (avgGain * 13 + g) / 14;
        avgLoss = (avgLoss * 13 + l) / 14;
        rsi14[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
      }
    }

    return { sma20, ema50, bbUpper, bbLower, rsi14 };
  }, [candles]);

  // Inspected candle under crosshair
  const inspectedCandle = useMemo(() => {
    if (!crosshairActive || !crosshairPos) return null;
    const width = crosshairPos.width;
    const axisRight = 72;
    const plotW = Math.max(100, width - axisRight);
    const total = candles.length;
    const startIdx = Math.max(0, total - visibleCount - panOffset);
    const endIdx = Math.min(total, startIdx + visibleCount);
    const sliceLen = endIdx - startIdx;
    if (sliceLen <= 0) return null;

    const slotW = plotW / (sliceLen + 1.5);
    const idxInSlice = Math.min(
      sliceLen - 1,
      Math.max(0, Math.floor(crosshairPos.x / slotW))
    );
    return candles[startIdx + idxInSlice] || null;
  }, [candles, crosshairActive, crosshairPos, panOffset, visibleCount]);

  // Draw Canvas
  const drawChart = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width <= 0 || height <= 0) return;

    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const canvasFont = getComputedStyle(canvas).fontFamily || 'sans-serif';

    ctx.save();
    ctx.scale(dpr, dpr);

    // Clear crisp white background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const axisRight = 72;
    const axisBottom = 24;
    const rsiHeight = indicators.rsi14 ? 86 : 0;
    const mainTop = 10;
    const plotW = Math.max(80, width - axisRight);
    const plotH = Math.max(120, height - axisBottom - rsiHeight - mainTop);

    const total = candles.length;
    const startIdx = Math.max(0, total - visibleCount - panOffset);
    const endIdx = Math.min(total, startIdx + visibleCount);
    const slice = candles.slice(startIdx, endIdx);
    if (slice.length === 0) {
      ctx.restore();
      return;
    }

    // Price range across visible candles + current bid/ask
    let minP = Infinity;
    let maxP = -Infinity;
    for (const c of slice) {
      if (c.low < minP) minP = c.low;
      if (c.high > maxP) maxP = c.high;
    }
    if (panOffset === 0) {
      minP = Math.min(minP, quote.bid);
      maxP = Math.max(maxP, quote.ask);
    }
    for (const p of symbolPositions) {
      if (p.sl) {
        minP = Math.min(minP, p.sl);
        maxP = Math.max(maxP, p.sl);
      }
      if (p.tp) {
        minP = Math.min(minP, p.tp);
        maxP = Math.max(maxP, p.tp);
      }
      minP = Math.min(minP, p.openPrice);
      maxP = Math.max(maxP, p.openPrice);
    }

    const rawSpan = Math.max(maxP - minP, Math.pow(10, -quote.digits) * 20);
    const midP = (maxP + minP) / 2 + yShift;
    const halfSpan = (rawSpan * 1.16) / (2 * yStretch);
    const yMax = midP + halfSpan;
    const yMin = midP - halfSpan;

    const priceToY = (p: number) =>
      mainTop + ((yMax - p) / (yMax - yMin)) * plotH;
    const yToPrice = (y: number) =>
      yMax - ((y - mainTop) / plotH) * (yMax - yMin);

    // Draw dashed horizontal grid lines & right Y-axis labels
    const numH = Math.max(6, Math.floor(plotH / 46));
    ctx.font = `500 12px ${canvasFont}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    for (let i = 0; i <= numH; i++) {
      const ratio = i / numH;
      const y = mainTop + ratio * plotH;
      const priceVal = yMax - ratio * (yMax - yMin);

      if (showGrid) {
        ctx.strokeStyle = '#e7e7e7';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(plotW, y);
        ctx.stroke();
      }

      ctx.setLineDash([]);
      ctx.fillStyle = '#4b5157';
      ctx.fillText(priceVal.toFixed(quote.digits), plotW + 6, y);
    }

    // Draw vertical grid lines & X-axis time labels
    const slotW = plotW / (slice.length + 1.5);
    const labelEvery = Math.max(5, Math.round(slice.length / 4));

    for (let i = 0; i < slice.length; i++) {
      if (i % labelEvery === 3 || (slice.length < 15 && i % 3 === 0)) {
        const x = (i + 0.5) * slotW;
        if (showGrid) {
          ctx.strokeStyle = '#e7e7e7';
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(x, mainTop);
          ctx.lineTo(x, height - axisBottom);
          ctx.stroke();
        }

        ctx.setLineDash([]);
        ctx.fillStyle = '#4b5157';
        ctx.font = `500 11.5px ${canvasFont}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const lbl = formatAxisDate(slice[i].time, timeframe);
        if (x > 36 && x < plotW - 24) {
          ctx.fillText(lbl, x, height - axisBottom / 2);
        }
      }
    }

    // Right border separator line
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(plotW, 0);
    ctx.lineTo(plotW, height - axisBottom);
    ctx.moveTo(0, height - axisBottom);
    ctx.lineTo(plotW, height - axisBottom);
    ctx.stroke();

    // Clip candles and overlays strictly inside the main plot box
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, mainTop, plotW, plotH);
    ctx.clip();

    // Draw Bollinger Bands
    if (indicators.bollinger) {
      const drawLine = (arr: (number | null)[], color: string) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        let started = false;
        for (let i = 0; i < slice.length; i++) {
          const val = arr[startIdx + i];
          if (val === null) continue;
          const x = (i + 0.5) * slotW;
          const y = priceToY(val);
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      };
      drawLine(indicatorSeries.bbUpper, 'rgba(99, 102, 241, 0.75)');
      drawLine(indicatorSeries.bbLower, 'rgba(99, 102, 241, 0.75)');
    }

    // Draw Candlesticks - MT5 mobile "Green/Red on White" scheme
    // (teal #23a497 / red #ed524e sampled from the reference screenshot)
    const candleW = Math.max(2, Math.min(28, slotW * 0.66));
    for (let i = 0; i < slice.length; i++) {
      const c = slice[i];
      const xCenter = (i + 0.5) * slotW;
      const isBull = c.close >= c.open;
      const color = isBull ? '#23a497' : '#ed524e';

      const yHigh = priceToY(c.high);
      const yLow = priceToY(c.low);
      const yOpen = priceToY(c.open);
      const yClose = priceToY(c.close);

      // Wick
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(xCenter, yHigh);
      ctx.lineTo(xCenter, yLow);
      ctx.stroke();

      // Body (solid, matching MT5 mobile)
      const bodyTop = Math.min(yOpen, yClose);
      const bodyH = Math.max(1.5, Math.abs(yClose - yOpen));
      const bodyLeft = xCenter - candleW / 2;
      ctx.fillStyle = color;
      ctx.fillRect(bodyLeft, bodyTop, candleW, bodyH);
    }

    // Draw SMA 20 & EMA 50 overlays
    const drawOverlay = (arr: (number | null)[], color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < slice.length; i++) {
        const val = arr[startIdx + i];
        if (val === null) continue;
        const x = (i + 0.5) * slotW;
        const y = priceToY(val);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    };
    if (indicators.sma20) drawOverlay(indicatorSeries.sma20, '#2563eb');
    if (indicators.ema50) drawOverlay(indicatorSeries.ema50, '#f59e0b');

    // Draw Open Positions & Pending Orders lines
    if (showTradeLevels) {
      for (const pos of symbolPositions) {
        const yEntry = priceToY(pos.openPrice);
        const lineColor = pos.side === 'buy' ? '#1570ef' : '#dc2626';
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(0, yEntry);
        ctx.lineTo(plotW, yEntry);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = lineColor;
        ctx.font = `600 10.5px ${canvasFont}`;
        ctx.textAlign = 'left';
        ctx.fillText(`${pos.side} ${pos.volume.toFixed(2)}`, 6, yEntry - 7);

        if (pos.sl !== null) {
          const ySl = priceToY(pos.sl);
          ctx.strokeStyle = '#dc2626';
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(0, ySl);
          ctx.lineTo(plotW, ySl);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#dc2626';
          ctx.fillText('sl', 6, ySl - 7);
        }
        if (pos.tp !== null) {
          const yTp = priceToY(pos.tp);
          ctx.strokeStyle = '#16a34a';
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(0, yTp);
          ctx.lineTo(plotW, yTp);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#16a34a';
          ctx.fillText('tp', 6, yTp - 7);
        }
      }

      for (const ord of symbolOrders) {
        const yOrd = priceToY(ord.triggerPrice);
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(0, yOrd);
        ctx.lineTo(plotW, yOrd);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#475569';
        ctx.font = `600 10.5px ${canvasFont}`;
        ctx.textAlign = 'left';
        ctx.fillText(
          `${ord.orderType.toLowerCase().replace('_', ' ')} ${ord.volume.toFixed(2)}`,
          6,
          yOrd - 7
        );
      }
    }

    // User-placed horizontal price object lines
    for (const line of priceLines) {
      if (line.symbol !== quote.symbol) continue;
      const yLine = priceToY(line.price);
      ctx.strokeStyle = line.color;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(0, yLine);
      ctx.lineTo(plotW, yLine);
      ctx.stroke();
      ctx.fillStyle = line.color;
      ctx.font = `600 10.5px ${canvasFont}`;
      ctx.textAlign = 'left';
      ctx.fillText(line.price.toFixed(quote.digits), 6, yLine - 7);
    }

    // Restore clipping after overlays & position lines
    ctx.restore();

    // Draw Live Ask line (soft red, like MT5 mobile) & Right Axis Tag
    const yAsk = Math.max(mainTop + 10, Math.min(mainTop + plotH - 10, priceToY(quote.ask)));
    if (showAskLine) {
      ctx.strokeStyle = 'rgba(237, 82, 78, 0.55)';
      ctx.lineWidth = 1;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(0, yAsk);
      ctx.lineTo(plotW, yAsk);
      ctx.stroke();

      ctx.fillStyle = '#ed534c';
      ctx.fillRect(plotW + 1, yAsk - 9, axisRight - 2, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = `600 12px ${canvasFont}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(quote.ask.toFixed(quote.digits), plotW + 5, yAsk);
    }

    // Draw Live Bid line (teal) & Right Axis Tag. While the market is closed
    // the tag shrinks to the price only — no ticking countdown.
    const yBidRaw = priceToY(quote.bid);
    let yBid = Math.max(mainTop + 15, Math.min(mainTop + plotH - 16, yBidRaw));
    if (Math.abs(yBid - yAsk) < 26) {
      yBid = yAsk + 26;
    }
    ctx.strokeStyle = '#22a69a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, yBidRaw);
    ctx.lineTo(plotW, yBidRaw);
    ctx.stroke();

    const bidTagH = marketOpen ? 28 : 18;
    ctx.fillStyle = '#22a398';
    ctx.fillRect(plotW + 1, yBid - bidTagH / 2, axisRight - 2, bidTagH);
    ctx.fillStyle = '#ffffff';
    ctx.font = `600 12px ${canvasFont}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    if (marketOpen) {
      ctx.fillText(quote.bid.toFixed(quote.digits), plotW + 5, yBid - 6);
      ctx.font = `500 11.5px ${canvasFont}`;
      ctx.fillText(formatCountdown(countdownSec), plotW + 5, yBid + 7);
    } else {
      ctx.fillText(quote.bid.toFixed(quote.digits), plotW + 5, yBid);
    }

    // Draw RSI(14) Sub-pane if enabled
    if (indicators.rsi14) {
      const rsiTop = mainTop + plotH + 6;
      const rsiInnerH = rsiHeight - 10;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, rsiTop);
      ctx.lineTo(plotW, rsiTop);
      ctx.stroke();

      // 70 / 30 lines
      const y70 = rsiTop + ((100 - 70) / 100) * rsiInnerH;
      const y30 = rsiTop + ((100 - 30) / 100) * rsiInnerH;
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(0, y70);
      ctx.lineTo(plotW, y70);
      ctx.moveTo(0, y30);
      ctx.lineTo(plotW, y30);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#64748b';
      ctx.font = `500 10.5px ${canvasFont}`;
      ctx.textAlign = 'left';
      ctx.fillText('70', plotW + 6, y70);
      ctx.fillText('30', plotW + 6, y30);
      ctx.fillText('RSI(14)', 6, rsiTop + 10);

      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < slice.length; i++) {
        const val = indicatorSeries.rsi14[startIdx + i];
        if (val === null) continue;
        const x = (i + 0.5) * slotW;
        const y = rsiTop + ((100 - val) / 100) * rsiInnerH;
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    }

    // Draw Crosshair overlay if active
    if (crosshairActive && crosshairPos) {
      const cx = Math.max(0, Math.min(plotW, crosshairPos.x));
      const cy = Math.max(mainTop, Math.min(mainTop + plotH, crosshairPos.y));

      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 0.9;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, mainTop);
      ctx.lineTo(cx, height - axisBottom);
      ctx.moveTo(0, cy);
      ctx.lineTo(plotW, cy);
      ctx.stroke();
      ctx.setLineDash([]);

      const hoverPrice = yToPrice(cy);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(plotW + 1, cy - 9, axisRight - 2, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = `600 11.5px ${canvasFont}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(hoverPrice.toFixed(quote.digits), plotW + 5, cy);
    }

    ctx.restore();
  }, [
    candles,
    countdownSec,
    crosshairActive,
    crosshairPos,
    indicatorSeries,
    indicators,
    marketOpen,
    panOffset,
    priceLines,
    quote,
    showAskLine,
    showGrid,
    showTradeLevels,
    symbolOrders,
    symbolPositions,
    timeframe,
    visibleCount,
    yShift,
    yStretch,
  ]);

  useEffect(() => {
    drawChart();
  }, [drawChart]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => drawChart());
    ro.observe(el);
    return () => ro.disconnect();
  }, [drawChart]);

  // Pointer interactions for pan, 2-finger pinch stretch, Y/X axis stretch & crosshair
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors on synthetic events
    }

    if (pointersRef.current.size === 2) {
      tapCandidateRef.current = null;
      const pts = Array.from(pointersRef.current.values());
      const distX = Math.max(10, Math.abs(pts[0].x - pts[1].x));
      const distY = Math.max(10, Math.abs(pts[0].y - pts[1].y));
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchStartRef.current = {
        distX,
        distY,
        dist: Math.max(10, dist),
        startVisible: visibleCount,
        startStretch: yStretch,
      };
      dragRef.current.mode = 'none';
      return;
    }

    if (crosshairActive) {
      tapCandidateRef.current = null;
      setCrosshairState({ key: chartKey, x, y, width: rect.width });
      return;
    }

    const plotW = Math.max(80, rect.width - 72);
    const axisBottom = 24;
    const isYAxis = x >= plotW;
    const isXAxis = y >= rect.height - axisBottom && x < plotW;

    // Estimate current visible price span for vertical panning & tap price capture
    const total = candles.length;
    const startIdx = Math.max(0, total - visibleCount - panOffset);
    const slice = candles.slice(startIdx, Math.min(total, startIdx + visibleCount));
    let minP = Infinity;
    let maxP = -Infinity;
    for (const c of slice) {
      if (c.low < minP) minP = c.low;
      if (c.high > maxP) maxP = c.high;
    }
    if (panOffset === 0) {
      minP = Math.min(minP, quote.bid);
      maxP = Math.max(maxP, quote.ask);
    }
    const rawSpan = Number.isFinite(minP)
      ? Math.max(maxP - minP, Math.pow(10, -quote.digits) * 20)
      : Math.pow(10, -quote.digits) * 30;
    const midP = Number.isFinite(minP) ? (maxP + minP) / 2 + yShift : quote.bid;
    const halfSpan = (rawSpan * 1.16) / (2 * yStretch);
    const yMax = midP + halfSpan;
    const yMin = midP - halfSpan;

    // Any tap on the chart (plot area, price scale or time axis) opens the
    // MT5 radial wheel menu on release.
    tapCandidateRef.current = {
      pointerId: e.pointerId,
      clientX: e.clientX,
      clientY: e.clientY,
      localX: x,
      localY: y,
      rectWidth: rect.width,
      rectHeight: rect.height,
      yMax,
      yMin,
    };

    dragRef.current = {
      mode: isYAxis ? 'y-stretch' : isXAxis ? 'x-stretch' : 'pan',
      startX: e.clientX,
      startY: e.clientY,
      startPan: panOffset,
      startVisible: visibleCount,
      startStretch: yStretch,
      startYShift: yShift,
      plotSpan: rawSpan / yStretch,
      plotH: Math.max(120, rect.height - axisBottom - 10),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (tapCandidateRef.current && tapCandidateRef.current.pointerId === e.pointerId) {
      const moved = Math.hypot(
        e.clientX - tapCandidateRef.current.clientX,
        e.clientY - tapCandidateRef.current.clientY
      );
      if (moved > 12) {
        tapCandidateRef.current = null;
      }
    }

    // Two-finger pinch stretch (horizontal + vertical)
    if (pointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const distX = Math.max(10, Math.abs(pts[0].x - pts[1].x));
      const distY = Math.max(10, Math.abs(pts[0].y - pts[1].y));
      const dist = Math.max(10, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y));

      const scaleX = distX / pinchStartRef.current.distX;
      const scaleY = distY / pinchStartRef.current.distY;
      const overallScale = dist / pinchStartRef.current.dist;

      // Stretch horizontal candle width smoothly
      const hFactor = Math.abs(scaleX - 1) > 0.08 ? scaleX : overallScale;
      const nextVis = Math.round(
        Math.max(8, Math.min(candles.length, pinchStartRef.current.startVisible / hFactor))
      );
      setVisibleCount(nextVis);

      // If pinching vertically as well, stretch candle height smoothly
      if (Math.abs(scaleY - 1) > 0.12) {
        const nextStretch = Math.max(
          0.4,
          Math.min(3.0, pinchStartRef.current.startStretch * scaleY)
        );
        setYStretchState({ key: chartKey, scale: nextStretch, yShift });
      }
      return;
    }

    if (crosshairActive) {
      if (e.buttons > 0 || e.pointerType === 'mouse') {
        setCrosshairState({ key: chartKey, x, y, width: rect.width });
      }
      return;
    }

    if (dragRef.current.mode === 'none') return;

    if (dragRef.current.mode === 'y-stretch') {
      const dy = dragRef.current.startY - e.clientY;
      const factor = Math.exp(dy / 140);
      const nextStretch = Math.max(0.4, Math.min(3.0, dragRef.current.startStretch * factor));
      setYStretchState({ key: chartKey, scale: nextStretch, yShift: dragRef.current.startYShift });
      return;
    }

    if (dragRef.current.mode === 'x-stretch') {
      const dx = e.clientX - dragRef.current.startX;
      const factor = Math.exp(dx / 160);
      const nextVis = Math.round(
        Math.max(8, Math.min(candles.length, dragRef.current.startVisible / factor))
      );
      setVisibleCount(nextVis);
      return;
    }

    // Standard horizontal pan (+ vertical pan if vertically stretched/shifted)
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const pxPerCandle = Math.max(6, (rect.width - 72) / visibleCount);
    const deltaCandles = Math.round(dx / pxPerCandle);
    const maxPan = Math.max(0, candles.length - visibleCount);
    const nextPan = Math.max(0, Math.min(maxPan, dragRef.current.startPan + deltaCandles));
    setPanState({ key: chartKey, offset: nextPan });

    if (Math.abs(yStretch - 1) > 0.05 || yShift !== 0) {
      const priceDelta = (dy / dragRef.current.plotH) * dragRef.current.plotSpan;
      setYStretchState({
        key: chartKey,
        scale: yStretch,
        yShift: dragRef.current.startYShift + priceDelta,
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      dragRef.current.mode = 'none';
      const tap = tapCandidateRef.current;
      tapCandidateRef.current = null;
      if (tap && tap.pointerId === e.pointerId && !crosshairActive) {
        if (radialMenu) {
          setRadialMenu(null);
        } else {
          const ringR = 138;
          const pad = 8;
          const minCx = Math.min(tap.rectWidth / 2, ringR + pad);
          const maxCx = Math.max(tap.rectWidth / 2, tap.rectWidth - ringR - pad);
          const minCy = Math.min(tap.rectHeight / 2, ringR + pad);
          const maxCy = Math.max(tap.rectHeight / 2, tap.rectHeight - ringR - pad);
          const cx = Math.max(minCx, Math.min(maxCx, tap.localX));
          const cy = Math.max(minCy, Math.min(maxCy, tap.localY));

          const rsiHeight = indicators.rsi14 ? 86 : 0;
          const mainTop = 10;
          const plotH = Math.max(120, tap.rectHeight - 24 - rsiHeight - mainTop);
          const tapPrice = Number(
            (tap.yMax - ((tap.localY - mainTop) / plotH) * (tap.yMax - tap.yMin)).toFixed(
              quote.digits
            )
          );
          setRadialMenu({
            cx,
            cy,
            tapX: tap.localX,
            tapY: tap.localY,
            tapPrice,
            containerWidth: tap.rectWidth,
          });
        }
      }
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const plotW = Math.max(80, rect.width - 72);
    if (x >= plotW) {
      setYStretchState({ key: chartKey, scale: 1, yShift: 0 });
    } else {
      setVisibleCount(42);
      setPanState({ key: chartKey, offset: 0 });
      setYStretchState({ key: chartKey, scale: 1, yShift: 0 });
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const plotW = Math.max(80, rect.width - 72);

    if (e.shiftKey || x >= plotW) {
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      const nextStretch = Math.max(0.4, Math.min(3.0, yStretch * factor));
      setYStretchState({ key: chartKey, scale: nextStretch, yShift });
      return;
    }

    if (e.deltaY > 0) {
      setVisibleCount((v) => Math.min(candles.length, v + 4));
    } else {
      setVisibleCount((v) => Math.max(8, v - 4));
    }
  };

  const stepLot = (dir: 1 | -1) => {
    const idx = LOT_STEPS.findIndex((s) => Math.abs(s - lot) < 0.001);
    if (idx !== -1) {
      const nextIdx = Math.max(0, Math.min(LOT_STEPS.length - 1, idx + dir));
      setLot(LOT_STEPS[nextIdx]);
    } else {
      setLot((prev) => Number(Math.max(0.01, prev + dir * 0.01).toFixed(2)));
    }
  };

  const bidParts = splitPriceForMT5(quote.bid, quote.digits);
  const askParts = splitPriceForMT5(quote.ask, quote.digits);

  return (
    <div className="flex flex-col h-full bg-white select-none relative">
      {/* Top Toolbar */}
      <header className="sticky top-0 z-20 flex items-center justify-between h-14 px-2 sm:px-3 bg-white border-b border-slate-100 shrink-0">
        {!isDesktopPanel && (
          <button
            type="button"
            onClick={onOpenDrawer}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 text-[#111827]"
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6 stroke-[2.2]" />
          </button>
        )}

        {!isDesktopPanel && <div className="flex-1" aria-hidden="true" />}

        {/* Left cluster: crosshair + indicators + timeframe sit close together on mobile */}
        <div className={isDesktopPanel ? 'contents' : 'flex items-center gap-1'}>
        {/* Crosshair (4-segment gap crosshair matching MT5) */}
        <button
          type="button"
          onClick={() => {
            setCrosshairActive((v) => !v);
            setCrosshairState(null);
          }}
          className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full transition-colors ${
            crosshairActive
              ? 'bg-blue-50 text-[#1976d2]'
              : 'hover:bg-slate-100 text-[#424242]'
          }`}
          aria-label="Toggle crosshair"
          title="Crosshair"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-[22px] h-[22px]"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12 2.4 V9 M12 15 V21.6 M2.4 12 H9 M15 12 H21.6"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <circle cx="12" cy="12" r="1.2" fill="currentColor" />
          </svg>
        </button>

        {/* Indicators (f + wave) */}
        <button
          type="button"
          onClick={() => setShowIndicatorsMenu(true)}
          className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full transition-colors ${
            Object.values(indicators).some(Boolean)
              ? 'text-[#1976d2] bg-blue-50'
              : 'hover:bg-slate-100 text-[#424242]'
          }`}
          aria-label="Chart indicators"
          title="Indicators"
        >
          <IndicatorsWaveIcon className="w-[22px] h-[19.9px]" />
        </button>

        {/* Timeframe Selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowTimeframeMenu((v) => !v)}
            className="min-w-[44px] min-h-[44px] px-2 flex items-center justify-center rounded-lg hover:bg-slate-100 font-condensed text-[18px] font-bold tracking-tight text-[#424242]"
            aria-label="Select timeframe"
          >
            {timeframe}
          </button>
          {showTimeframeMenu && (
            <div className="absolute top-12 left-1/2 -translate-x-1/2 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-40 min-w-[84px]">
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => {
                    onChangeTimeframe(tf);
                    setShowTimeframeMenu(false);
                  }}
                  className={`w-full px-4 py-2 text-left text-[14px] font-medium hover:bg-slate-50 ${
                    tf === timeframe ? 'text-[#1976d2] bg-blue-50/50' : 'text-slate-700'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          )}
        </div>

          </div>

          {/* Right cluster: the two red/blue toggles sit close together */}
          <div className={isDesktopPanel ? 'contents' : 'flex items-center gap-1 ml-6'}>
        {/* Pending Order Bar Toggle (Red & Blue Split Ring Icon) */}
        <button
          type="button"
          onClick={() => setShowPendingBar((v) => !v)}
          className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full transition-colors ${
            showPendingBar
              ? 'bg-blue-50'
              : 'hover:bg-slate-100'
          }`}
          aria-label="Toggle pending order bar"
          title="Pending Order"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-[22px] h-[22px]"
            fill="none"
            aria-hidden="true"
          >
            {/* Flat top/bottom split-ring, matching the app icon */}
            <defs>
              <clipPath id="mt5-logo-flat-clip">
                <rect x="0" y="1.96" width="24" height="20.08" />
              </clipPath>
            </defs>
            <g clipPath="url(#mt5-logo-flat-clip)">
              <path d="M 10.9 3.9 A 8.1 8.1 0 0 0 10.9 20.1" stroke="#d9483b" strokeWidth="5.4" />
              <path d="M 13.1 3.9 A 8.1 8.1 0 0 1 13.1 20.1" stroke="#2979e8" strokeWidth="5.4" />
            </g>
            <path d="M 12 12 L 12 1.96" stroke="#a9b1b5" strokeWidth="2.16" />
            <path d="M 12 12 L 15.44 15.44" stroke="#a9b1b5" strokeWidth="2.16" strokeLinecap="round" />
          </svg>
        </button>

        {/* One-Click Trading Toggle (Red & Blue Dual-Button Icon) */}
        <button
          type="button"
          onClick={() => setShowOneClick((v) => !v)}
          className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full transition-colors ${
            showOneClick
              ? 'bg-blue-50 text-[#1976d2]'
              : 'hover:bg-slate-100'
          }`}
          aria-label="Toggle one-click trading"
          title="One-Click Trading"
        >
          <svg viewBox="0 0 24 24" className="w-[22px] h-[22px]" aria-hidden="true">
            <defs>
              <linearGradient
                id={pillGradientId}
                x1="12"
                y1="9.8"
                x2="12"
                y2="14.2"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0" stopColor="#c3cacd" />
                <stop offset="0.55" stopColor="#aab3b7" />
                <stop offset="1" stopColor="#98a2a7" />
              </linearGradient>
            </defs>
            <rect x="1.2" y="4.4" width="10.5" height="15.2" rx="2.6" fill="#d9483b" />
            <rect x="12.3" y="4.4" width="10.5" height="15.2" rx="2.6" fill="#2979e8" />
            <rect x="6.4" y="8.7" width="11.2" height="6.6" rx="3.3" fill="#ffffff" />
            <rect
              x="7.5"
              y="9.8"
              width="9"
              height="4.4"
              rx="2.2"
              fill={`url(#${pillGradientId})`}
            />
          </svg>
        </button>
          </div>
      </header>

      {/* One-Click Trading Bar (SELL bid | volume | BUY ask) — grayed &
          disabled while the market is closed, exactly like MT5 mobile */}
      {showOneClick && (
        <div className="shrink-0 flex items-stretch h-[42px]">
          {/* SELL (bid) */}
          <button
            type="button"
            onClick={() => onQuickTrade('sell', lot)}
            disabled={!marketOpen}
            className={`flex-1 min-w-0 text-white pl-3 pr-1 py-[5px] flex flex-col items-start justify-between transition-colors ${
              marketOpen
                ? 'bg-[#e5483d] active:bg-[#c93a30]'
                : 'bg-[#a9a9a9] cursor-not-allowed'
            }`}
            aria-label={`Sell ${quote.symbol} at market`}
          >
            <span className="text-[8.5px] font-bold tracking-[0.1em] opacity-90 leading-none">SELL</span>
            <span className="flex items-start leading-none ml-5 whitespace-nowrap">
              <span className="text-[12.5px] font-semibold mr-[2px]">{bidParts.prefix}</span>
              <span className="text-[20px] font-bold shrink-0">{bidParts.pips}</span>
              {bidParts.pipette && (
                <span className="text-[10px] font-bold mt-[1px]">{bidParts.pipette}</span>
              )}
            </span>
          </button>

          {/* Volume stepper */}
          <div className="shrink-0 basis-[40%] bg-white flex items-center px-3">
            <button
              type="button"
              onClick={() => stepLot(-1)}
              className="shrink-0 w-7 h-7 flex items-center justify-center rounded-full text-[#424242] hover:bg-slate-100 active:bg-slate-200 transition-colors"
              aria-label="Decrease volume"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <span className="flex-1 min-w-0 text-center text-[14px] font-medium text-[#111827]">
              {lot.toFixed(2)}
            </span>
            <button
              type="button"
              onClick={() => stepLot(1)}
              className="shrink-0 w-7 h-7 flex items-center justify-center rounded-full text-[#424242] hover:bg-slate-100 active:bg-slate-200 transition-colors"
              aria-label="Increase volume"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.4">
                <path d="M6 15l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {/* BUY (ask) */}
          <button
            type="button"
            onClick={() => onQuickTrade('buy', lot)}
            disabled={!marketOpen}
            className={`flex-1 min-w-0 text-white pl-3 pr-1 py-[5px] flex flex-col items-start justify-between transition-colors ${
              marketOpen
                ? 'bg-[#2979e8] active:bg-[#1f63c4]'
                : 'bg-[#a9a9a9] cursor-not-allowed'
            }`}
            aria-label={`Buy ${quote.symbol} at market`}
          >
            <span className="text-[8.5px] font-bold tracking-[0.1em] opacity-90 leading-none">BUY</span>
            <span className="flex items-start leading-none ml-5 whitespace-nowrap">
              <span className="text-[12.5px] font-semibold mr-[2px]">{askParts.prefix}</span>
              <span className="text-[20px] font-bold shrink-0">{askParts.pips}</span>
              {askParts.pipette && (
                <span className="text-[10px] font-bold mt-[1px]">{askParts.pipette}</span>
              )}
            </span>
          </button>
        </div>
      )}


      {/* Chart Area (reserves the sheet's peek height so the date axis stays visible) */}
      <div
        ref={containerRef}
        className="relative flex-1 min-h-0 overflow-hidden bg-white"
        style={{ paddingBottom: showPendingBar && !sheetExpanded ? 124 : 0 }}
      >
        {/* Top-left Symbol + Description Watermark Info */}
        <div className="absolute top-1.5 left-2 z-10 pointer-events-auto">
          <div className="relative inline-block">
            <button
              type="button"
              onClick={() => setShowSymbolMenu((v) => !v)}
              className="flex items-center gap-1 text-[13.5px] leading-tight bg-white/85 backdrop-blur-xs px-1 py-0.5 rounded hover:bg-slate-100 transition-colors"
            >
              <span className="font-semibold text-[#1570ef]">{quote.symbol}</span>
              <span className="text-[#1570ef] text-[10px]">▼</span>
              <span className="font-medium text-slate-800">{timeframe}</span>
            </button>

            {showSymbolMenu && (
              <div className="absolute top-full left-0 bg-white border border-slate-300 rounded-sm shadow-[0_10px_30px_rgba(15,23,42,0.22)] py-0 z-40 w-max max-h-[248px] overflow-y-auto flex flex-col items-stretch">
                {allQuotes.map((item) => (
                  <button
                    key={item.symbol}
                    type="button"
                    onClick={() => {
                      onChangeSymbol(item.symbol);
                      setShowSymbolMenu(false);
                    }}
                    className={`w-full whitespace-nowrap px-2 py-[3px] text-left font-condensed text-[12px] font-bold tracking-wide transition-colors text-[#1570ef] hover:bg-[#e8f0fe] ${
                      item.symbol === quote.symbol ? 'bg-[#e8f0fe]' : 'bg-white'
                    }`}
                  >
                    {item.symbol}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="text-[12.5px] text-slate-800 px-1 leading-tight">
            {quote.description}
          </div>
          {!marketOpen && (
            <div className="text-[12.5px] text-black px-1 leading-tight">
              Market closed
            </div>
          )}
          {inspectedCandle && (
            <div className="mt-1 px-1.5 py-0.5 rounded bg-slate-900/90 text-white text-[11.5px] font-condensed tabular-nums inline-flex items-center gap-2">
              <span>O:{inspectedCandle.open.toFixed(quote.digits)}</span>
              <span>H:{inspectedCandle.high.toFixed(quote.digits)}</span>
              <span>L:{inspectedCandle.low.toFixed(quote.digits)}</span>
              <span>C:{inspectedCandle.close.toFixed(quote.digits)}</span>
            </div>
          )}
        </div>

        {/* Subtle Zoom & Stretch Controls */}
        <div className="absolute bottom-8 left-2 z-10 flex items-center gap-1 bg-white/85 backdrop-blur-xs border border-slate-200/80 rounded-lg p-0.5 shadow-xs">
          <button
            type="button"
            onClick={() => setVisibleCount((v) => Math.max(8, v - 6))}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-slate-100 text-slate-600"
            aria-label="Stretch candles wider"
            title="Zoom in / stretch candles"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setVisibleCount((v) => Math.min(candles.length, v + 6))}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-slate-100 text-slate-600"
            aria-label="Compress candles"
            title="Zoom out"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          {(Math.abs(yStretch - 1) > 0.05 || yShift !== 0 || panOffset > 0) && (
            <button
              type="button"
              onClick={() => {
                setVisibleCount(42);
                setPanState({ key: chartKey, offset: 0 });
                setYStretchState({ key: chartKey, scale: 1, yShift: 0 });
              }}
              className="px-1.5 h-7 text-[11px] font-medium text-[#1976d2] hover:bg-blue-50 rounded"
              title="Reset chart view"
            >
              Reset
            </button>
          )}
        </div>

        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDoubleClick={handleDoubleClick}
          onWheel={handleWheel}
          className={`w-full h-full block touch-none ${
            crosshairActive ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
          }`}
        />

        {/* MT5 Blue Radial Wheel Menu on Chart Tap */}
        <AnimatePresence>
          {radialMenu && (
            <>
              {/* Click-away transparent overlay inside chart container */}
              <div
                onClick={() => setRadialMenu(null)}
                className="absolute inset-0 z-20"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.72 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.78 }}
                transition={{ duration: 0.14, ease: 'easeOut' }}
                style={{
                  left: radialMenu.cx - 138,
                  top: radialMenu.cy - 138,
                }}
                className="absolute z-30 w-[276px] h-[276px] pointer-events-none"
              >
                {/* Donut Ring Background (transparent center hole showing live candles) */}
                <div className="w-[276px] h-[276px] rounded-full border-[64px] border-[#1e7ff2] shadow-2xl pointer-events-none" />

                {/* 9 Timeframes around top/right arc: M1..MN with M15 at 12 o'clock */}
                {TIMEFRAMES.map((tf, idx) => {
                  const angleDeg = (idx - 2) * (360 / 14);
                  const rad = ((angleDeg - 90) * Math.PI) / 180;
                  const r = 106;
                  const bx = 138 + r * Math.cos(rad);
                  const by = 138 + r * Math.sin(rad);
                  const isActive = tf === timeframe;
                  return (
                    <button
                      key={tf}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onChangeTimeframe(tf);
                        setRadialMenu(null);
                      }}
                      style={{
                        left: bx,
                        top: by,
                        transform: `translate(-50%, -50%) rotate(${angleDeg}deg)`,
                      }}
                      className={`absolute w-11 h-9 flex items-center justify-center rounded-full pointer-events-auto cursor-pointer transition-transform active:scale-90 ${
                        isActive
                          ? 'text-white font-extrabold underline decoration-2 underline-offset-4'
                          : 'text-white/95 font-bold hover:text-white'
                      } text-[15px] tracking-tight`}
                    >
                      {tf}
                    </button>
                  );
                })}

                {/* 5 Upright Tool Icons around bottom-left & left arc */}
                {/* Slot +7 (180° / 6 o'clock): Indicators (f + wave) */}
                {(() => {
                  const angleDeg = 7 * (360 / 14);
                  const rad = ((angleDeg - 90) * Math.PI) / 180;
                  const r = 106;
                  return (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRadialMenu(null);
                        setShowIndicatorsMenu(true);
                      }}
                      style={{
                        left: 138 + r * Math.cos(rad),
                        top: 138 + r * Math.sin(rad),
                        transform: 'translate(-50%, -50%)',
                      }}
                      aria-label="Chart indicators"
                      className="absolute w-11 h-11 flex items-center justify-center rounded-full text-white hover:bg-white/15 active:scale-90 pointer-events-auto cursor-pointer"
                    >
                      <IndicatorsWaveIcon className="w-[22px] h-[19.9px]" />
                    </button>
                  );
                })()}

                {/* Slot +8 (~205.7° / 6:50): Crosshair */}
                {(() => {
                  const angleDeg = 8 * (360 / 14);
                  const rad = ((angleDeg - 90) * Math.PI) / 180;
                  const r = 106;
                  return (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCrosshairActive(true);
                        setCrosshairState({
                          key: chartKey,
                          x: radialMenu.tapX,
                          y: radialMenu.tapY,
                          width: radialMenu.containerWidth,
                        });
                        setRadialMenu(null);
                      }}
                      style={{
                        left: 138 + r * Math.cos(rad),
                        top: 138 + r * Math.sin(rad),
                        transform: 'translate(-50%, -50%)',
                      }}
                      aria-label="Activate crosshair"
                      className="absolute w-11 h-11 flex items-center justify-center rounded-full text-white hover:bg-white/15 active:scale-90 pointer-events-auto cursor-pointer"
                    >
                      <span className="relative w-[22px] h-[22px] block" aria-hidden="true">
                        <span className="absolute top-0 left-1/2 -translate-x-1/2 w-[2px] h-[7px] bg-current rounded-full" />
                        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[2px] h-[7px] bg-current rounded-full" />
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] w-[7px] bg-current rounded-full" />
                        <span className="absolute right-0 top-1/2 -translate-y-1/2 h-[2px] w-[7px] bg-current rounded-full" />
                      </span>
                    </button>
                  );
                })()}

                {/* Slot +9 (~231.4° / 7:45): Chart Settings */}
                {(() => {
                  const angleDeg = 9 * (360 / 14);
                  const rad = ((angleDeg - 90) * Math.PI) / 180;
                  const r = 106;
                  return (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRadialMenu(null);
                        setShowSettingsMenu(true);
                      }}
                      style={{
                        left: 138 + r * Math.cos(rad),
                        top: 138 + r * Math.sin(rad),
                        transform: 'translate(-50%, -50%)',
                      }}
                      aria-label="Chart settings"
                      className="absolute w-11 h-11 flex items-center justify-center rounded-full text-white hover:bg-white/15 active:scale-90 pointer-events-auto cursor-pointer"
                    >
                      <SlidersVertical className="w-[21px] h-[21px] stroke-[2.1]" />
                    </button>
                  );
                })()}

                {/* Slot +10 (~257.1° / 8:35): Objects / Drawing Tools */}
                {(() => {
                  const angleDeg = 10 * (360 / 14);
                  const rad = ((angleDeg - 90) * Math.PI) / 180;
                  const r = 106;
                  return (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowObjectsMenu(true);
                      }}
                      style={{
                        left: 138 + r * Math.cos(rad),
                        top: 138 + r * Math.sin(rad),
                        transform: 'translate(-50%, -50%)',
                      }}
                      aria-label="Chart objects"
                      className="absolute w-11 h-11 flex items-center justify-center rounded-full text-white hover:bg-white/15 active:scale-90 pointer-events-auto cursor-pointer"
                    >
                      <Shapes className="w-[21px] h-[21px] stroke-[2.1]" />
                    </button>
                  );
                })()}

                {/* Slot +11 (~282.9° / 9:25): Chart Windows */}
                {(() => {
                  const angleDeg = 11 * (360 / 14);
                  const rad = ((angleDeg - 90) * Math.PI) / 180;
                  const r = 106;
                  return (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setRadialMenu(null);
                        setShowWindowsMenu(true);
                      }}
                      style={{
                        left: 138 + r * Math.cos(rad),
                        top: 138 + r * Math.sin(rad),
                        transform: 'translate(-50%, -50%)',
                      }}
                      aria-label="Chart windows"
                      className="absolute w-11 h-11 flex items-center justify-center rounded-full text-white hover:bg-white/15 active:scale-90 pointer-events-auto cursor-pointer"
                    >
                      <Copy className="w-[20px] h-[20px] stroke-[2.1]" />
                    </button>
                  );
                })()}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Indicators Modal */}
      {showIndicatorsMenu && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center"
          onClick={() => setShowIndicatorsMenu(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">Indicators</h2>
              <button
                type="button"
                onClick={() => setShowIndicatorsMenu(false)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100 p-2">
              {[
                { key: 'sma20' as const, label: 'Moving Average · SMA (20)', color: '#2563eb' },
                { key: 'ema50' as const, label: 'Exponential MA · EMA (50)', color: '#f59e0b' },
                { key: 'bollinger' as const, label: 'Bollinger Bands (20, 2)', color: '#6366f1' },
                { key: 'rsi14' as const, label: 'Relative Strength Index · RSI (14)', color: '#2563eb' },
              ].map((item) => {
                const active = indicators[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      setIndicators((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                    }
                    className="w-full px-3 py-3 flex items-center justify-between hover:bg-slate-50 rounded-xl text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-[14px] font-medium text-slate-800">
                        {item.label}
                      </span>
                    </div>
                    <span
                      className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                        active ? 'bg-[#1570ef] justify-end' : 'bg-slate-200 justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Chart Settings Modal */}
      {showSettingsMenu && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center"
          onClick={() => setShowSettingsMenu(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">Chart Settings</h2>
              <button
                type="button"
                onClick={() => setShowSettingsMenu(false)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100 p-2">
              {[
                { label: 'Show Grid', value: showGrid, toggle: () => setShowGrid((v) => !v) },
                { label: 'Ask Price Line', value: showAskLine, toggle: () => setShowAskLine((v) => !v) },
                { label: 'Show Trade Levels', value: showTradeLevels, toggle: () => setShowTradeLevels((v) => !v) },
                { label: 'One-Click Trading', value: showOneClick, toggle: () => setShowOneClick((v) => !v) },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.toggle}
                  className="w-full px-3 py-3 flex items-center justify-between hover:bg-slate-50 rounded-xl text-left"
                >
                  <span className="text-[14px] font-medium text-slate-800">{item.label}</span>
                  <span
                    className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                      item.value ? 'bg-[#1570ef] justify-end' : 'bg-slate-200 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                  </span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setVisibleCount(42);
                  setPanState({ key: chartKey, offset: 0 });
                  setYStretchState({ key: chartKey, scale: 1, yShift: 0 });
                  setShowSettingsMenu(false);
                }}
                className="w-full px-3 py-3 text-left text-[14px] font-medium text-[#1570ef] hover:bg-blue-50/50 rounded-xl"
              >
                Reset Chart Scale & Zoom
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chart Objects Modal */}
      {showObjectsMenu && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center"
          onClick={() => {
            setShowObjectsMenu(false);
            setRadialMenu(null);
          }}
        >
          <div
            className="w-full max-w-sm bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">Objects ({quote.symbol})</h2>
              <button
                type="button"
                onClick={() => {
                  setShowObjectsMenu(false);
                  setRadialMenu(null);
                }}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3 space-y-2">
              <button
                type="button"
                onClick={() => {
                  const targetPrice = radialMenu?.tapPrice ?? quote.bid;
                  setPriceLines((prev) => [
                    ...prev,
                    {
                      id: `line-${Date.now()}`,
                      symbol: quote.symbol,
                      price: targetPrice,
                      color: '#2563eb',
                    },
                  ]);
                  setShowObjectsMenu(false);
                  setRadialMenu(null);
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-[#1976d2] text-white text-[14px] font-medium hover:bg-blue-700 transition-colors"
              >
                + Add Horizontal Line @ {(radialMenu?.tapPrice ?? quote.bid).toFixed(quote.digits)}
              </button>

              {priceLines.filter((l) => l.symbol === quote.symbol).length === 0 ? (
                <p className="text-center text-[13px] text-slate-400 py-4">
                  No price lines placed on {quote.symbol}
                </p>
              ) : (
                <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
                  {priceLines
                    .filter((l) => l.symbol === quote.symbol)
                    .map((l) => (
                      <div key={l.id} className="py-2 px-1 flex items-center justify-between">
                        <span className="font-mono text-[13.5px] text-slate-800">
                          H-Line · {l.price.toFixed(quote.digits)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setPriceLines((prev) => prev.filter((item) => item.id !== l.id))
                          }
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                          aria-label="Delete line"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Chart Windows Modal */}
      {showWindowsMenu && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center"
          onClick={() => setShowWindowsMenu(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">Chart Windows</h2>
              <button
                type="button"
                onClick={() => setShowWindowsMenu(false)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100 p-2">
              <div className="px-3 py-3 flex items-center justify-between">
                <span className="text-[14px] font-medium text-slate-800">
                  Main Chart ({quote.symbol}, {timeframe})
                </span>
                <span className="text-[12px] font-semibold text-[#1570ef]">Active</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setIndicators((prev) => ({ ...prev, rsi14: !prev.rsi14 }))
                }
                className="w-full px-3 py-3 flex items-center justify-between hover:bg-slate-50 rounded-xl text-left"
              >
                <span className="text-[14px] font-medium text-slate-800">
                  Indicator Window 1 · RSI(14)
                </span>
                <span
                  className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                    indicators.rsi14 ? 'bg-[#1570ef] justify-end' : 'bg-slate-200 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pending Order Bottom Sheet (draggable modal, overlays chart & nav) */}
      {showPendingBar && (() => {
        const pendingTabs = [
          'Execution',
          'Buy Limit',
          'Sell Limit',
          'Buy Stop',
          'Sell Stop',
          'Buy Stop Limit',
          'Sell Stop Limit',
        ];
        const typeMap: Record<string, 'BUY_LIMIT' | 'SELL_LIMIT' | 'BUY_STOP' | 'SELL_STOP'> = {
          'Buy Limit': 'BUY_LIMIT',
          'Sell Limit': 'SELL_LIMIT',
          'Buy Stop': 'BUY_STOP',
          'Sell Stop': 'SELL_STOP',
          'Buy Stop Limit': 'BUY_STOP',
          'Sell Stop Limit': 'SELL_STOP',
        };
        const isExecution = pendingType === 'Execution';
        const isBuySide = pendingType.startsWith('Buy');
        const margin = calculateMarginUSD(quote, lot);
        const priceStep = Number(Math.pow(10, -quote.digits).toFixed(quote.digits));

        const bumpPrice = (dir: 1 | -1) => {
          const current = Number(pendingPrice);
          if (!Number.isFinite(current)) return;
          setPendingPrice((current + dir * priceStep).toFixed(quote.digits));
        };

        const resetSheetForm = () => {
          setStopLevelsOpen(false);
          setPendingSl('');
          setPendingTp('');
          setPendingComment('');
        };
        const dismissSheet = () => {
          setSheetY(720);
          sheetDismissRef.current = setTimeout(() => {
            setShowPendingBar(false);
            setSheetY(0);
            setSheetExpanded(false);
            resetSheetForm();
          }, 220);
        };
        const sheetDragStart = (e: React.PointerEvent) => {
          if (sheetDismissRef.current) {
            clearTimeout(sheetDismissRef.current);
            sheetDismissRef.current = null;
          }
          sheetDragDyRef.current = 0;
          sheetDragExpandedRef.current = sheetExpanded;
          sheetDragStartRef.current = e.clientY - sheetY;
          setSheetDragging(true);
          try {
            (e.target as Element).setPointerCapture?.(e.pointerId);
          } catch {
            // Pointer capture is unavailable for synthetic/inactive pointers
          }
        };
        const sheetDragMove = (e: React.PointerEvent) => {
          if (sheetDragStartRef.current === null) return;
          const dy = e.clientY - sheetDragStartRef.current;
          sheetDragDyRef.current = dy;
          setSheetY(Math.max(0, dy));
        };
        const sheetDragEnd = () => {
          setSheetDragging(false);
          sheetDragStartRef.current = null;
          const dy = sheetDragDyRef.current;
          if (!sheetDragExpandedRef.current) {
            // Peeked: drag up expands, drag down dismisses
            if (dy < -70) {
              setSheetY(0);
              setSheetExpanded(true);
            } else if (dy > 110) {
              dismissSheet();
            } else {
              setSheetY(0);
            }
          } else {
            // Expanded: drag down a little collapses to peek, far dismisses
            if (dy > 240) {
              dismissSheet();
            } else if (dy > 80) {
              setSheetY(0);
              setSheetExpanded(false);
            } else {
              setSheetY(0);
            }
          }
        };

        const submitPending = () => {
          const trigger = Number(pendingPrice);
          if (!Number.isFinite(trigger) || trigger <= 0) return;
          const orderType = typeMap[pendingType];
          if (!orderType) return;
          const ok = onPlacePendingOrder({
            symbol: quote.symbol,
            orderType,
            volume: lot,
            triggerPrice: trigger,
            sl: pendingSl.trim() ? Number(pendingSl) : null,
            tp: pendingTp.trim() ? Number(pendingTp) : null,
          });
          if (ok !== false) {
            setShowPendingBar(false);
            setSheetY(0);
            setSheetExpanded(false);
            resetSheetForm();
          }
        };

        return (
          <div
            className={`${
              isDesktopPanel ? 'absolute' : 'fixed'
            } inset-x-0 bottom-0 z-30 bg-white rounded-t-2xl shadow-[0_-10px_36px_rgba(15,23,42,0.28)]`}
            style={{
              transform: `translateY(${sheetY + sheetSlide}px)`,
              maxHeight: sheetExpanded ? '100dvh' : '124px',
              overflowY: sheetExpanded ? 'auto' : 'hidden',
              transition: sheetDragging
                ? 'none'
                : 'transform 220ms ease-out, max-height 220ms ease-out',
            }}
          >
            {/* Drag handle */}
            <div
              className="pt-2 pb-1 flex justify-center cursor-grab active:cursor-grabbing touch-none select-none"
              onPointerDown={sheetDragStart}
              onPointerMove={sheetDragMove}
              onPointerUp={sheetDragEnd}
              onPointerCancel={sheetDragEnd}
              role="button"
              aria-label="Drag pending order sheet"
            >
              <span className="w-10 h-[5px] rounded-full bg-[#c9ced2]" />
            </div>

            {/* Symbol + live bid/ask */}
            <div className="px-4 pb-1 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  const idx = allQuotes.findIndex((q) => q.symbol === quote.symbol);
                  if (idx === -1 || allQuotes.length < 2) return;
                  onChangeSymbol(allQuotes[(idx + 1) % allQuotes.length].symbol);
                }}
                className="flex items-center gap-1.5 hover:bg-slate-50 rounded px-1 transition-colors shrink-0"
                title="Switch symbol"
              >
                <span className="font-condensed text-[16.5px] font-bold text-[#1570ef] tracking-wide">
                  {quote.symbol}
                </span>
                <ChevronsUpDown className="w-[15px] h-[15px] text-[#1570ef]" />
              </button>
              <div className="flex items-center gap-5 shrink-0">
                <span className="text-[16px] font-bold text-[#111827]">{quote.bid.toFixed(quote.digits)}</span>
                <span className="text-[16px] font-bold text-[#111827]">{quote.ask.toFixed(quote.digits)}</span>
              </div>
            </div>
            <div className="px-5 pb-2.5 text-[12.5px] text-[#757575] leading-snug truncate">
              {quote.description}
            </div>

            {/* Execution type tabs */}
            <div className="flex overflow-x-auto no-scrollbar border-y border-slate-100">
              {pendingTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPendingType(tab)}
                  className={`whitespace-nowrap px-3 py-[9px] font-condensed text-[13.5px] font-bold tracking-wide transition-colors ${
                    pendingType === tab
                      ? 'text-[#e5483d]'
                      : 'text-[#37474f] hover:text-[#111827]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Volume row */}
            <div className="px-4 py-3 flex items-center justify-between gap-3 border-b border-slate-100">
              <span className="text-[14px] text-[#616161] shrink-0">Volume</span>
              <div className="flex items-center gap-1">
                <span className="min-w-[44px] text-center font-condensed text-[17px] font-bold text-[#111827]">
                  {lot.toFixed(2)}
                </span>
                <div className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => stepLot(1)}
                    className="w-6 h-4 flex items-center justify-center text-[#616161] hover:text-[#111827]"
                    aria-label="Increase volume"
                  >
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M6 15l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => stepLot(-1)}
                    className="w-6 h-4 flex items-center justify-center text-[#616161] hover:text-[#111827]"
                    aria-label="Decrease volume"
                  >
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
                <span className="text-[14px] text-[#616161] ml-2 flex items-center gap-0.5">
                  Lots
                  <ChevronsUpDown className="w-[13px] h-[13px] text-[#9e9e9e]" />
                </span>
              </div>
            </div>

            {/* Volume slider */}
            <div className="px-4 pt-2 pb-1">
              <input
                type="range"
                min={0.01}
                max={1}
                step={0.01}
                value={Math.min(1, Math.max(0.01, lot))}
                onChange={(e) => setLot(Number(e.target.value))}
                className="w-full h-1.5 accent-[#1976d2] cursor-pointer"
                aria-label="Volume slider"
              />
            </div>

            {/* Margin row */}
            <div className="px-4 py-2 flex items-center justify-between text-[13px]">
              <span className="text-[#616161]">
                Margin: <span className="text-[#111827] font-medium">{margin.toFixed(2)} USD</span>
              </span>
              <span className="text-[#9e9e9e] text-[12px]">{expiration === 'GTC' ? 'Good till cancelled' : 'Good till date'}</span>
            </div>

            {/* Price row (hidden for market execution) */}
            {!isExecution && (
              <div className="px-4 py-2.5 flex items-center justify-between gap-3 border-t border-slate-100">
                <span className="text-[14px] text-[#616161] shrink-0">Price</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    inputMode="decimal"
                    step={priceStep}
                    value={pendingPrice}
                    onChange={(e) => setPendingPrice(e.target.value)}
                    className="w-24 text-right font-condensed text-[17px] font-bold text-[#111827] bg-transparent focus:outline-none"
                    aria-label="Trigger price"
                  />
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => bumpPrice(1)}
                      className="w-6 h-4 flex items-center justify-center text-[#616161] hover:text-[#111827]"
                      aria-label="Increase price"
                    >
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M6 15l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => bumpPrice(-1)}
                      className="w-6 h-4 flex items-center justify-center text-[#616161] hover:text-[#111827]"
                      aria-label="Decrease price"
                    >
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Add Stop Levels */}
            {!isExecution && (
              <div className="px-4 py-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setStopLevelsOpen((v) => !v)}
                  className="text-[14px] font-medium text-[#1976d2] hover:underline"
                >
                  {stopLevelsOpen ? 'Remove Stop Levels' : 'Add Stop Levels'}
                </button>
              </div>
            )}
            {stopLevelsOpen && !isExecution && (
              <>
                <div className="px-4 py-2 flex items-center justify-between gap-3 border-t border-slate-100">
                  <span className="text-[14px] text-[#e5483d] shrink-0">Stop Loss</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    step={priceStep}
                    value={pendingSl}
                    onChange={(e) => setPendingSl(e.target.value)}
                    placeholder="Not set"
                    className="w-24 text-right font-condensed text-[15px] text-[#111827] bg-transparent focus:outline-none placeholder:text-[#bdbdbd]"
                    aria-label="Stop loss price"
                  />
                </div>
                <div className="px-4 py-2 flex items-center justify-between gap-3 border-t border-slate-100">
                  <span className="text-[14px] text-[#27a744] shrink-0">Take Profit</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    step={priceStep}
                    value={pendingTp}
                    onChange={(e) => setPendingTp(e.target.value)}
                    placeholder="Not set"
                    className="w-24 text-right font-condensed text-[15px] text-[#111827] bg-transparent focus:outline-none placeholder:text-[#bdbdbd]"
                    aria-label="Take profit price"
                  />
                </div>
              </>
            )}

            {/* Expiration + Comment */}
            {!isExecution && (
              <>
                <div className="px-4 py-2 flex items-center gap-2 border-t border-slate-100">
                  <span className="text-[14px] text-[#616161] shrink-0">Expiration:</span>
                  <select
                    value={expiration}
                    onChange={(e) => setExpiration(e.target.value)}
                    className="text-[14px] font-medium text-[#1976d2] bg-transparent focus:outline-none"
                    aria-label="Expiration policy"
                  >
                    <option value="GTC">GTC</option>
                    <option value="GTD">Specified</option>
                  </select>
                </div>
                <div className="px-4 py-2 flex items-center gap-2 border-t border-slate-100">
                  <span className="text-[14px] text-[#616161] shrink-0">Comment:</span>
                  <input
                    type="text"
                    value={pendingComment}
                    onChange={(e) => setPendingComment(e.target.value)}
                    placeholder="Add comment"
                    className="flex-1 min-w-0 text-[14px] text-[#111827] bg-transparent focus:outline-none placeholder:text-[#9e9e9e]"
                    aria-label="Order comment"
                  />
                </div>
              </>
            )}

            {/* Place buttons */}
            <div className="px-4 pt-3 pb-5 flex gap-2">
              {isExecution ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onQuickTrade('sell', lot);
                      setShowPendingBar(false);
                      setSheetExpanded(false);
                    }}
                    className="flex-1 py-3.5 rounded-xl bg-[#e5483d] text-white text-[14.5px] font-bold tracking-[0.04em] uppercase active:bg-[#c93a30] transition-colors"
                  >
                    Sell Market
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onQuickTrade('buy', lot);
                      setShowPendingBar(false);
                      setSheetExpanded(false);
                    }}
                    className="flex-1 py-3.5 rounded-xl bg-[#2979e8] text-white text-[14.5px] font-bold tracking-[0.04em] uppercase active:bg-[#1f63c4] transition-colors"
                  >
                    Buy Market
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={submitPending}
                  className={`w-full py-3.5 rounded-xl text-white text-[15px] font-bold transition-colors ${
                    isBuySide
                      ? 'bg-[#2979e8] active:bg-[#1f63c4]'
                      : 'bg-[#e5483d] active:bg-[#c93a30]'
                  }`}
                >
                  Place {pendingType}
                </button>
              )}
            </div>
          </div>
        );
      })()}

    </div>
  );
}
