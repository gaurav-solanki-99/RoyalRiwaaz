import { LanguageCode, type PublicWebInvitationDto } from '@wedding/shared-types';
import { RESERVED_INVITATION_SLUGS, slugifyInvitationTitle } from '@wedding/shared-utils';
import {
  ACTIVE_TEMPLATE_SLUG,
  AVAILABLE_TEMPLATE_DETAIL,
  DEFAULT_FARMAAN_CUSTOMIZATION,
  DEFAULT_RAJASTHANI_CUSTOMIZATION,
  DEFAULT_SAND_CUSTOMIZATION,
  DEFAULT_VELVET_ARCH_CUSTOMIZATION,
  ROYAL_FARMAAN_TEMPLATE_SLUG,
  ROYAL_RAJASTHANI_TEMPLATE_SLUG,
  ROYAL_VELVET_ARCH_TEMPLATE_SLUG,
  getDefaultCustomizationForTemplate,
  getPublicTemplateBySlug,
  type EditableSandPayload,
  type SandEventItem,
} from './template-catalog';

export type StoredInvitationStatus = 'DRAFT' | 'PUBLISHED';

export interface StoredWeddingInvitation {
  id: string;
  slug: string;
  templateSlug: string;
  status: StoredInvitationStatus;
  language: LanguageCode;
  payload: EditableSandPayload;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

const STORAGE_KEY = 'royalriwaaz_invitations_v1';

const DANGEROUS_TEXT_PATTERNS = [
  /<\s*script/gi,
  /<\/\s*script\s*>/gi,
  /javascript\s*:/gi,
  /vbscript\s*:/gi,
  /data\s*:\s*text\/html/gi,
  /\bon[a-z]+\s*=/gi,
];

const SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|jpg|png|webp|avif);base64,[A-Za-z0-9+/=]+$/i;

let memoryStore: StoredWeddingInvitation[] | null = null;

function cleanText(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  let cleaned = value.trim();
  for (const pattern of DANGEROUS_TEXT_PATTERNS) {
    cleaned = cleaned.replace(pattern, '');
  }
  return cleaned;
}

function sanitizeImageOrLinkUrl(raw: unknown, allowMediaDataUrls = true): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  if (allowMediaDataUrls && SAFE_DATA_IMAGE_RE.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function normalizeSlug(raw: string): string {
  return slugifyInvitationTitle(raw)
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

export function isValidCustomerSlug(slug: string): boolean {
  if (!slug || slug.length < 3 || slug.length > 72) return false;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return false;
  if (RESERVED_INVITATION_SLUGS.has(slug)) return false;
  return true;
}

export function sanitizeSandPayload(
  input: Partial<EditableSandPayload>,
  defaults: EditableSandPayload = DEFAULT_SAND_CUSTOMIZATION,
): EditableSandPayload {
  const eventsInput = Array.isArray(input.events)
    ? input.events
    : DEFAULT_SAND_CUSTOMIZATION.events;

  const events: SandEventItem[] = eventsInput
    .slice(0, 12)
    .map((ev) => ({
      eventName: cleanText(ev?.eventName, 'Ceremony'),
      eventDate: cleanText(ev?.eventDate),
      eventTime: cleanText(ev?.eventTime),
      venueAddress: cleanText(ev?.venueAddress),
      dressCode: cleanText(ev?.dressCode) || undefined,
      mapsUrl: sanitizeImageOrLinkUrl(ev?.mapsUrl, false) || undefined,
    }))
    .filter((ev) => ev.eventName.length > 0 || ev.venueAddress.length > 0);

  const galleryImages = Array.isArray(input.galleryImages)
    ? input.galleryImages
        .map((url) => sanitizeImageOrLinkUrl(url, true))
        .filter((url) => url.length > 0)
        .slice(0, 12)
    : [];

  return {
    brideName: cleanText(input.brideName, defaults.brideName),
    groomName: cleanText(input.groomName, defaults.groomName),
    welcomeLineEn: cleanText(input.welcomeLineEn, defaults.welcomeLineEn),
    welcomeLineHi: cleanText(input.welcomeLineHi, defaults.welcomeLineHi),
    coupleQuote: cleanText(input.coupleQuote, defaults.coupleQuote),
    storyNarrative: cleanText(input.storyNarrative, defaults.storyNarrative),
    brideParents: cleanText(input.brideParents, defaults.brideParents),
    groomParents: cleanText(input.groomParents, defaults.groomParents),
    rsvpHosts: cleanText(input.rsvpHosts, defaults.rsvpHosts),
    rsvpDeadline: cleanText(input.rsvpDeadline, defaults.rsvpDeadline),
    weddingDateSummary: cleanText(input.weddingDateSummary, defaults.weddingDateSummary),
    cityVenueSummary: cleanText(input.cityVenueSummary, defaults.cityVenueSummary),
    venueMapsUrl: sanitizeImageOrLinkUrl(input.venueMapsUrl, false) || defaults.venueMapsUrl,
    travelAirportNote: cleanText(input.travelAirportNote, defaults.travelAirportNote),
    travelStayNote: cleanText(input.travelStayNote, defaults.travelStayNote),
    heroPhotoUrl: sanitizeImageOrLinkUrl(input.heroPhotoUrl, true),
    storyPhotoUrl: sanitizeImageOrLinkUrl(input.storyPhotoUrl, true),
    galleryImages,
    events: events.length > 0 ? events : defaults.events,
  };
}

function getDefaultSeedRecords(): StoredWeddingInvitation[] {
  const now = '2026-12-20T00:00:00.000Z';
  const royalNow = '2026-12-21T00:00:00.000Z';
  const farmaanNow = '2026-12-22T00:00:00.000Z';
  return [
    {
      id: 'inv-demo-ananya-aarav',
      slug: 'ananya-aarav-dec-2026',
      templateSlug: ACTIVE_TEMPLATE_SLUG,
      status: 'PUBLISHED',
      language: LanguageCode.BOTH,
      payload: DEFAULT_SAND_CUSTOMIZATION,
      createdAt: now,
      updatedAt: now,
      publishedAt: now,
    },
    {
      id: 'inv-demo-aarav-ananya-jaipur',
      slug: 'aarav-ananya-jaipur-2027',
      templateSlug: ROYAL_RAJASTHANI_TEMPLATE_SLUG,
      status: 'PUBLISHED',
      language: LanguageCode.BOTH,
      payload: DEFAULT_RAJASTHANI_CUSTOMIZATION,
      createdAt: royalNow,
      updatedAt: royalNow,
      publishedAt: royalNow,
    },
    {
      id: 'inv-demo-rahul-ananya-farmaan',
      slug: 'rahul-ananya-oct-2027',
      templateSlug: ROYAL_FARMAAN_TEMPLATE_SLUG,
      status: 'PUBLISHED',
      language: LanguageCode.BOTH,
      payload: DEFAULT_FARMAAN_CUSTOMIZATION,
      createdAt: farmaanNow,
      updatedAt: farmaanNow,
      publishedAt: farmaanNow,
    },
    {
      id: 'inv-demo-aarav-vanshika-velvet',
      slug: 'aarav-vanshika-jan-2027',
      templateSlug: ROYAL_VELVET_ARCH_TEMPLATE_SLUG,
      status: 'PUBLISHED',
      language: LanguageCode.BOTH,
      payload: DEFAULT_VELVET_ARCH_CUSTOMIZATION,
      createdAt: '2026-12-23T00:00:00.000Z',
      updatedAt: '2026-12-23T00:00:00.000Z',
      publishedAt: '2026-12-23T00:00:00.000Z',
    },
  ];
}

function readStore(): StoredWeddingInvitation[] {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          return parsed as StoredWeddingInvitation[];
        }
      }
      const seeded = getDefaultSeedRecords();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    } catch {
      // Fallback to in-memory store if localStorage is blocked
    }
  }

  if (!memoryStore) {
    memoryStore = getDefaultSeedRecords();
  }
  return memoryStore;
}

