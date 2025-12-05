import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { RegisterServiceWorker } from './register-sw';
import { WebVitals } from './web-vitals';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
  preload: true,  
  fallback: ['system-ui', 'arial'],
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  title: 'Next.js Payment Checkout',
  description: 'A modern, secure payment checkout experience built with Next.js',
  keywords: ['payment', 'checkout', 'e-commerce', 'secure payment'],
  authors: [{ name: 'Next.js Team' }],
  robots: 'index, follow',
  manifest: '/manifest.json',
  openGraph: {
    title: 'Next.js Payment Checkout',
    description: 'A modern, secure payment checkout experience',
    type: 'website',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Payment Checkout',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0284c7',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" crossOrigin="anonymous" />
        
        <link rel="preload" href="/manifest.json" as="fetch" crossOrigin="anonymous" />
        
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Payment Checkout" />
      </head>
      <body className={`${inter.className} antialiased`}>
        <RegisterServiceWorker />
        <WebVitals />
        <main className="min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}

