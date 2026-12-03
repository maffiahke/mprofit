import { NextRequest, NextResponse } from 'next/server';
import { getAuthStatus, verifyAdminToken } from '@/lib/admin-auth';

export async function GET(req: NextRequest) {
  const status = await getAuthStatus();
  const admin = await verifyAdminToken(req.headers.get('authorization'));
  return NextResponse.json({
    initialized: status.initialized,
    envConfigured: status.envConfigured,
    authenticated: Boolean(admin),
    admin,
  });
}
