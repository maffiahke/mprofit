import {
  Candle,
  Channel,
  SymbolCategory,
  SymbolQuote,
  Timeframe,
} from '@/types/trading';
import { EXTRA_MT5_CATALOG } from '@/lib/mt5-catalog';

export const INITIAL_WATCHLIST_SYMBOLS: SymbolQuote[] = [
  {
    symbol: 'AUDCAD.m',
    base: 'AUD',
    quote: 'CAD',
    category: 'Forex M',
    description: 'Australian Dollar vs Canadian Dollar',
    digits: 5,
    bid: 0.94462,
    ask: 0.94477,
    open: 0.94510,
    low: 0.94270,
    high: 0.94607,
    changePct: -0.05,
    changePoints: -48,
    spreadPoints: 15,
    bidDir: 'down',
    askDir: 'down',
    time: '09:14:44',
    contractSize: 100000,
  },
  {
    symbol: 'AUDCHF.m',
    base: 'AUD',
    quote: 'CHF',
    category: 'Forex M',
    description: 'Australian Dollar vs Swiss Franc',
    digits: 5,
    bid: 0.56030,
    ask: 0.56048,
    open: 0.56087,
    low: 0.55953,
    high: 0.56184,
    changePct: -0.10,
    changePoints: -57,
    spreadPoints: 18,
    bidDir: 'up',
    askDir: 'up',
    time: '09:14:44',
    contractSize: 100000,
  },
  {
    symbol: 'AUDJPY.m',
    base: 'AUD',
    quote: 'JPY',
    category: 'Forex M',
    description: 'Australian Dollar vs Japanese Yen',
    digits: 3,
    bid: 106.577,
    ask: 106.597,
    open: 106.501,
    low: 106.179,
    high: 106.694,
    changePct: 0.07,
    changePoints: 76,
    spreadPoints: 20,
    bidDir: 'up',
    askDir: 'down',
    time: '09:14:45',
    contractSize: 100000,
  },
  {
    symbol: 'AUDNZD.m',
    base: 'AUD',
    quote: 'NZD',
    category: 'Forex M',
    description: 'Australian Dollar vs New Zealand Dollar',
    digits: 5,
    bid: 1.22005,
    ask: 1.22030,
    open: 1.22197,
    low: 1.21793,
    high: 1.22366,
    changePct: -0.16,
    changePoints: -192,
    spreadPoints: 25,
    bidDir: 'down',
    askDir: 'up',
    time: '09:14:44',
    contractSize: 100000,
  },
  {
    symbol: 'AUDUSD.m',
    base: 'AUD',
    quote: 'USD',
    category: 'Forex M',
    description: 'Australian Dollar vs US Dollar',
    digits: 5,
    bid: 0.66311,
    ask: 0.66320,
    open: 0.66231,
    low: 0.66060,
    high: 0.66358,
    changePct: 0.12,
    changePoints: 80,
    spreadPoints: 9,
    bidDir: 'up',
    askDir: 'up',
    time: '09:14:44',
    contractSize: 100000,
  },
  {
    symbol: 'CADCHF.m',
    base: 'CAD',
    quote: 'CHF',
    category: 'Forex M',
    description: 'Canadian Dollar vs Swiss Franc',
    digits: 5,
    bid: 0.59300,
    ask: 0.59318,
    open: 0.59326,
    low: 0.59246,
    high: 0.59381,
    changePct: -0.04,
    changePoints: -26,
    spreadPoints: 18,
    bidDir: 'up',
    askDir: 'up',
    time: '09:14:44',
    contractSize: 100000,
  },
  {
    symbol: 'CADJPY.m',
    base: 'CAD',
    quote: 'JPY',
    category: 'Forex M',
    description: 'Canadian Dollar vs Japanese Yen',
    digits: 3,
    bid: 112.794,
    ask: 112.814,
    open: 112.646,
    low: 112.478,
    high: 112.841,
    changePct: 0.13,
    changePoints: 148,
    spreadPoints: 20,
    bidDir: 'up',
    askDir: 'down',
    time: '09:14:44',
    contractSize: 100000,
  },
  {
    symbol: 'CHFJPY.m',
    base: 'CHF',
    quote: 'JPY',
    category: 'Forex M',
    description: 'Swiss Franc vs Japanese Yen',
    digits: 3,
    bid: 190.174,
    ask: 190.196,
    open: 189.838,
    low: 189.479,
    high: 190.194,
    changePct: 0.18,
    changePoints: 336,
    spreadPoints: 22,
    bidDir: 'down',
    askDir: 'up',
    time: '09:14:44',
    contractSize: 100000,
  },
  {
    symbol: 'EURAUD.m',
    base: 'EUR',
    quote: 'AUD',
    category: 'Forex M',
    description: 'Euro vs Australian Dollar',
    digits: 5,
    bid: 1.59418,
    ask: 1.59443,
    open: 1.59132,
    low: 1.58890,
    high: 1.59610,
    changePct: 0.18,
    changePoints: 286,
    spreadPoints: 25,
    bidDir: 'up',
    askDir: 'up',
    time: '09:14:44',
    contractSize: 100000,
  },
  {
    symbol: 'EURCAD.m',
    base: 'EUR',
    quote: 'CAD',
    category: 'Forex M',
    description: 'Euro vs Canadian Dollar',
    digits: 5,
    bid: 1.50642,
    ask: 1.50662,
    open: 1.50485,
    low: 1.50290,
    high: 1.50795,
    changePct: 0.10,
    changePoints: 157,
    spreadPoints: 20,
    bidDir: 'up',
    askDir: 'up',
    time: '09:14:44',
    contractSize: 100000,
  },
  {
    symbol: 'EURCHF.m',
    base: 'EUR',
    quote: 'CHF',
    category: 'Forex M',
    description: 'Euro vs Swiss Franc',
    digits: 5,
    bid: 0.93595,
    ask: 0.93611,
    open: 0.93640,
    low: 0.93480,
    high: 0.93710,
    changePct: -0.05,
    changePoints: -45,
    spreadPoints: 16,
    bidDir: 'down',
    askDir: 'down',
    time: '09:14:44',
    contractSize: 100000,
  },
];

