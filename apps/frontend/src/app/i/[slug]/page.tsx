import type { Metadata } from 'next';
import { decodeShareToken, getRenderableInvitationBySlug } from '@/lib/invitation-store';
import { getOgImageForTemplate } from '@/lib/og-metadata';
import { PublicWebInvitationClient } from './PublicWebInvitationClient';

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ d?: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { d } = await searchParams;

  const decoded = d ? decodeShareToken(slug, d) : null;
  const seeded = !decoded ? getRenderableInvitationBySlug(slug, false) : null;
  const record = decoded ?? seeded;

  const ogImage = getOgImageForTemplate(record?.templateSlug);
  const title = record
    ? `${record.payload.groomName} & ${record.payload.brideName} — Wedding Invitation`
    : 'You’re Invited — RoyalRiwaaz Wedding Invitation';
  const description = record
    ? `Join us on ${record.payload.weddingDateSummary} • ${record.payload.cityVenueSummary}. Tap to open the invitation.`
    : 'Tap to open your interactive digital wedding invitation on RoyalRiwaaz.';

  return {
    title,
    description,
    openGraph: {
      type: 'website',
      siteName: 'RoyalRiwaaz',
      title,
      description,
      url: `/i/${slug}`,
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

export default function PublicWebInvitationPage() {
  return <PublicWebInvitationClient />;
}
