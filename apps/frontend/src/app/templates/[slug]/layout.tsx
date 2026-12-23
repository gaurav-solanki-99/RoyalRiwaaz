import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getOgImageForTemplate } from '@/lib/og-metadata';
import { getPublicTemplateBySlug } from '@/lib/template-catalog';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tpl = getPublicTemplateBySlug(slug);
  const ogImage = getOgImageForTemplate(tpl?.slug ?? slug);
  const title = tpl ? `${tpl.titleEn} | RoyalRiwaaz` : 'Wedding Invitation Template | RoyalRiwaaz';
  const description =
    tpl?.descriptionEn ??
    'Preview bespoke Indian wedding invitation websites live on RoyalRiwaaz and order directly on WhatsApp.';

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      siteName: 'RoyalRiwaaz',
      title,
      description,
      url: `/templates/${slug}`,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage.url],
    },
  };
}

export default function TemplateDetailLayout({ children }: { children: ReactNode }) {
  return children;
}
