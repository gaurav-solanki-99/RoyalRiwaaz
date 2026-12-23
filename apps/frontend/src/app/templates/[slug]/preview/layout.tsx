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
  const title = tpl
    ? `${tpl.titleEn} — Live Preview | RoyalRiwaaz`
    : 'Live Wedding Invitation Preview | RoyalRiwaaz';
  const description =
    tpl?.descriptionEn ??
    'Tap to open and preview this interactive Indian wedding website invitation live on RoyalRiwaaz.';

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      siteName: 'RoyalRiwaaz',
      title,
      description,
      url: `/templates/${slug}/preview`,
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

export default function TemplatePreviewLayout({ children }: { children: ReactNode }) {
  return children;
}
