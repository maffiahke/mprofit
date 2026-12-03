export type CurrencyCode =
  | 'AUD'
  | 'CAD'
  | 'CHF'
  | 'JPY'
  | 'NZD'
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'XAU'
  | (string & {});

export type SymbolCategory =
  | 'Crypto M'
  | 'EU Shares M'
  | 'Forex Exotic M'
  | 'Forex M'
  | 'Indices M'
  | 'Metals M'
  | 'OIL M'
  | 'Synthetic algorithmic indices M'
  | 'Synthetic basket indices M'
  | 'US Shares M';

export type TickDirection = 'up' | 'down' | 'neutral';

export type Timeframe = 'M1' | 'M5' | 'M15' | 'M30' | 'H1' | 'H4' | 'D1' | 'W1' | 'MN';

export type MainTab = 'quotes' | 'charts' | 'trade' | 'history' | 'messages';

export type HistorySubTab = 'positions' | 'orders' | 'deals';

export type OrderType =
  | 'MARKET_BUY'
  | 'MARKET_SELL'
  | 'BUY_LIMIT'
  | 'SELL_LIMIT'
  | 'BUY_STOP'
  | 'SELL_STOP';

export interface SymbolQuote {
  symbol: string;
  base: CurrencyCode;
  quote: CurrencyCode;
  category: SymbolCategory;
  description: string;
  digits: number; // 5 for standard FX, 3 for JPY pairs, 2 for XAU/Indices/Shares
  bid: number;
  ask: number;
  open: number;
  low: number;
  high: number;
  changePct: number;
  changePoints: number;
  spreadPoints: number;
  bidDir: TickDirection;
  askDir: TickDirection;
  time: string; // HH:MM:SS
  contractSize: number; // 100000 for FX, 100 for XAU/Shares, 1 for Indices/Crypto
}

export interface Candle {
  time: number; // unix seconds
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface Position {
  id: string;
  ticket: number;
  symbol: string;
  side: 'buy' | 'sell';
  volume: number;
  openPrice: number;
  sl: number | null;
  tp: number | null;
  openTime: string; // YYYY.MM.DD HH:MM:SS
  swap: number;
  commission: number;
  comment?: string;
  /** Internal outcome-control assignment (admin win-rate feature). */
  rigged?: 'win' | 'loss';
  /** Ticks remaining until the rigged outcome is enforced. */
  rigHold?: number;
  /** Synthetic exit distance (in price units) when the market is uncooperative. */
  rigPoints?: number;
}

export interface PendingOrder {
  id: string;
  ticket: number;
  symbol: string;
  orderType: Exclude<OrderType, 'MARKET_BUY' | 'MARKET_SELL'>;
  volume: number;
  triggerPrice: number;
  sl: number | null;
  tp: number | null;
  createdTime: string;
  status: 'placed' | 'filled' | 'canceled';
}

export interface ClosedPosition {
  id: string;
  ticket: number;
  symbol: string;
  side: 'buy' | 'sell';
  volume: number;
  openPrice: number;
  closePrice: number;
  openTime: string;
  closeTime: string;
  profit: number;
  swap: number;
  commission: number;
  sl: number | null;
  tp: number | null;
}

export interface BalanceEntry {
  id: string;
  type: 'Deposit' | 'Withdrawal';
  time: string;
  amount: number;
}

export interface DealRecord {
  id: string;
  ticket: number;
  orderTicket: number;
  symbol: string;
  type: 'buy' | 'sell' | 'balance';
  direction: 'in' | 'out' | 'balance';
  volume: number;
  price: number;
  profit: number;
  swap: number;
  commission: number;
  time: string;
}

export interface ChannelMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
  isOwn?: boolean;
}

export interface Channel {
  id: string;
  name: string;
  verified?: boolean;
  membersText: string;
  preview: string;
  avatarVariant:
    | 'mql5'
    | 'scalping'
    | 'ai-scanner'
    | 'ultra-sync'
    | 'phoenix'
    | 'multi-strategy'
    | 'prop-firm'
    | 'elite-circle'
    | 'forecast'
    | 'apollo';
  messages: ChannelMessage[];
}

export interface ChartIndicators {
  sma20: boolean;
  ema50: boolean;
  bollinger: boolean;
  rsi14: boolean;
}
