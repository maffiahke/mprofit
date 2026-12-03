import { NextRequest, NextResponse } from 'next/server';
import { claimFirstAdmin, signAdminToken } from '@/lib/admin-auth';
import { appendActivity, loadAdminData, saveAdminData } from '@/lib/admin-store';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: unknown; password?: unknown };
    const email = typeof body.email === 'string' ? body.email : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const result = await claimFirstAdmin(email, password);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const { token, expiresAt } = await signAdminToken(result.admin);
    const data = await loadAdminData();
    appendActivity(
      result.admin.email,
      'Initialized admin console credentials',
      'Super Admin',
      'security',
      data
    );
    await saveAdminData(data);

    return NextResponse.json({
      token,
      expiresAt,
      admin: result.admin,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
