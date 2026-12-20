'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  LanguageCode,
  type PaginationMeta,
  type TemplateCategoryItem,
  TemplateFormat,
  type TemplateSummary,
} from '@wedding/shared-types';
import { Button, Card } from '@wedding/ui';
import { TemplateCard } from '@/features/templates/TemplateCard';
import { fetchPublicCategories, fetchPublicTemplates } from '@/services/templates.service';

function TemplatesCatalogContent() {
  const searchParams = useSearchParams();
  const initialFormat = (searchParams.get('format') ?? '') as TemplateFormat | '';
  const initialCategory = searchParams.get('category') ?? '';

  const [templates, setTemplates] = useState<TemplateSummary[]>([]);
  const [categories, setCategories] = useState<TemplateCategoryItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 9, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [categorySlug, setCategorySlug] = useState(initialCategory);
  const [format, setFormat] = useState<string>(initialFormat);
  const [animatedFilter, setAnimatedFilter] = useState<string>('');
  const [language, setLanguage] = useState<string>('');
  const [maxPriceRupees, setMaxPriceRupees] = useState<string>('');
  const [page, setPage] = useState(1);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const maxPricePaise = maxPriceRupees.trim()
        ? Math.round(Number(maxPriceRupees) * 100)
        : undefined;

      const [tplRes, catRes] = await Promise.all([
        fetchPublicTemplates({
          page,
          limit: 9,
          search: search.trim() || undefined,
          categorySlug: categorySlug || undefined,
          format: (format || undefined) as TemplateFormat | undefined,
          isAnimated:
            animatedFilter === 'true' ? true : animatedFilter === 'false' ? false : undefined,
          language: (language || undefined) as LanguageCode | undefined,
          maxPrice: maxPricePaise,
        }),
        fetchPublicCategories(),
      ]);

      setTemplates(tplRes.data);
      if (tplRes.meta) setMeta(tplRes.meta);
      setCategories(catRes.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load templates.');
    } finally {
      setLoading(false);
    }
  }, [page, search, categorySlug, format, animatedFilter, language, maxPriceRupees]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const resetFilters = () => {
    setSearch('');
    setCategorySlug('');
    setFormat('');
    setAnimatedFilter('');
    setLanguage('');
    setMaxPriceRupees('');
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(meta.total / meta.limit));

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-display text-4xl font-semibold text-brand-ink">
          Wedding Invitation Templates
        </h1>
        <p className="mt-2 text-sm text-brand-ink/75">
          Filter across Web Page, Video, and PDF designs in English and Hindi.
        </p>
      </div>

      <Card className="border-brand-gold/25 bg-white p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search templates…"
            className="rounded-md border border-stone-300 px-3 py-2 text-sm focus:border-brand-maroon focus:outline-none"
          />

          <select
            value={categorySlug}
            onChange={(e) => {
              setPage(1);
              setCategorySlug(e.target.value);
            }}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus:border-brand-maroon focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.nameEn} ({c.templateCount ?? 0})
              </option>
            ))}
          </select>

          <select
            value={format}
            onChange={(e) => {
              setPage(1);
              setFormat(e.target.value);
            }}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus:border-brand-maroon focus:outline-none"
          >
            <option value="">All Formats</option>
            <option value={TemplateFormat.WEB}>Web Page</option>
            <option value={TemplateFormat.VIDEO}>Video</option>
            <option value={TemplateFormat.PDF}>PDF</option>
          </select>

          <select
            value={animatedFilter}
            onChange={(e) => {
              setPage(1);
              setAnimatedFilter(e.target.value);
            }}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus:border-brand-maroon focus:outline-none"
          >
            <option value="">Animated &amp; Static</option>
            <option value="true">Animated Only</option>
            <option value="false">Non-Animated Only</option>
          </select>

          <select
            value={language}
            onChange={(e) => {
              setPage(1);
              setLanguage(e.target.value);
            }}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus:border-brand-maroon focus:outline-none"
          >
            <option value="">All Languages</option>
            <option value={LanguageCode.EN}>English</option>
            <option value={LanguageCode.HI}>Hindi</option>
            <option value={LanguageCode.BOTH}>English &amp; Hindi</option>
          </select>

          <select
            value={maxPriceRupees}
            onChange={(e) => {
              setPage(1);
              setMaxPriceRupees(e.target.value);
            }}
            className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm focus:border-brand-maroon focus:outline-none"
          >
            <option value="">Any Price</option>
            <option value="1200">Under ₹1,200</option>
            <option value="2000">Under ₹2,000</option>
            <option value="3000">Under ₹3,000</option>
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-72 animate-pulse rounded-xl border border-brand-gold/20 bg-brand-sand/50"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-800">
          <p>{error}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={loadCatalog}>
            Retry
          </Button>
        </div>
      ) : templates.length === 0 ? (
        <div className="rounded-xl border border-brand-gold/25 bg-brand-sand/40 p-10 text-center">
          <p className="text-sm text-brand-ink/75">
            No published templates match your selected filters.
          </p>
          <Button variant="outline" size="sm" className="mt-4" onClick={resetFilters}>
            Clear Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {templates.map((tpl) => (
              <TemplateCard key={tpl.id} template={tpl} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 text-sm text-brand-ink/75">
              <span>
                Showing page {meta.page} of {totalPages} ({meta.total} templates)
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function TemplatesPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm">Loading templates…</div>}>
      <TemplatesCatalogContent />
    </Suspense>
  );
}
