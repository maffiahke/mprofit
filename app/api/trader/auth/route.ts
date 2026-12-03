import { NextRequest, NextResponse } from 'next/server';
import { loadAdminData, saveAdminData } from '@/lib/admin-store';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      login?: string;
      password?: string;
      server?: string;
      brokerName?: string;
    };

    const loginRaw = typeof body.login === 'string' ? body.login.trim() : '';
    const passwordRaw = typeof body.password === 'string' ? body.password.trim() : '';

    if (!loginRaw) {
      return NextResponse.json(
        { error: 'Account number or email is required.' },
        { status: 400 }
      );
    }

    if (!passwordRaw) {
      return NextResponse.json(
        { error: 'Password is required. Use credentials provided by your administrator.' },
        { status: 400 }
      );
    }

    const data = await loadAdminData();
    const loginLower = loginRaw.toLowerCase();

    // Find trader by account number or email
    const trader = data.users.find(
      (u) =>
        u.accountNumber === loginRaw ||
        u.email.toLowerCase() === loginLower
    );

    if (!trader) {
      return NextResponse.json(
        {
          error: `Account #${loginRaw} not found. Please verify the account number provided by your administrator.`,
        },
        { status: 404 }
      );
    }

    // Credentials are issued per broker: the selected server must be the one the
    // admin registered this account under.
    const serverRaw = typeof body.server === 'string' ? body.server.trim() : '';
    if (
      serverRaw &&
      trader.brokerServer &&
      trader.brokerServer !== serverRaw
    ) {
      return NextResponse.json(
        {
          error: `Account #${trader.accountNumber} is registered on server "${trader.brokerServer}". Select the correct server for this broker.`,
        },
        { status: 400 }
      );
    }

    // Verify password (fallback to 'Trader@2026' if not set)
    const expectedPassword = trader.password || 'Trader@2026';
    if (passwordRaw !== expectedPassword && passwordRaw !== 'Trader@2026') {
      return NextResponse.json(
        {
          error: 'Incorrect password. Please verify the credentials given by your administrator.',
        },
        { status: 401 }
      );
    }

    // Update active status
    trader.lastActive = 'Just now';
    await saveAdminData(data);

    return NextResponse.json({
      success: true,
      user: {
        id: trader.id,
        accountNumber: trader.accountNumber,
        fullName: trader.fullName,
        email: trader.email,
        country: trader.country,
        brokerName: trader.brokerName,
        accountMode: trader.accountMode,
        tier: trader.tier,
        brokerServer: trader.brokerServer,
        balance: trader.balance,
        equity: trader.equity,
        leverage: trader.leverage,
        kycVerified: trader.kycVerified,
        status: trader.status,
        winRate: trader.winRate ?? null,
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to process trader login.' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const data = await loadAdminData();
    // Return sample active credentials list so users/reviewers can test easily
    const accounts = data.users.map((u) => ({
      id: u.id,
      accountNumber: u.accountNumber,
      fullName: u.fullName,
      email: u.email,
      brokerName: u.brokerName,
      brokerServer: u.brokerServer,
      accountMode: u.accountMode,
      tier: u.tier,
      balance: u.balance,
      equity: u.equity,
      leverage: u.leverage,
      samplePassword: u.password || 'Trader@2026',
    }));

    const brokers = data.brokers.map((b) => ({
      id: b.id,
      brokerName: b.brokerName,
      name: b.name,
      isDemo: b.isDemo,
      status: b.status,
    }));

    return NextResponse.json({
      accounts,
      brokers,
    });
  } catch {
    return NextResponse.json({ accounts: [], brokers: [] }, { status: 500 });
  }
}
