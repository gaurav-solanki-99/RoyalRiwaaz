'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { Button, Card } from '@wedding/ui';
import { WebInvitationRenderer } from '@/features/invitations/WebInvitationRenderer';
import { isFrontendAdminAuthenticated } from '@/lib/frontend-admin-auth';
import {
  decodeShareToken,
  getRenderableInvitationBySlug,
  toPublicWebInvitationDto,
  type StoredWeddingInvitation,
} from '@/lib/invitation-store';

function PublicWebInvitationContent() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const slug = params.slug;
  const shareToken = searchParams.get('d');
  const previewParam = searchParams.get('preview') === '1';

  const [ready, setReady] = useState(false);
  const [record, setRecord] = useState<StoredWeddingInvitation | null>(null);

  useEffect(() => {
    const canPreviewDraft = previewParam && isFrontendAdminAuthenticated();
    const localRecord = getRenderableInvitationBySlug(slug, canPreviewDraft);
    if (localRecord) {
      setRecord(localRecord);
      setReady(true);
      return;
    }

    if (shareToken) {
      const decoded = decodeShareToken(slug, shareToken);
      setRecord(decoded);
      setReady(true);
      return;
    }

    setRecord(null);
    setReady(true);
  }, [slug, shareToken, previewParam]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F3EC] px-4 text-sm text-[#8A6D4B]">
        Opening wedding invitation…
      </div>
    );
  }

  if (!record) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Card className="space-y-4 border-brand-gold/30 bg-white p-8">
          <h1 className="font-display text-3xl font-semibold text-brand-maroon">
            Wedding Invitation Unavailable
          </h1>
          <p className="text-sm text-brand-ink/75">
            This invitation link is either invalid or has not been published in this browser yet.
            Please ask the host for their shareable link.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/">
              <Button variant="primary" size="sm">
                Go to Homepage
              </Button>
            </Link>
            <Link href="/templates">
              <Button variant="outline" size="sm">
                Browse Templates
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <WebInvitationRenderer
      invitation={toPublicWebInvitationDto(record)}
      isPreviewMode={record.status === 'DRAFT' || previewParam}
    />
  );
}

export default function PublicWebInvitationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F3EC] px-4 text-sm text-[#8A6D4B]">
          Opening wedding invitation…
        </div>
      }
    >
      <PublicWebInvitationContent />
    </Suspense>
  );
}
