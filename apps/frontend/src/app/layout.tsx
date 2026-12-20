import type { Metadata } from 'next';
import { Suspense, type ReactNode } from 'react';
import '@/styles/globals.css';
import { ConditionalSiteChrome } from '@/components/layout/ConditionalSiteChrome';

export const metadata: Metadata = {
  title: 'RoyalRiwaaz — Wedding Websites',
  description:
    'Bespoke bilingual wedding websites with animated envelopes, ceremony schedules, venue maps, and interactive RSVP. Preview live and order via WhatsApp.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Suspense fallback={<main className="flex-1">{children}</main>}>
          <ConditionalSiteChrome>{children}</ConditionalSiteChrome>
        </Suspense>
      </body>
    </html>
  );
}
