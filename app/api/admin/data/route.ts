import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminToken } from '@/lib/admin-auth';
import { appendActivity, loadAdminData, saveAdminData } from '@/lib/admin-store';
import {
  AccountTier,
  AdminSettings,
  BrokerExecutionType,
  BrokerStatus,
  GatewayCategory,
  TraderAccountMode,
  TraderAccountStatus,
} from '@/types/admin';

function sanitizeEndpointUrl(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.trim()) return 'https://api.gateway.example/v1';
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return 'https://api.gateway.example/v1';
    }
    return parsed.toString();
  } catch {
    return 'https://api.gateway.example/v1';
  }
}

function maskKeyInput(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  const trimmed = raw.trim();
  if (trimmed.includes('••••')) return trimmed;
  const tail = trimmed.slice(-4);
  return `key_••••••••${tail}`;
}

const VALID_TIERS: AccountTier[] = ['Demo', 'Standard', 'Pro ECN', 'Raw Spread'];
const VALID_USER_STATUSES: TraderAccountStatus[] = ['active', 'pending_kyc', 'suspended'];
const VALID_GATEWAY_CATEGORIES: GatewayCategory[] = [
  'Card',
  'Crypto',
  'Bank Wire',
  'Mobile Money',
  'E-Wallet',
];
const VALID_BROKER_EXEC: BrokerExecutionType[] = ['ECN', 'STP', 'Market Maker'];
const VALID_BROKER_STATUS: BrokerStatus[] = ['online', 'maintenance', 'offline'];

export async function GET(req: NextRequest) {
  const admin = await verifyAdminToken(req.headers.get('authorization'));
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }
  return NextResponse.json(await loadAdminData());
}

