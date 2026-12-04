import { NextResponse } from 'next/server';
import { loadAdminData } from '@/lib/admin-store';

/**
 * Lightweight per-trader state sync for an already-connected session.
 * Returns the account's live admin-controlled win-rate so an open terminal
 * picks up admin changes within seconds (no re-login needed).
 * Deliberately returns nothing else — no credentials, no balances.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const accountNumber = String(body?.accountNumber ?? '').trim();
    if (!accountNumber) {
      return NextResponse.json({ found: false }, { status: 400 });
    }
    const data = await loadAdminData();
    const user = data.users.find((u) => u.accountNumber === accountNumber);
    if (!user) {
      return NextResponse.json({ found: false });
    }
    return NextResponse.json({
      found: true,
      winRate: typeof user.winRate === 'number' ? user.winRate : null,
    });
  } catch {
    return NextResponse.json({ found: false }, { status: 500 });
  }
}
