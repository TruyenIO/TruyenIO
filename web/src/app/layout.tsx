import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import { QueryProvider } from '@/lib/query-provider';
import { ToastProvider } from '@/components/ui/toast';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { PushManager } from '@/components/layout/push-manager';
import './globals.css';

const inter = Inter({ subsets: ['vietnamese', 'latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: { default: 'Truyện IO', template: '%s · Truyện IO' },
  description: 'Nền tảng truyện chữ trực tuyến',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${inter.variable} h-full antialiased`} data-theme="light">
      <body className="min-h-full flex flex-col bg-bg text-text font-sans">
        <QueryProvider>
          <ToastProvider>
            <Header />
            <PushManager />
            <main className="flex-1">{children}</main>
            <Footer />
            <Script
              id="register-sw"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  if ('serviceWorker' in navigator) {
                    window.addEventListener('load', function() {
                      navigator.serviceWorker.register('/sw.js');
                    });
                  }
                `,
              }}
            />
          </ToastProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
