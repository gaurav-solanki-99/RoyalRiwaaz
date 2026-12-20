import { LanguageCode, type PublicWebInvitationDto } from '@wedding/shared-types';
import { RESERVED_INVITATION_SLUGS, slugifyInvitationTitle } from '@wedding/shared-utils';
import {
  ACTIVE_TEMPLATE_SLUG,
  AVAILABLE_TEMPLATE_DETAIL,
  DEFAULT_SAND_CUSTOMIZATION,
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

export function sanitizeSandPayload(input: Partial<EditableSandPayload>): EditableSandPayload {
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
    brideName: cleanText(input.brideName, DEFAULT_SAND_CUSTOMIZATION.brideName),
    groomName: cleanText(input.groomName, DEFAULT_SAND_CUSTOMIZATION.groomName),
    welcomeLineEn: cleanText(input.welcomeLineEn, DEFAULT_SAND_CUSTOMIZATION.welcomeLineEn),
    welcomeLineHi: cleanText(input.welcomeLineHi, DEFAULT_SAND_CUSTOMIZATION.welcomeLineHi),
    coupleQuote: cleanText(input.coupleQuote, DEFAULT_SAND_CUSTOMIZATION.coupleQuote),
    storyNarrative: cleanText(input.storyNarrative, DEFAULT_SAND_CUSTOMIZATION.storyNarrative),
    brideParents: cleanText(input.brideParents, DEFAULT_SAND_CUSTOMIZATION.brideParents),
    groomParents: cleanText(input.groomParents, DEFAULT_SAND_CUSTOMIZATION.groomParents),
    rsvpHosts: cleanText(input.rsvpHosts, DEFAULT_SAND_CUSTOMIZATION.rsvpHosts),
    rsvpDeadline: cleanText(input.rsvpDeadline, DEFAULT_SAND_CUSTOMIZATION.rsvpDeadline),
    weddingDateSummary: cleanText(
      input.weddingDateSummary,
      DEFAULT_SAND_CUSTOMIZATION.weddingDateSummary,
    ),
    cityVenueSummary: cleanText(input.cityVenueSummary, DEFAULT_SAND_CUSTOMIZATION.cityVenueSummary),
    venueMapsUrl:
      sanitizeImageOrLinkUrl(input.venueMapsUrl, false) || DEFAULT_SAND_CUSTOMIZATION.venueMapsUrl,
    travelAirportNote: cleanText(
      input.travelAirportNote,
      DEFAULT_SAND_CUSTOMIZATION.travelAirportNote,
    ),
    travelStayNote: cleanText(input.travelStayNote, DEFAULT_SAND_CUSTOMIZATION.travelStayNote),
    heroPhotoUrl: sanitizeImageOrLinkUrl(input.heroPhotoUrl, true),
    storyPhotoUrl: sanitizeImageOrLinkUrl(input.storyPhotoUrl, true),
    galleryImages,
    events: events.length > 0 ? events : DEFAULT_SAND_CUSTOMIZATION.events,
  };
}

function getDefaultSeedRecords(): StoredWeddingInvitation[] {
  const now = '2026-12-20T00:00:00.000Z';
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
  const payload = sanitizeSandPayload(input.payload);
  const templateSlug = ACTIVE_TEMPLATE_SLUG;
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
  return {
    slug: record.slug,
    language: record.language,
    templateSlug: AVAILABLE_TEMPLATE_DETAIL.slug,
    templateTitleEn: AVAILABLE_TEMPLATE_DETAIL.titleEn,
    templateTitleHi: AVAILABLE_TEMPLATE_DETAIL.titleHi,
    webThemeKey: AVAILABLE_TEMPLATE_DETAIL.webThemeKey ?? 'sand-editorial-v1',
    isAnimated: AVAILABLE_TEMPLATE_DETAIL.isAnimated,
    animationConfig: AVAILABLE_TEMPLATE_DETAIL.animationConfig ?? null,
    layoutConfig: AVAILABLE_TEMPLATE_DETAIL.layoutConfig ?? null,
    themeConfig: AVAILABLE_TEMPLATE_DETAIL.themeConfig ?? null,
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

  const json = JSON.stringify({ l: record.language, p: compactPayload });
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
    const parsed = JSON.parse(json) as { l?: LanguageCode; p?: Partial<EditableSandPayload> };
    const sanitized = sanitizeSandPayload(parsed.p ?? {});
    const now = new Date().toISOString();
    return {
      id: `shared-${slug}`,
      slug: normalizeSlug(slug) || 'shared-invitation',
      templateSlug: ACTIVE_TEMPLATE_SLUG,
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
