import type { Metadata } from 'next';
import { Suspense, type ReactNode } from 'react';
import {
  Cinzel_Decorative,
  Great_Vibes,
  Lato,
  Montserrat,
  Playfair_Display,
} from 'next/font/google';
import '@/styles/globals.css';
import { ConditionalSiteChrome } from '@/components/layout/ConditionalSiteChrome';

const cinzelDecorative = Cinzel_Decorative({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  variable: '--font-royal-display',
  display: 'swap',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const lato = Lato({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-lato',
  display: 'swap',
});

const greatVibes = Great_Vibes({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-script',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'RoyalRiwaaz — Wedding Websites',
  description:
    'Bespoke bilingual wedding websites with animated envelopes, ceremony schedules, venue maps, and interactive RSVP. Preview live and order via WhatsApp.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cinzelDecorative.variable} ${playfairDisplay.variable} ${montserrat.variable} ${lato.variable} ${greatVibes.variable}`}
    >
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Suspense fallback={<main className="flex-1">{children}</main>}>
          <ConditionalSiteChrome>{children}</ConditionalSiteChrome>
        </Suspense>
      </body>
    </html>
  );
}