export async function POST(req: NextRequest) {
  const admin = await verifyAdminToken(req.headers.get('authorization'));
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { action?: unknown; payload?: Record<string, unknown> };
    const action = typeof body.action === 'string' ? body.action : '';
    const payload = body.payload && typeof body.payload === 'object' ? body.payload : {};
    const data = await loadAdminData();

    switch (action) {
      case 'createUser': {
        const fullName =
          typeof payload.fullName === 'string' ? payload.fullName.trim() : '';
        const email =
          typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
        const country =
          typeof payload.country === 'string' && payload.country.trim()
            ? payload.country.trim()
            : 'Global';
        const brokerServer =
          typeof payload.brokerServer === 'string' && payload.brokerServer.trim()
            ? payload.brokerServer.trim()
            : 'JustMarkets-Demo2';
        const matchedServer = data.brokers.find((b) => b.name === brokerServer);
        const brokerName =
          typeof payload.brokerName === 'string' && payload.brokerName.trim()
            ? payload.brokerName.trim()
            : matchedServer?.brokerName || brokerServer.split('-')[0] || 'JustMarkets';
        const accountMode: TraderAccountMode =
          payload.accountMode === 'Real' || payload.accountMode === 'Demo'
            ? payload.accountMode
            : matchedServer?.isDemo
            ? 'Demo'
            : 'Real';
        const tier = VALID_TIERS.includes(payload.tier as AccountTier)
          ? (payload.tier as AccountTier)
          : accountMode === 'Demo'
          ? 'Demo'
          : 'Standard';
        const balance = Number(payload.balance);
        const safeBalance = Number.isFinite(balance) && balance >= 0 ? balance : 200;
        const leverage =
          typeof payload.leverage === 'string' && payload.leverage.trim()
            ? payload.leverage.trim()
            : '1:500';

        if (!fullName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return NextResponse.json(
            { error: 'Valid full name and email are required.' },
            { status: 400 }
          );
        }

        const nextAcc = String(2002335100 + data.users.length + Math.floor(Math.random() * 90));
        const now = new Date();
        const pad = (n: number) => String(n).padStart(2, '0');
        const createdAt = `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(
          now.getUTCDate()
        )} ${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}`;

        data.users.unshift({
          id: `usr-${Date.now()}`,
          accountNumber: nextAcc,
          fullName,
          email,
          country,
          brokerName,
          accountMode,
          tier,
          brokerServer,
          balance: Number(safeBalance.toFixed(2)),
          equity: Number(safeBalance.toFixed(2)),
          leverage,
          kycVerified: Boolean(payload.kycVerified),
          status: payload.kycVerified ? 'active' : 'pending_kyc',
          createdAt,
          lastActive: 'Just now',
          password:
            typeof payload.password === 'string' && payload.password.trim()
              ? payload.password.trim()
              : 'Trader@2026',
        });

        appendActivity(
          admin.email,
          `Created ${brokerName} ${accountMode} account #${nextAcc}`,
          fullName,
          'user',
          data
        );
        await saveAdminData(data);
        return NextResponse.json(data);
      }

      case 'updateUser': {
        const id = typeof payload.id === 'string' ? payload.id : '';
        const target = data.users.find((u) => u.id === id);
        if (!target) {
          return NextResponse.json({ error: 'User not found.' }, { status: 404 });
        }

        if (typeof payload.fullName === 'string' && payload.fullName.trim()) {
          target.fullName = payload.fullName.trim();
        }
        if (typeof payload.brokerName === 'string' && payload.brokerName.trim()) {
          target.brokerName = payload.brokerName.trim();
        }
        if (payload.accountMode === 'Real' || payload.accountMode === 'Demo') {
          target.accountMode = payload.accountMode;
        }
        if (typeof payload.brokerServer === 'string' && payload.brokerServer.trim()) {
          target.brokerServer = payload.brokerServer.trim();
          const matchedServer = data.brokers.find((b) => b.name === target.brokerServer);
          if (matchedServer && typeof payload.brokerName !== 'string') {
            target.brokerName = matchedServer.brokerName;
          }
        }
        if (VALID_TIERS.includes(payload.tier as AccountTier)) {
          target.tier = payload.tier as AccountTier;
        }
        if (typeof payload.leverage === 'string' && payload.leverage.trim()) {
          target.leverage = payload.leverage.trim();
        }
        if (typeof payload.balance === 'number' && Number.isFinite(payload.balance) && payload.balance >= 0) {
          const delta = payload.balance - target.balance;
          target.balance = Number(payload.balance.toFixed(2));
          target.equity = Number(Math.max(0, target.equity + delta).toFixed(2));
        }
        if (typeof payload.kycVerified === 'boolean') {
          target.kycVerified = payload.kycVerified;
        }
        if (VALID_USER_STATUSES.includes(payload.status as TraderAccountStatus)) {
          target.status = payload.status as TraderAccountStatus;
        }
        if (typeof payload.password === 'string' && payload.password.trim()) {
          target.password = payload.password.trim();
        }

        appendActivity(
          admin.email,
          `Updated trader account #${target.accountNumber}`,
          target.fullName,
          'user',
          data
        );
        await saveAdminData(data);
        return NextResponse.json(data);
      }

      case 'adjustBalance': {
        const id = typeof payload.id === 'string' ? payload.id : '';
        const target = data.users.find((u) => u.id === id);
        if (!target) {
          return NextResponse.json({ error: 'User not found.' }, { status: 404 });
        }
        const mode = payload.mode === 'subtract' ? 'subtract' : 'add';
        const amount = Number(payload.amount);
        if (!Number.isFinite(amount) || amount <= 0) {
          return NextResponse.json(
            { error: 'Adjustment amount must be a positive number.' },
            { status: 400 }
          );
        }
        const delta = mode === 'add' ? amount : -amount;
        const nextBalance = Number((target.balance + delta).toFixed(2));
        if (nextBalance < 0) {
          return NextResponse.json(
            { error: `Resulting balance cannot be negative (current ${target.balance.toFixed(2)}).` },
            { status: 400 }
          );
        }
        target.balance = nextBalance;
        target.equity = Number(Math.max(0, target.equity + delta).toFixed(2));
        target.lastActive = 'Just now';

        appendActivity(
          admin.email,
          `${mode === 'add' ? 'Credited' : 'Debited'} $${amount.toLocaleString()} ${
            mode === 'add' ? 'to' : 'from'
          } account #${target.accountNumber}`,
          target.fullName,
          'user',
          data
        );
        await saveAdminData(data);
        return NextResponse.json(data);
      }

      case 'setWinRate': {
        const id = typeof payload.id === 'string' ? payload.id : '';
        const target = data.users.find((u) => u.id === id);
        if (!target) {
          return NextResponse.json({ error: 'User not found.' }, { status: 404 });
        }
        let winRate: number | null = null;
        if (payload.winRate !== null && payload.winRate !== undefined && payload.winRate !== '') {
          const n = Number(payload.winRate);
          if (!Number.isFinite(n) || n < 0 || n > 100) {
            return NextResponse.json(
              { error: 'Win rate must be a number between 0 and 100.' },
              { status: 400 }
            );
          }
          winRate = n;
        }
        target.winRate = winRate;

        appendActivity(
          admin.email,
          winRate === null
            ? 'Cleared win-rate control (normal market behavior)'
            : `Set win-rate control to ${winRate}% for account #${target.accountNumber}`,
          target.fullName,
          'user',
          data
        );
        await saveAdminData(data);
        return NextResponse.json(data);
      }

      case 'deleteUser': {
        const id = typeof payload.id === 'string' ? payload.id : '';
        const target = data.users.find((u) => u.id === id);
        if (!target) {
          return NextResponse.json({ error: 'User not found.' }, { status: 404 });
        }
        data.users = data.users.filter((u) => u.id !== id);
        appendActivity(
          admin.email,
          `Removed trader account #${target.accountNumber}`,
          target.fullName,
          'user',
          data
        );
        await saveAdminData(data);
        return NextResponse.json(data);
      }

      case 'createGateway': {
        const name = typeof payload.name === 'string' ? payload.name.trim() : '';
        const provider =
          typeof payload.provider === 'string' && payload.provider.trim()
            ? payload.provider.trim()
            : 'Custom Provider';
        if (!name) {
          return NextResponse.json({ error: 'Gateway name is required.' }, { status: 400 });
        }
        const category = VALID_GATEWAY_CATEGORIES.includes(
          payload.category as GatewayCategory
        )
          ? (payload.category as GatewayCategory)
          : 'Card';
        const currenciesRaw =
          typeof payload.currencies === 'string'
            ? payload.currencies
                .split(',')
                .map((c) => c.trim().toUpperCase())
                .filter(Boolean)
            : ['USD'];
        const minDeposit = Math.max(1, Number(payload.minDeposit) || 10);
        const maxDeposit = Math.max(minDeposit, Number(payload.maxDeposit) || 10000);
        const feePercent = Math.max(0, Math.min(25, Number(payload.feePercent) || 0));

        data.gateways.unshift({
          id: `gw-${Date.now()}`,
          name,
          provider,
          category,
          currencies: currenciesRaw.length > 0 ? currenciesRaw : ['USD'],
          minDeposit,
          maxDeposit,
          feePercent,
          settlementTime:
            typeof payload.settlementTime === 'string' && payload.settlementTime.trim()
              ? payload.settlementTime.trim()
              : 'Instant',
          mode: payload.mode === 'sandbox' ? 'sandbox' : 'live',
          enabled: true,
          endpointUrl: sanitizeEndpointUrl(payload.endpointUrl),
          maskedKey: maskKeyInput(payload.apiKey, 'gw_live_••••••••0000'),
          monthlyVolume: 0,
        });

        appendActivity(admin.email, 'Added payment gateway', name, 'gateway', data);
        await saveAdminData(data);
        return NextResponse.json(data);
      }

      case 'updateGateway': {
        const id = typeof payload.id === 'string' ? payload.id : '';
        const target = data.gateways.find((g) => g.id === id);
        if (!target) {
          return NextResponse.json({ error: 'Gateway not found.' }, { status: 404 });
        }
        if (typeof payload.name === 'string' && payload.name.trim()) {
          target.name = payload.name.trim();
        }
        if (typeof payload.minDeposit === 'number' && payload.minDeposit >= 1) {
          target.minDeposit = payload.minDeposit;
        }
        if (typeof payload.maxDeposit === 'number' && payload.maxDeposit >= target.minDeposit) {
          target.maxDeposit = payload.maxDeposit;
        }
        if (typeof payload.feePercent === 'number' && payload.feePercent >= 0 && payload.feePercent <= 25) {
          target.feePercent = payload.feePercent;
        }
        if (payload.mode === 'live' || payload.mode === 'sandbox') {
          target.mode = payload.mode;
        }
        if (typeof payload.enabled === 'boolean') {
          target.enabled = payload.enabled;
        }
        if (typeof payload.endpointUrl === 'string') {
          target.endpointUrl = sanitizeEndpointUrl(payload.endpointUrl);
        }
        if (typeof payload.apiKey === 'string' && payload.apiKey.trim()) {
          target.maskedKey = maskKeyInput(payload.apiKey, target.maskedKey);
        }
        appendActivity(admin.email, 'Updated gateway settings', target.name, 'gateway', data);
        await saveAdminData(data);
        return NextResponse.json(data);
      }

      case 'toggleGateway': {
        const id = typeof payload.id === 'string' ? payload.id : '';
        const target = data.gateways.find((g) => g.id === id);
        if (!target) {
          return NextResponse.json({ error: 'Gateway not found.' }, { status: 404 });
        }
        target.enabled = !target.enabled;
        appendActivity(
          admin.email,
          `${target.enabled ? 'Enabled' : 'Disabled'} payment gateway`,
          target.name,
          'gateway',
          data
        );
        await saveAdminData(data);
        return NextResponse.json(data);
      }

      case 'createBroker': {
        const name = typeof payload.name === 'string' ? payload.name.trim() : '';
        const host = typeof payload.host === 'string' ? payload.host.trim() : '';
        if (!name || !host) {
          return NextResponse.json(
            { error: 'Broker server name and host are required.' },
            { status: 400 }
          );
        }
        const brokerName =
          typeof payload.brokerName === 'string' && payload.brokerName.trim()
            ? payload.brokerName.trim()
            : name.split('-')[0] || 'JustMarkets';
        const executionType = VALID_BROKER_EXEC.includes(
          payload.executionType as BrokerExecutionType
        )
          ? (payload.executionType as BrokerExecutionType)
          : 'STP';

        data.brokers.unshift({
          id: `brk-${Date.now()}`,
          brokerName,
          name,
          region:
            typeof payload.region === 'string' && payload.region.trim()
              ? payload.region.trim()
              : 'London LD4',
          host,
          port: Math.max(1, Math.min(65535, Number(payload.port) || 443)),
          executionType,
          maxLeverage:
            typeof payload.maxLeverage === 'string' && payload.maxLeverage.trim()
              ? payload.maxLeverage.trim()
              : '1:500',
          spreadMarkupPoints: Math.max(0, Number(payload.spreadMarkupPoints) || 0),
          commissionPerLot: Math.max(0, Number(payload.commissionPerLot) || 0),
          activeAccounts: 0,
          isDemo: Boolean(payload.isDemo),
          status: 'online',
        });

        appendActivity(admin.email, 'Provisioned broker server', `${brokerName} · ${name}`, 'broker', data);
        await saveAdminData(data);
        return NextResponse.json(data);
      }

      case 'updateBroker': {
        const id = typeof payload.id === 'string' ? payload.id : '';
        const target = data.brokers.find((b) => b.id === id);
        if (!target) {
          return NextResponse.json({ error: 'Broker server not found.' }, { status: 404 });
        }
        if (typeof payload.brokerName === 'string' && payload.brokerName.trim()) {
          target.brokerName = payload.brokerName.trim();
        }
        if (typeof payload.name === 'string' && payload.name.trim()) {
          target.name = payload.name.trim();
        }
        if (typeof payload.region === 'string' && payload.region.trim()) {
          target.region = payload.region.trim();
        }
        if (typeof payload.host === 'string' && payload.host.trim()) {
          target.host = payload.host.trim();
        }
        if (typeof payload.port === 'number' && payload.port >= 1 && payload.port <= 65535) {
          target.port = payload.port;
        }
        if (VALID_BROKER_EXEC.includes(payload.executionType as BrokerExecutionType)) {
          target.executionType = payload.executionType as BrokerExecutionType;
        }
        if (typeof payload.maxLeverage === 'string' && payload.maxLeverage.trim()) {
          target.maxLeverage = payload.maxLeverage.trim();
        }
        if (typeof payload.spreadMarkupPoints === 'number' && payload.spreadMarkupPoints >= 0) {
          target.spreadMarkupPoints = payload.spreadMarkupPoints;
        }
        if (typeof payload.commissionPerLot === 'number' && payload.commissionPerLot >= 0) {
          target.commissionPerLot = payload.commissionPerLot;
        }
        if (typeof payload.isDemo === 'boolean') {
          target.isDemo = payload.isDemo;
        }
        if (VALID_BROKER_STATUS.includes(payload.status as BrokerStatus)) {
          target.status = payload.status as BrokerStatus;
        }
        appendActivity(admin.email, 'Updated broker configuration', target.name, 'broker', data);
        await saveAdminData(data);
        return NextResponse.json(data);
      }

      case 'toggleBroker': {
        const id = typeof payload.id === 'string' ? payload.id : '';
        const target = data.brokers.find((b) => b.id === id);
        if (!target) {
          return NextResponse.json({ error: 'Broker server not found.' }, { status: 404 });
        }
        target.status = target.status === 'online' ? 'maintenance' : 'online';
        appendActivity(
          admin.email,
          `Set broker server to ${target.status}`,
          target.name,
          'broker',
          data
        );
        await saveAdminData(data);
        return NextResponse.json(data);
      }

      case 'assignBrokerAccount': {
        const existingUserId =
          typeof payload.existingUserId === 'string' ? payload.existingUserId.trim() : '';
        const brokerName =
          typeof payload.brokerName === 'string' && payload.brokerName.trim()
            ? payload.brokerName.trim()
            : 'Exness';
        const brokerServer =
          typeof payload.brokerServer === 'string' && payload.brokerServer.trim()
            ? payload.brokerServer.trim()
            : 'Exness-MT5Real12';
        const accountMode: TraderAccountMode =
          payload.accountMode === 'Demo' ? 'Demo' : 'Real';
        const tier: AccountTier = VALID_TIERS.includes(payload.tier as AccountTier)
          ? (payload.tier as AccountTier)
          : accountMode === 'Demo'
          ? 'Demo'
          : 'Standard';
        const leverage =
          typeof payload.leverage === 'string' && payload.leverage.trim()
            ? payload.leverage.trim()
            : '1:500';
        const balanceRaw = Number(payload.balance);
        const safeBalance =
          Number.isFinite(balanceRaw) && balanceRaw >= 0
            ? Number(balanceRaw.toFixed(2))
            : accountMode === 'Demo'
            ? 10000
            : 500;
        const kycVerified =
          typeof payload.kycVerified === 'boolean'
            ? payload.kycVerified
            : accountMode === 'Real';

        if (existingUserId) {
          const user = data.users.find((u) => u.id === existingUserId);
          if (!user) {
            return NextResponse.json({ error: 'Selected trader account not found.' }, { status: 404 });
          }
          user.brokerName = brokerName;
          user.brokerServer = brokerServer;
          user.accountMode = accountMode;
          user.tier = tier;
          user.leverage = leverage;
          user.balance = safeBalance;
          user.equity = safeBalance;
          user.kycVerified = kycVerified;
          if (typeof payload.accountNumber === 'string' && payload.accountNumber.trim()) {
            user.accountNumber = payload.accountNumber.trim();
          }
          if (typeof payload.password === 'string' && payload.password.trim()) {
            user.password = payload.password.trim();
          }
          user.lastActive = 'Just now';

          const serverObj = data.brokers.find((b) => b.name === brokerServer);
          if (serverObj) {
            serverObj.activeAccounts += 1;
          }

          appendActivity(
            admin.email,
            `Assigned ${brokerName} ${accountMode} account (#${user.accountNumber}) with $${safeBalance.toLocaleString()} initial balance`,
            user.fullName,
            'broker',
            data
          );
          await saveAdminData(data);
          return NextResponse.json(data);
        } else {
          const fullName =
            typeof payload.fullName === 'string' ? payload.fullName.trim() : '';
          const email =
            typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
          const country =
            typeof payload.country === 'string' && payload.country.trim()
              ? payload.country.trim()
              : 'Global';

          if (!fullName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return NextResponse.json(
              { error: 'Valid trader full name and email are required to create and assign an account.' },
              { status: 400 }
            );
          }

          const customAcc =
            typeof payload.accountNumber === 'string' && payload.accountNumber.trim()
              ? payload.accountNumber.trim()
              : '';
          const nextAcc = customAcc || String(Math.floor(10000000 + Math.random() * 89999999));
          const now = new Date();
          const pad = (n: number) => String(n).padStart(2, '0');
          const createdAt = `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(
            now.getUTCDate()
          )} ${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}`;

          data.users.unshift({
            id: `usr-${Date.now()}`,
            accountNumber: nextAcc,
            fullName,
            email,
            country,
            brokerName,
            accountMode,
            tier,
            brokerServer,
            balance: safeBalance,
            equity: safeBalance,
            leverage,
            kycVerified,
            status: kycVerified ? 'active' : 'pending_kyc',
            createdAt,
            lastActive: 'Just now',
            password:
              typeof payload.password === 'string' && payload.password.trim()
                ? payload.password.trim()
                : 'Trader@2026',
          });

          const serverObj = data.brokers.find((b) => b.name === brokerServer);
          if (serverObj) {
            serverObj.activeAccounts += 1;
          }

          appendActivity(
            admin.email,
            `Created & assigned ${brokerName} ${accountMode} account #${nextAcc} with $${safeBalance.toLocaleString()} initial balance`,
            fullName,
            'broker',
            data
          );
          await saveAdminData(data);
          return NextResponse.json(data);
        }
      }

      case 'deleteBroker': {
        const id = typeof payload.id === 'string' ? payload.id : '';
        const target = data.brokers.find((b) => b.id === id);
        if (!target) {
          return NextResponse.json({ error: 'Broker server not found.' }, { status: 404 });
        }
        data.brokers = data.brokers.filter((b) => b.id !== id);
        appendActivity(
          admin.email,
          `Decommissioned broker server ${target.name}`,
          target.brokerName,
          'broker',
          data
        );
        await saveAdminData(data);
        return NextResponse.json(data);
      }

      case 'updateSettings': {
        const next: Partial<AdminSettings> = {};
        if (typeof payload.platformName === 'string' && payload.platformName.trim()) {
          next.platformName = payload.platformName.trim();
        }
        if (typeof payload.supportEmail === 'string' && payload.supportEmail.trim()) {
          next.supportEmail = payload.supportEmail.trim();
        }
        if (typeof payload.defaultDemoBalance === 'number' && payload.defaultDemoBalance >= 10) {
          next.defaultDemoBalance = payload.defaultDemoBalance;
        }
        if (typeof payload.defaultLeverage === 'string' && payload.defaultLeverage.trim()) {
          next.defaultLeverage = payload.defaultLeverage.trim();
        }
        if (typeof payload.marginCallLevel === 'number' && payload.marginCallLevel >= 10) {
          next.marginCallLevel = payload.marginCallLevel;
        }
        if (typeof payload.stopOutLevel === 'number' && payload.stopOutLevel >= 5) {
          next.stopOutLevel = payload.stopOutLevel;
        }
        if (typeof payload.requireKycForWithdrawal === 'boolean') {
          next.requireKycForWithdrawal = payload.requireKycForWithdrawal;
        }
        if (typeof payload.allowNewRegistrations === 'boolean') {
          next.allowNewRegistrations = payload.allowNewRegistrations;
        }
        if (typeof payload.maintenanceMode === 'boolean') {
          next.maintenanceMode = payload.maintenanceMode;
        }
        if (typeof payload.twoFactorEnforced === 'boolean') {
          next.twoFactorEnforced = payload.twoFactorEnforced;
        }
        data.settings = { ...data.settings, ...next };
        appendActivity(admin.email, 'Saved platform configuration', 'Admin Settings', 'settings', data);
        await saveAdminData(data);
        return NextResponse.json(data);
      }

      default:
        return NextResponse.json({ error: 'Unsupported admin action.' }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
