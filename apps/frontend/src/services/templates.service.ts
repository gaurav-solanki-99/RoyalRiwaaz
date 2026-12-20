import type {
  ApiResponse,
  LanguageCode,
  TemplateCategoryItem,
  TemplateDetail,
  TemplateFormat,
  TemplateSummary,
} from '@wedding/shared-types';
import {
  AVAILABLE_TEMPLATES,
  getPublicTemplateBySlug,
  SAND_CATEGORY,
} from '@/lib/template-catalog';

export interface PublicTemplateQuery {
  page?: number;
  limit?: number;
  search?: string;
  categorySlug?: string;
  format?: TemplateFormat;
  isAnimated?: boolean;
  language?: LanguageCode;
  minPrice?: number;
  maxPrice?: number;
}

export async function fetchPublicCategories(): Promise<ApiResponse<TemplateCategoryItem[]>> {
  return {
    success: true,
    message: 'Categories loaded',
    data: [SAND_CATEGORY],
    timestamp: new Date().toISOString(),
  };
}

export async function fetchPublicTemplates(
  query: PublicTemplateQuery = {},
): Promise<ApiResponse<TemplateSummary[]>> {
  const filtered = filterTemplates(AVAILABLE_TEMPLATES, query);
  return {
    success: true,
    message: 'Templates loaded',
    data: filtered,
    meta: { page: 1, limit: 50, total: filtered.length },
    timestamp: new Date().toISOString(),
  };
}

export async function fetchPublicTemplateBySlug(slug: string): Promise<ApiResponse<TemplateDetail>> {
  const template = getPublicTemplateBySlug(slug);
  if (!template) {
    throw new Error('Template not found.');
  }

  return {
    success: true,
    message: 'Template loaded',
    data: template,
    timestamp: new Date().toISOString(),
  };
}

function filterTemplates(items: TemplateSummary[], query: PublicTemplateQuery): TemplateSummary[] {
  return items.filter((tpl) => {
    if (query.search) {
      const q = query.search.toLowerCase();
      const hay = `${tpl.titleEn} ${tpl.titleHi} ${tpl.descriptionEn} ${tpl.slug}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (query.categorySlug && tpl.categorySlug !== query.categorySlug) return false;
    if (query.format && tpl.format !== query.format) return false;
    if (query.isAnimated !== undefined && tpl.isAnimated !== query.isAnimated) return false;
    if (query.language && tpl.supportedLanguage !== query.language) return false;
    if (query.maxPrice !== undefined && tpl.priceInr > query.maxPrice) return false;
    return true;
  });
}
