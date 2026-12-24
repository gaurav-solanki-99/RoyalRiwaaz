import {
  ROYAL_FARMAAN_TEMPLATE_SLUG,
  ROYAL_RAJASTHANI_TEMPLATE_SLUG,
  ROYAL_VELVET_ARCH_TEMPLATE_SLUG,
} from './template-catalog';

export const SITE_BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://royal-riwaaz-chi.vercel.app';

export interface OgShareImage {
  url: string;
  width: number;
  height: number;
  alt: string;
  type: string;
}

export function getOgImageForTemplate(templateSlug?: string | null): OgShareImage {
  if (templateSlug === ROYAL_RAJASTHANI_TEMPLATE_SLUG) {
    return {
      url: '/og/royal-rajasthani.jpg',
      width: 1200,
      height: 630,
      alt: 'The Royal Rajasthani Heritage Wedding Website — RoyalRiwaaz',
      type: 'image/jpeg',
    };
  }
  if (templateSlug === ROYAL_FARMAAN_TEMPLATE_SLUG) {
    return {
      url: '/og/royal-farmaan.jpg',
      width: 1200,
      height: 630,
      alt: 'Royal Farmaan Velvet Scroll Wedding Website — RoyalRiwaaz',
      type: 'image/jpeg',
    };
  }
  if (templateSlug === ROYAL_VELVET_ARCH_TEMPLATE_SLUG) {
    return {
      url: '/og/royal-velvet-arch.jpg',
      width: 1200,
      height: 630,
      alt: 'The Royal Velvet Arch Wedding Website — RoyalRiwaaz',
      type: 'image/jpeg',
    };
  }
  return {
    url: '/og/sand-editorial.jpg',
    width: 1200,
    height: 630,
    alt: 'Warm Sand Editorial Stationery Wedding Website — RoyalRiwaaz',
    type: 'image/jpeg',
  };
}