export const EXTRA_AVAILABLE_SYMBOLS: SymbolQuote[] = EXTRA_MT5_CATALOG;

export const ALL_SYMBOLS_POOL: SymbolQuote[] = [
  ...INITIAL_WATCHLIST_SYMBOLS,
  ...EXTRA_MT5_CATALOG,
];

export const TIMEFRAME_SECONDS: Record<Timeframe, number> = {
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

/**
 * Deep history buffer per timeframe so the chart can be scrolled horizontally
 * back through previous dates up to the current date/time.
 */
export const HISTORY_BARS: Record<Timeframe, number> = {
  M1: 2000, // ~33 hours
  M5: 1728, // ~6 days
  M15: 1152, // ~12 days
  M30: 960, // ~20 days
  H1: 720, // ~30 days
  H4: 540, // ~90 days
  D1: 380, // ~1.5 years
  W1: 260, // ~5 years
  MN: 120, // 10 years
};

/**
 * Returns true when the instrument's market is currently open.
 * BTC trades 24/7 (also on weekends). Every other instrument (Forex, Metals,
 * Oil, Indices, Shares, other crypto) follows the standard broker week:
 * open Mon 00:00 UTC through Fri 21:00 UTC, then closed until Sunday 21:00 UTC.
 */
export function isMarketOpenNow(
  category: SymbolCategory,
  symbol = '',
  now: Date = new Date()
): boolean {
  if (/^BTC/i.test(symbol)) return true;
  const day = now.getUTCDay();
  const hourFrac = now.getUTCHours() + now.getUTCMinutes() / 60;
  if (day === 6) return false; // Saturday
  if (day === 0) return hourFrac >= 21; // Sunday: reopens 21:00 UTC
  if (day === 5) return hourFrac < 21; // Friday: closes 21:00 UTC
  return true;
}

export interface SplitPrice {
  prefix: string;
  pips: string;
  pipette: string;
}

/**
 * Splits a formatted price into MT5 3-tier typography:
 * e.g., 0.94462 (digits=5) -> prefix "0.94", pips "46", pipette "2"
 * e.g., 106.577 (digits=3) -> prefix "106.", pips "57", pipette "7"
 * e.g., 2642.35 (digits=2) -> prefix "2642.", pips "35", pipette ""
 */
export function splitPriceForMT5(price: number, digits: number): SplitPrice {
  const str = price.toFixed(digits);
  if (digits === 2) {
    return {
      prefix: str.slice(0, -2),
      pips: str.slice(-2),
      pipette: '',
    };
  }
  return {
    prefix: str.slice(0, -3),
    pips: str.slice(-3, -1),
    pipette: str.slice(-1),
  };
}

/**
 * Generates deterministic realistic candle history ending at current bid price.
 * For AUDCAD.m M5, uses a shaped trajectory matching Screenshot 2.
 */
export function generateCandlesForSymbol(
  quote: SymbolQuote,
  timeframe: Timeframe,
  count = 96
): Candle[] {
  const stepSec = TIMEFRAME_SECONDS[timeframe];
  // Anchor the newest bar to NOW (aligned to the timeframe boundary) so the
  // time axis always ends at the current date/time.
  const baseAnchor = Math.floor(Date.now() / 1000 / stepSec) * stepSec;
  const candles: Candle[] = [];

  const pipSize = quote.digits === 3 ? 0.01 : quote.digits === 2 ? 0.1 : 0.0001;
  const volScale = pipSize * Math.sqrt(stepSec / 300) * 1.35;

  // Deterministic pseudo-random based on symbol + timeframe
  let seed = 0;
  for (let i = 0; i < quote.symbol.length; i++) {
    seed = (seed * 31 + quote.symbol.charCodeAt(i)) % 100000;
  }
  seed += stepSec;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  if (quote.symbol === 'AUDCAD.m' && timeframe === 'M5') {
    // Specific silhouette matching Screenshot 2:
    // ~42 bars visible near right side: spike up to ~0.94598 at ~06:25, chop 0.9451-0.9456, drop to 0.94467 at 09:15
    const targetClose = quote.bid;
    const total = count;
    let price = 0.94525;
    for (let i = 0; i < total; i++) {
      const idxFromEnd = total - 1 - i;
      const t = baseAnchor - idxFromEnd * stepSec;
      let delta = (nextRand() - 0.5) * 0.00022;

      if (idxFromEnd === 38) delta = 0.00055; // tall green spike
      else if (idxFromEnd === 37) delta = -0.00042; // tall red follow-up
      else if (idxFromEnd >= 25 && idxFromEnd <= 36) delta = (nextRand() - 0.52) * 0.00022;
      else if (idxFromEnd >= 16 && idxFromEnd <= 24) delta = (nextRand() - 0.44) * 0.0002;
      else if (idxFromEnd >= 10 && idxFromEnd <= 15) delta = -0.00004 + (nextRand() - 0.5) * 0.00018;
      else if (idxFromEnd >= 2 && idxFromEnd <= 9) delta = -0.00011 - nextRand() * 0.00007;
      else if (idxFromEnd === 1) delta = -0.00015;
      else if (idxFromEnd === 0) delta = targetClose - price;

      const open = price;
      const close = idxFromEnd === 0 ? targetClose : Number((open + delta).toFixed(quote.digits));
      const wickUp = (0.00004 + nextRand() * 0.00018);
      const wickDown = (0.00004 + nextRand() * 0.00018);
      const high = Number((Math.max(open, close) + wickUp).toFixed(quote.digits));
      const low = Number((Math.min(open, close) - wickDown).toFixed(quote.digits));
      candles.push({ time: t, open, high, low, close });
      price = close;
    }
    return candles;
  }

  // Generic realistic random walk backwards from current bid
  const rawDeltas: number[] = [];
  for (let i = 0; i < count; i++) {
    rawDeltas.push((nextRand() - 0.495) * volScale * 2.1);
  }

  // Work backwards from quote.bid so the final candle closes at quote.bid
  const closes: number[] = new Array(count);
  closes[count - 1] = quote.bid;
  for (let i = count - 2; i >= 0; i--) {
    closes[i] = Number((closes[i + 1] - rawDeltas[i + 1]).toFixed(quote.digits));
  }

  for (let i = 0; i < count; i++) {
    const t = baseAnchor - (count - 1 - i) * stepSec;
    const open = i === 0 ? Number((closes[0] - rawDeltas[0]).toFixed(quote.digits)) : closes[i - 1];
    const close = closes[i];
    const wickUp = nextRand() * volScale * 1.1;
    const wickDown = nextRand() * volScale * 1.1;
    const high = Number((Math.max(open, close) + wickUp).toFixed(quote.digits));
    const low = Number((Math.min(open, close) - wickDown).toFixed(quote.digits));
    candles.push({ time: t, open, high, low, close });
  }

  return candles;
}

const USD_PER_UNIT: Record<string, number> = {
  USD: 1,
  EUR: 1.057,
  GBP: 1.269,
  AUD: 0.663,
  NZD: 0.544,
  CHF: 1 / 0.885,
  CAD: 1 / 1.425,
  JPY: 1 / 151.4,
  SGD: 1 / 1.344,
  HKD: 1 / 7.782,
  ZAR: 1 / 18.14,
  TRY: 1 / 34.73,
  MXN: 1 / 20.38,
  SEK: 1 / 10.94,
  NOK: 1 / 11.07,
  DKK: 1 / 7.054,
  PLN: 1 / 4.062,
  HUF: 1 / 391.4,
  CZK: 1 / 23.85,
  CNH: 1 / 7.287,
  THB: 1 / 34.49,
  ILS: 1 / 3.643,
  RON: 1 / 4.702,
};

/**
 * Calculates floating P/L in USD (account currency) for an open or closed position.
 */
export function calculateProfitUSD(
  quote: SymbolQuote,
  side: 'buy' | 'sell',
  volume: number,
  openPrice: number,
  currentClosePrice: number
): number {
  const diff = side === 'buy' ? currentClosePrice - openPrice : openPrice - currentClosePrice;
  const rawQuoteProfit = diff * volume * quote.contractSize;
  const rateToUSD = USD_PER_UNIT[quote.quote] ?? 1;
  return Number((rawQuoteProfit * rateToUSD).toFixed(2));
}

/**
 * Calculates required margin in USD at 1:500 leverage.
 */
export function calculateMarginUSD(
  quote: SymbolQuote,
  volume: number,
  leverage = 500
): number {
  const notionalBase = volume * quote.contractSize;
  let notionalUSD: number;
  if (USD_PER_UNIT[quote.base]) {
    notionalUSD = notionalBase * USD_PER_UNIT[quote.base];
  } else {
    const quoteToUSD = USD_PER_UNIT[quote.quote] ?? 1;
    notionalUSD = notionalBase * quote.bid * quoteToUSD;
  }

  return Number((notionalUSD / leverage).toFixed(2));
}

export function formatMT5DateTime(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export const INITIAL_CHANNELS: Channel[] = [
  {
    id: 'algo-trading',
    name: 'Algo Trading',
    verified: true,
    membersText: '665.8 k',
    preview: 'The best publications of the largest comm...',
    avatarVariant: 'mql5',
    messages: [
      {
        id: 'm1',
        sender: 'MQL5 Editorial',
        text: 'New article: Building a low-latency multi-currency tick scanner in MQL5 using OnBookEvent and ring buffers.',
        time: '08:12',
      },
      {
        id: 'm2',
        sender: 'MQL5 Editorial',
        text: 'Market Watch tip: Check AUDCAD.m volatility compression ahead of North American session open.',
        time: '09:04',
      },
    ],
  },
  {
    id: 'scalping',
    name: 'Scalping',
    membersText: '21.9 k',
    preview: 'Ride the breakout, lock the trend, and let m...',
    avatarVariant: 'scalping',
    messages: [
      {
        id: 'm1',
        sender: 'Secret Scalper Room',
        text: 'Ride the breakout, lock the trend, and let momentum carry your partial take-profits on M5.',
        time: '08:45',
      },
      {
        id: 'm2',
        sender: 'Lead Desk',
        text: 'AUDUSD.m spread holding tight at 0.9 pips. Watching 0.66358 intraday high for liquidity sweep.',
        time: '09:11',
      },
    ],
  },
  {
    id: 'advance-ai-scanner',
    name: 'Advance AI Scanner',
    membersText: '3.1 k',
    preview: 'Advance AI Scanner is a multi-symbol anal...',
    avatarVariant: 'ai-scanner',
    messages: [
      {
        id: 'm1',
        sender: 'Scanner Feed',
        text: 'Advance AI Scanner is a multi-symbol analysis stream highlighting RSI divergence across M5 and M15.',
        time: '07:50',
      },
      {
        id: 'm2',
        sender: 'Scanner Feed',
        text: 'Alert: AUDNZD.m approaching daily support near 1.21950 (-0.16%).',
        time: '09:02',
      },
    ],
  },
  {
    id: 'ultra-sync',
    name: 'Ultra Sync Trade Copier MT5 & ...',
    membersText: '2.1 k',
    preview: 'Ultra Sync Trade Copier. Master lightning-f...',
    avatarVariant: 'ultra-sync',
    messages: [
      {
        id: 'm1',
        sender: 'Ultra Sync Support',
        text: 'Ultra Sync Trade Copier. Master lightning-fast cross-account mirroring with proportional equity lot sizing.',
        time: '08:30',
      },
    ],
  },
  {
    id: 'phoenix-manager',
    name: 'Phoenix Trade Manager MT5 | ...',
    membersText: '1.7 k',
    preview: 'Welcome to the official community for Ph...',
    avatarVariant: 'phoenix',
    messages: [
      {
        id: 'm1',
        sender: 'Phoenix Admin',
        text: 'Welcome to the official community for Phoenix Trade Manager MT5. Automatic break-even & trailing stop templates updated.',
        time: '08:05',
      },
    ],
  },
  {
    id: 'multi-strategy',
    name: 'Multi-Strategy Market Scanner',
    membersText: '1.4 k',
    preview: 'Multi-strategy market scanning. Filter mult...',
    avatarVariant: 'multi-strategy',
    messages: [
      {
        id: 'm1',
        sender: 'Market Scanner',
        text: 'Multi-strategy market scanning. Filter multiple symbols by ATR expansion, spread threshold, and session trend.',
        time: '08:40',
      },
    ],
  },
  {
    id: 'prop-firm',
    name: 'Prop Firm Trade Manager | Fun...',
    membersText: '1.1 k',
    preview: 'Welcome to the ultimate community for m...',
    avatarVariant: 'prop-firm',
    messages: [
      {
        id: 'm1',
        sender: 'Risk Desk',
        text: 'Welcome to the ultimate community for managing daily drawdown limits and consistent 0.5% risk per setup.',
        time: '07:15',
      },
    ],
  },
  {
    id: 'elite-trade-circle',
    name: 'Elite Trade Circle',
    membersText: '2.3 k',
    preview: 'Unleash the power of automated execution.',
    avatarVariant: 'elite-circle',
    messages: [
      {
        id: 'm1',
        sender: 'Elite Trade Circle',
        text: 'Unleash the power of automated execution. New London-NY overlap session report posted.',
        time: '08:55',
      },
    ],
  },
  {
    id: 'forecast-levels',
    name: 'Forecast and Levels',
    membersText: '495.0 k',
    preview: 'Mini-articles with technical and fundamen...',
    avatarVariant: 'forecast',
    messages: [
      {
        id: 'm1',
        sender: 'Daily Levels',
        text: 'Mini-articles with technical and fundamental daily key levels: CHFJPY.m testing 190.20 resistance zone.',
        time: '09:08',
      },
    ],
  },
  {
    id: 'apollo-forex',
    name: 'Apollo Forex Systems',
    membersText: '184.9 k',
    preview: 'Precision swing setups and weekly macro...',
    avatarVariant: 'apollo',
    messages: [
      {
        id: 'm1',
        sender: 'Apollo Desk',
        text: 'Precision swing setups and weekly macro outlook for JPY and commodity crosses.',
        time: '06:50',
      },
    ],
  },
];
