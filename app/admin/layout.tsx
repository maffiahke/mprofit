import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { AdminAuthProvider } from '@/components/admin/AdminAuthContext';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-admin-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Admin Console | JustMarkets Brokerage Operations',
  description:
    'Brokerage administration portal for user accounts, payment gateways, liquidity servers, and platform controls.',
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${plusJakartaSans.variable} min-h-screen bg-[#F8FAFC] text-[#0F172A] antialiased`}
      style={{ fontFamily: 'var(--font-admin-sans), ui-sans-serif, system-ui, sans-serif' }}
    >
      <AdminAuthProvider>{children}</AdminAuthProvider>
    </div>
  );
}
