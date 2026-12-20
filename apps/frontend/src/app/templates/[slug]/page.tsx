'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import type { TemplateDetail } from '@wedding/shared-types';
import { formatInrFromPaise } from '@wedding/shared-utils';
import { Badge, Button, Card } from '@wedding/ui';
import { TemplateVisualPreview } from '@/features/templates/TemplateVisualPreview';
import { buildTemplateOrderWhatsAppUrl, VENDOR_WHATSAPP_DISPLAY } from '@/lib/whatsapp';
import { fetchPublicTemplateBySlug } from '@/services/templates.service';

export default function TemplateDetailPage() {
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
      setError(err instanceof Error ? err.message : 'Unable to load template details.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void loadTemplate();
  }, [loadTemplate]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-80 animate-pulse rounded-xl bg-brand-sand/50" />
      </div>
    );
  }

  if (error || !template) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-base text-rose-700">{error ?? 'Template not found.'}</p>
        <Link href="/templates" className="mt-4 inline-block">
          <Button variant="outline">Back to Templates</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="text-sm text-brand-ink/70">
        <Link href="/templates" className="hover:text-brand-maroon hover:underline">
          Templates
        </Link>{' '}
        /{' '}
        <Link
          href={`/templates?category=${template.category.slug}`}
          className="hover:text-brand-maroon hover:underline"
        >
          {template.category.nameEn}
        </Link>{' '}
        / <span className="text-brand-ink">{template.titleEn}</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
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
          />
        </div>

        <Card className="flex flex-col justify-between border-brand-gold/30 bg-white lg:col-span-2">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge tone="neutral">{template.category.nameEn}</Badge>
              <Badge tone="info">{template.format}</Badge>
              <Badge tone="gold">{template.supportedLanguage}</Badge>
              <Badge tone={template.isAnimated ? 'success' : 'neutral'}>
                {template.isAnimated ? 'Animated' : 'Non-Animated'}
              </Badge>
            </div>

            <h1 className="font-display text-3xl font-semibold text-brand-ink">
              {template.titleEn}
            </h1>
            <p className="text-sm leading-relaxed text-brand-ink/75">{template.descriptionEn}</p>
            <p className="text-sm leading-relaxed text-brand-ink/70">{template.descriptionHi}</p>

            <div className="border-t border-brand-gold/20 pt-4">
              <p className="text-xs uppercase tracking-wider text-brand-ink/60">
                Template Price (Includes 2 Revisions &amp; Lifetime Access)
              </p>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="text-3xl font-bold text-brand-maroon">
                  {formatInrFromPaise(template.priceInr)}
                </span>
                {template.mrpInr && template.mrpInr > template.priceInr && (
                  <span className="text-sm text-brand-ink/50 line-through">
                    {formatInrFromPaise(template.mrpInr)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <Link href={`/templates/${template.slug}/preview`} className="block">
              <Button variant="outline" size="lg" className="w-full">
                Open Full-Page Live Preview →
              </Button>
            </Link>
            <a
              href={buildTemplateOrderWhatsAppUrl({
                titleEn: template.titleEn,
                slug: template.slug,
                format: template.format,
                supportedLanguage: template.supportedLanguage,
                priceInr: template.priceInr,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Button
                variant="primary"
                size="lg"
                className="w-full bg-emerald-700 hover:bg-emerald-800"
              >
                Order on WhatsApp ({VENDOR_WHATSAPP_DISPLAY})
              </Button>
            </a>
            <p className="text-center text-xs text-brand-ink/65">
              Preview freely without login or online payment. Tap Order on WhatsApp to message{' '}
              <strong>{VENDOR_WHATSAPP_DISPLAY}</strong> — our team will collect all your wedding
              details directly on WhatsApp.
            </p>
          </div>
        </Card>
      </div>

      <Card className="border-brand-gold/25 bg-white">
        <h2 className="font-display text-2xl font-semibold text-brand-ink">
          Included Wedding Information Sections ({template.pages.length} Pages)
        </h2>
        <p className="mt-1 text-sm text-brand-ink/70">
          Dynamic details captured when you customize this template:
        </p>

        {template.pages.length === 0 ? (
          <p className="mt-4 text-sm text-brand-ink/65">
            Standard couple and event details will be collected during order submission.
          </p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {template.pages.map((page) => (
              <div
                key={page.id}
                className="rounded-lg border border-brand-gold/25 bg-brand-ivory p-4"
              >
                <h3 className="font-semibold text-brand-maroon">{page.titleEn}</h3>
                <p className="text-xs text-brand-ink/65">{page.titleHi}</p>
                <ul className="mt-3 space-y-2 text-xs text-brand-ink/80">
                  {page.sections.map((sec) => (
                    <li key={sec.id}>
                      <span className="font-medium">{sec.titleEn}</span> (
                      {sec.fieldsSchema.length} fields
                      {sec.isRepeatable ? ', repeatable' : ''})
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
