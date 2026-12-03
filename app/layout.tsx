import type { Metadata, Viewport } from 'next';
import { Roboto, Roboto_Condensed, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-roboto',
  display: 'swap',
});

const robotoCondensed = Roboto_Condensed({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-roboto-condensed',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  applicationName: 'MetaTrader 5',
  title: 'MetaTrader 5 Web Terminal',
  description:
    'Mobile-first and desktop forex trading terminal with live market quotes, interactive candlestick charts, one-click order execution, trade management, account history, and trading channels.',
  openGraph: {
    title: 'MetaTrader 5 Web Terminal',
    description:
      'Mobile-first and desktop forex trading terminal with live market quotes, interactive candlestick charts, one-click order execution, trade management, and account history.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MetaTrader 5 Web Terminal',
    description:
      'Mobile-first and desktop forex trading terminal with live market quotes, interactive candlestick charts, one-click order execution, trade management, and account history.',
  },
  appleWebApp: {
    capable: true,
    title: 'MT5',
    statusBarStyle: 'default',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${roboto.variable} ${robotoCondensed.variable} ${ibmPlexMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-white text-[#111827] font-condensed antialiased selection:bg-blue-100 selection:text-blue-900"
      >
        {children}
      </body>
    </html>
  );
}
