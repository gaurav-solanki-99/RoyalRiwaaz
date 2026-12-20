'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { TemplateFormat, type TemplateDetail } from '@wedding/shared-types';
import { Button } from '@wedding/ui';
import { TemplateVisualPreview } from '@/features/templates/TemplateVisualPreview';
import { buildTemplateOrderWhatsAppUrl } from '@/lib/whatsapp';
import { fetchPublicTemplateBySlug } from '@/services/templates.service';

export default function TemplateLivePreviewPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [template, setTemplate] = useState<TemplateDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTemplate = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchPublicTemplateBySlug(slug);
      setTemplate(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load live preview.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void loadTemplate();
  }, [loadTemplate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F3EC] px-4 text-sm text-[#26221E]/70">
        Loading invitation preview…
      </div>
    );
  }

  if (error || !template) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <p className="text-sm text-rose-700">{error ?? 'Template preview unavailable.'}</p>
        <Link href="/templates">
          <Button variant="outline">Back to Templates</Button>
        </Link>
      </div>
    );
  }

  const previewNode = (
    <TemplateVisualPreview
      format={template.format}
      titleEn={template.titleEn}
      titleHi={template.titleHi}
      templateSlug={template.slug}
      supportedLanguage={template.supportedLanguage}
      isAnimated={template.isAnimated}
      webThemeKey={template.webThemeKey}
      animationConfig={template.animationConfig}
      layoutConfig={template.layoutConfig}
      themeConfig={template.themeConfig}
      compact={false}
      standalone={true}
    />
  );

  const whatsappOrderUrl = buildTemplateOrderWhatsAppUrl({
    titleEn: template.titleEn,
    slug: template.slug,
    format: template.format,
    supportedLanguage: template.supportedLanguage,
    priceInr: template.priceInr,
  });

  const floatingWhatsAppCta = (
    <a
      href={whatsappOrderUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-lg transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
    >
      Order on WhatsApp
    </a>
  );

  if (template.format === TemplateFormat.WEB) {
    return (
      <>
        {previewNode}
        {floatingWhatsAppCta}
      </>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-ivory px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-3xl">{previewNode}</div>
      {floatingWhatsAppCta}
    </div>
  );
}
