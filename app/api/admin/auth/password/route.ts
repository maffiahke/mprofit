import { NextRequest, NextResponse } from 'next/server';
import { updateAdminPassword, verifyAdminToken } from '@/lib/admin-auth';
import { appendActivity, loadAdminData, saveAdminData } from '@/lib/admin-store';

export async function POST(req: NextRequest) {
  const admin = await verifyAdminToken(req.headers.get('authorization'));
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      currentPassword?: unknown;
      newPassword?: unknown;
    };
    const currentPassword =
      typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    const res = await updateAdminPassword(currentPassword, newPassword);
    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: 400 });
    }

    const data = await loadAdminData();
    appendActivity(admin.email, 'Updated admin console password', 'Security', 'security', data);
    await saveAdminData(data);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
}