function writeStore(records: StoredWeddingInvitation[]): void {
  memoryStore = records;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Handle localStorage quota gracefully
    }
  }
}

export function listInvitations(): StoredWeddingInvitation[] {
  return [...readStore()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getInvitationBySlug(slug: string): StoredWeddingInvitation | null {
  const normalized = normalizeSlug(slug);
  if (!isValidCustomerSlug(normalized)) return null;
  return readStore().find((item) => item.slug === normalized) ?? null;
}

export function getRenderableInvitationBySlug(
  slug: string,
  allowDraftPreview = false,
): StoredWeddingInvitation | null {
  const record = getInvitationBySlug(slug);
  if (!record) return null;
  if (record.status === 'PUBLISHED' || allowDraftPreview) {
    return record;
  }
  return null;
}

export function generateUniqueCandidateSlug(
  brideName: string,
  groomName: string,
  takenSlugs: Set<string>,
): string {
  const bFirst = normalizeSlug(brideName.split(/\s+/)[0] || 'bride');
  const gFirst = normalizeSlug(groomName.split(/\s+/)[0] || 'groom');
  const base = normalizeSlug(`${bFirst}-${gFirst}-wedding`) || 'royal-wedding';

  if (isValidCustomerSlug(base) && !takenSlugs.has(base)) {
    return base;
  }

  for (let i = 2; i <= 99; i += 1) {
    const candidate = `${base}-${i}`;
    if (isValidCustomerSlug(candidate) && !takenSlugs.has(candidate)) {
      return candidate;
    }
  }

  const rand = Math.random().toString(36).slice(2, 7);
  return `${base}-${rand}`;
}

export function upsertInvitation(input: {
  id?: string;
  slug?: string;
  templateSlug?: string;
  status?: StoredInvitationStatus;
  language?: LanguageCode;
  payload: Partial<EditableSandPayload>;
}): StoredWeddingInvitation {
  const all = [...readStore()];
  const resolvedTemplate =
    getPublicTemplateBySlug(input.templateSlug ?? '') ?? AVAILABLE_TEMPLATE_DETAIL;
  const templateSlug = resolvedTemplate.slug;
  const defaultsForTemplate = getDefaultCustomizationForTemplate(templateSlug);
  const payload = sanitizeSandPayload(input.payload, defaultsForTemplate);
  const language =
    input.language === LanguageCode.EN ||
    input.language === LanguageCode.HI ||
    input.language === LanguageCode.BOTH
      ? input.language
      : LanguageCode.BOTH;
  const status: StoredInvitationStatus = input.status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED';

  const existingIndex = input.id ? all.findIndex((item) => item.id === input.id) : -1;
  const existingRecord = existingIndex >= 0 ? all[existingIndex] : undefined;

  const takenSlugs = new Set(
    all.filter((item) => item.id !== existingRecord?.id).map((item) => item.slug),
  );

  let resolvedSlug = input.slug ? normalizeSlug(input.slug) : '';
  if (!resolvedSlug) {
    resolvedSlug = generateUniqueCandidateSlug(payload.brideName, payload.groomName, takenSlugs);
  } else if (!isValidCustomerSlug(resolvedSlug)) {
    throw new Error('INVALID_SLUG');
  } else if (takenSlugs.has(resolvedSlug)) {
    throw new Error('SLUG_TAKEN');
  }

  const now = new Date().toISOString();
  const generatedId =
    existingRecord?.id ??
    (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `inv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);

  const nextRecord: StoredWeddingInvitation = {
    id: generatedId,
    slug: resolvedSlug,
    templateSlug,
    status,
    language,
    payload,
    createdAt: existingRecord?.createdAt ?? now,
    updatedAt: now,
    publishedAt:
      status === 'PUBLISHED' ? existingRecord?.publishedAt ?? now : existingRecord?.publishedAt ?? null,
  };

  if (existingIndex >= 0) {
    all[existingIndex] = nextRecord;
  } else {
    all.unshift(nextRecord);
  }

  writeStore(all);
  return nextRecord;
}

export function deleteInvitationBySlug(slug: string): boolean {
  const normalized = normalizeSlug(slug);
  const all = readStore();
  const filtered = all.filter((item) => item.slug !== normalized);
  if (filtered.length === all.length) return false;
  writeStore(filtered);
  return true;
}

export function toPublicWebInvitationDto(
  record: StoredWeddingInvitation,
): PublicWebInvitationDto {
  const tpl = getPublicTemplateBySlug(record.templateSlug) ?? AVAILABLE_TEMPLATE_DETAIL;
  return {
    slug: record.slug,
    language: record.language,
    templateSlug: tpl.slug,
    templateTitleEn: tpl.titleEn,
    templateTitleHi: tpl.titleHi,
    webThemeKey: tpl.webThemeKey ?? 'sand-editorial-v1',
    isAnimated: tpl.isAnimated,
    animationConfig: tpl.animationConfig ?? null,
    layoutConfig: tpl.layoutConfig ?? null,
    themeConfig: tpl.themeConfig ?? null,
    publishedAt: record.publishedAt,
    webPayload: record.payload as unknown as Record<string, unknown>,
  };
}

/**
 * Encodes an invitation's customized text/events/URLs into a compact UTF-8 Base64URL token
 * so shared customer links (/i/<slug>?d=...) work across any browser without a server.
 */
export function encodeShareToken(record: StoredWeddingInvitation): string {
  const compactPayload: EditableSandPayload = {
    ...record.payload,
    heroPhotoUrl:
      record.payload.heroPhotoUrl && !record.payload.heroPhotoUrl.startsWith('data:')
        ? record.payload.heroPhotoUrl
        : undefined,
    storyPhotoUrl:
      record.payload.storyPhotoUrl && !record.payload.storyPhotoUrl.startsWith('data:')
        ? record.payload.storyPhotoUrl
        : undefined,
    galleryImages: (record.payload.galleryImages ?? []).filter((u) => !u.startsWith('data:')),
  };

  const json = JSON.stringify({
    t: record.templateSlug,
    l: record.language,
    p: compactPayload,
  });
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeShareToken(
  slug: string,
  token: string,
): StoredWeddingInvitation | null {
  try {
    const padded = token.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const base64 = padded + '='.repeat(padLen);
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as {
      t?: string;
      l?: LanguageCode;
      p?: Partial<EditableSandPayload>;
    };
    const resolvedTemplate =
      getPublicTemplateBySlug(parsed.t ?? '') ?? AVAILABLE_TEMPLATE_DETAIL;
    const defaultsForTemplate = getDefaultCustomizationForTemplate(resolvedTemplate.slug);
    const sanitized = sanitizeSandPayload(parsed.p ?? {}, defaultsForTemplate);
    const now = new Date().toISOString();
    return {
      id: `shared-${slug}`,
      slug: normalizeSlug(slug) || 'shared-invitation',
      templateSlug: resolvedTemplate.slug,
      status: 'PUBLISHED',
      language:
        parsed.l === LanguageCode.EN ||
        parsed.l === LanguageCode.HI ||
        parsed.l === LanguageCode.BOTH
          ? parsed.l
          : LanguageCode.BOTH,
      payload: sanitized,
      createdAt: now,
      updatedAt: now,
      publishedAt: now,
    };
  } catch {
    return null;
  }
}
