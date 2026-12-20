'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { SiteFooter } from '@/components/layout/SiteFooter';

export function ConditionalSiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '';
  const hideChrome =
    (pathname.startsWith('/templates/') && pathname.endsWith('/preview')) ||
    pathname.startsWith('/i/') ||
    pathname.startsWith('/admin');

  if (hideChrome) {
    return <main className="flex-1">{children}</main>;
  }

  return (
    <>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
