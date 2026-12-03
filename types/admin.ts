export type AdminSection =
  | 'overview'
  | 'users'
  | 'gateways'
  | 'brokers'
  | 'settings';

export type TraderAccountStatus = 'active' | 'pending_kyc' | 'suspended';
export type AccountTier = 'Demo' | 'Standard' | 'Pro ECN' | 'Raw Spread';
export type TraderAccountMode = 'Real' | 'Demo';

export interface AdminTraderUser {
  id: string;
  accountNumber: string;
  fullName: string;
  email: string;
  country: string;
  brokerName: string;
  accountMode: TraderAccountMode;
  tier: AccountTier;
  brokerServer: string;
  balance: number;
  equity: number;
  leverage: string;
  kycVerified: boolean;
  status: TraderAccountStatus;
  createdAt: string;
  lastActive: string;
  password?: string;
  /** Outcome-control percentage (0-100): share of trades rigged to win. null/undefined = normal market behavior. */
  winRate?: number | null;
}

export type GatewayCategory = 'Card' | 'Crypto' | 'Bank Wire' | 'Mobile Money' | 'E-Wallet';

export interface PaymentGateway {
  id: string;
  name: string;
  provider: string;
  category: GatewayCategory;
  currencies: string[];
  minDeposit: number;
  maxDeposit: number;
  feePercent: number;
  settlementTime: string;
  mode: 'live' | 'sandbox';
  enabled: boolean;
  endpointUrl: string;
  maskedKey: string;
  monthlyVolume: number;
}

export type BrokerExecutionType = 'ECN' | 'STP' | 'Market Maker';
export type BrokerStatus = 'online' | 'maintenance' | 'offline';

export interface BrokerServer {
  id: string;
  brokerName: string;
  name: string;
  region: string;
  host: string;
  port: number;
  executionType: BrokerExecutionType;
  maxLeverage: string;
  spreadMarkupPoints: number;
  commissionPerLot: number;
  activeAccounts: number;
  isDemo: boolean;
  status: BrokerStatus;
}

export interface AdminSettings {
  platformName: string;
  supportEmail: string;
  defaultDemoBalance: number;
  defaultLeverage: string;
  marginCallLevel: number;
  stopOutLevel: number;
  requireKycForWithdrawal: boolean;
  allowNewRegistrations: boolean;
  maintenanceMode: boolean;
  twoFactorEnforced: boolean;
}

export interface AdminActivityLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  category: 'user' | 'gateway' | 'broker' | 'settings' | 'security';
}

export interface VolumeSeriesPoint {
  label: string;
  deposits: number;
  withdrawals: number;
  tradingVolumeMillions: number;
}

export interface AdminDashboardData {
  users: AdminTraderUser[];
  gateways: PaymentGateway[];
  brokers: BrokerServer[];
  settings: AdminSettings;
  activity: AdminActivityLog[];
  volumeSeries: VolumeSeriesPoint[];
}

export interface AdminSessionUser {
  email: string;
  name: string;
  role: 'Super Admin';
}
