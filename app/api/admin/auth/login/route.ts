import { NextRequest, NextResponse } from 'next/server';
import { signAdminToken, verifyAdminCredentials } from '@/lib/admin-auth';
import { appendActivity, loadAdminData, saveAdminData } from '@/lib/admin-store';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: unknown; password?: unknown };
    const email = typeof body.email === 'string' ? body.email : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const result = await verifyAdminCredentials(email, password);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    const { token, expiresAt } = await signAdminToken(result.admin);
    const data = await loadAdminData();
    appendActivity(result.admin.email, 'Signed in to Admin Console', 'Session', 'security', data);
    await saveAdminData(data);

    return NextResponse.json({
      token,
      expiresAt,
      admin: result.admin,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid login payload.' }, { status: 400 });
  }
}
