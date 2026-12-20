'use client';

import { useCallback, useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import type { TemplateSummary } from '@wedding/shared-types';
import { Button } from '@wedding/ui';
import { TemplateCard } from '@/features/templates/TemplateCard';
import { fetchPublicTemplates } from '@/services/templates.service';

export function FeaturedTemplatesSection() {
  const [templates, setTemplates] = useState<TemplateSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTemplates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchPublicTemplates({
        page: 1,
        limit: 50,
      });
      setTemplates(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load wedding website templates.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTemplates();
  }, [loadTemplates]);

  return (
    <section
      id="templates"
      className="border-t border-brand-gold/20 bg-brand-ivory px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl space-y-10">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-brand-maroon">
            <Globe className="h-4 w-4 text-brand-gold" />
            <span>Wedding Websites</span>
          </div>
          <h2 className="mt-2 font-display text-3xl font-semibold text-brand-ink sm:text-4xl">
            Wedding Website Templates
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-brand-ink/70">
            Click Live Preview to experience the full animated invitation, or tap Order on WhatsApp
            to customize it with our team.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center">
            <div className="h-[460px] w-full max-w-[265px] animate-pulse rounded-[2.4rem] bg-brand-sand/60" />
          </div>
        ) : error ? (
          <div className="mx-auto max-w-lg rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-800">
            <p>{error}</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => void loadTemplates()}>
              Try Again
            </Button>
          </div>
        ) : templates.length === 0 ? (
          <div className="rounded-xl border border-brand-gold/25 bg-brand-sand/40 p-8 text-center text-sm text-brand-ink/75">
            Published wedding website templates will appear here.
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-10">
            {templates.map((tpl) => (
              <TemplateCard key={tpl.id} template={tpl} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
