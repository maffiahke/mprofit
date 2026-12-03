'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export default function AdminPage() {
  const router = useRouter();
  const { token, checkingStatus } = useAdminAuth();

  useEffect(() => {
    if (!checkingStatus && !token) {
      router.replace('/admin/login');
    }
  }, [checkingStatus, token, router]);

  if (!token) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="text-sm text-slate-500">Verifying administrator session...</div>
      </div>
    );
  }

  return <AdminDashboard />;
}
