'use client';

import { useMemo, useState } from 'react';
import { LanguageCode, type PublicWebInvitationDto } from '@wedding/shared-types';
import { SandEditorialInvitation } from './SandEditorialInvitation';
import { RajasthaniRoyalInvitation } from './RajasthaniRoyalInvitation';
import { RoyalFarmaanInvitation } from './RoyalFarmaanInvitation';
import { RoyalVelvetArchInvitation } from './RoyalVelvetArchInvitation';

interface WebInvitationEvent {
  eventName?: string;
  eventDate?: string;
  eventTime?: string;
  venueAddress?: string;
  mapsUrl?: string | null;
}

interface ParsedWebPayload {
  brideName?: string;
  groomName?: string;
  coupleQuote?: string;
  headlineEn?: string;
  headlineHi?: string;
  brideParents?: string;
  groomParents?: string;
  rsvpHosts?: string;
  rsvpNote?: string;
  events?: WebInvitationEvent[];
  customFields?: Record<string, unknown>;
}

interface ThemePalette {
  bg: string;
  surface: string;
  primary: string;
  accent: string;
  ink: string;
  border: string;
}

const DEFAULT_THEME: ThemePalette = {
  bg: '#FAF3E7',
  surface: '#FFFDF8',
  primary: '#7C1D26',
  accent: '#C99B3B',
  ink: '#2A1810',
  border: '#E6D3B3',
};

const THEME_PRESETS: Record<string, ThemePalette> = {
  'royal-udaipur-v1': DEFAULT_THEME,
  'sand-editorial-v1': {
    bg: '#F7F3EC',
    surface: '#EFE8DC',
    primary: '#9C5A3C',
    accent: '#8A6D4B',
    ink: '#26221E',
    border: '#DDD3C2',
  },
  'minimal-ivory-v1': {
    bg: '#F8F7F4',
    surface: '#FFFFFF',
    primary: '#2F3640',
    accent: '#9A7B4F',
    ink: '#1F242D',
    border: '#E5E2DC',
  },
  'floral-jaipur-v1': {
    bg: '#FDF5F5',
    surface: '#FFFFFF',
    primary: '#9D2B4C',
    accent: '#D4A359',
    ink: '#311920',
    border: '#F0D5DB',
  },
};

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

function pickHexColor(value: unknown, fallback: string): string {
  return typeof value === 'string' && HEX_COLOR_RE.test(value.trim()) ? value.trim() : fallback;
}

function isSafeHttpUrl(url: unknown): url is string {
  return (
    typeof url === 'string' &&
    (url.startsWith('https://') || url.startsWith('http://'))
  );
}

const LABELS = {
  en: {
    invitationTag: 'Shubh Vivah Invitation',
    previewWatermark: 'PREVIEW MODE • LIVE DRAFT PREVIEW',
    withBlessings: 'With Blessings Of',
    brideFamily: "Bride's Family",
    groomFamily: "Groom's Family",
    ceremonies: 'Wedding Ceremonies & Schedule',
    openMap: 'Open Location Map',
    rsvpHosts: 'Warm Regards & R.S.V.P.',
    extraHighlights: 'Celebration Details',
    tabAll: 'Complete Invite',
    tabCouple: 'Couple & Families',
    tabEvents: 'Ceremonies & Venues',
    tabNotes: 'R.S.V.P.',
  },
  hi: {
    invitationTag: 'शुभ विवाह निमंत्रण',
    previewWatermark: 'प्रीव्यू मोड • लाइव ड्राफ्ट प्रीव्यू',
    withBlessings: 'स्नेहिल आशीर्वाद',
    brideFamily: 'वधू पक्ष परिवार',
    groomFamily: 'वर पक्ष परिवार',
    ceremonies: 'मांगलिक कार्यक्रम एवं समय-सारणी',
    openMap: 'लोकेशन मैप देखें',
    rsvpHosts: 'स्वागताकांक्षी एवं विनीत',
    extraHighlights: 'विशेष विवरण',
    tabAll: 'संपूर्ण निमंत्रण',
    tabCouple: 'वर-वधू एवं परिवार',
    tabEvents: 'कार्यक्रम सूची',
    tabNotes: 'स्वागताकांक्षी',
  },
} as const;

export function WebInvitationRenderer({
  invitation,
  isPreviewMode = false,
}: {
  invitation: PublicWebInvitationDto;
  isPreviewMode?: boolean;
}) {
  const defaultLang: 'en' | 'hi' =
    invitation.language === LanguageCode.HI ? 'hi' : 'en';
  const [locale, setLocale] = useState<'en' | 'hi'>(defaultLang);
  const [activeTab, setActiveTab] = useState<'all' | 'couple' | 'events' | 'rsvp'>('all');

  const payload = useMemo<ParsedWebPayload>(() => {
    if (!invitation.webPayload || typeof invitation.webPayload !== 'object') return {};
    return invitation.webPayload as ParsedWebPayload;
  }, [invitation.webPayload]);

  const palette = useMemo<ThemePalette>(() => {
    const base = THEME_PRESETS[invitation.webThemeKey] ?? DEFAULT_THEME;
    const tc = invitation.themeConfig ?? {};
    return {
      bg: pickHexColor(tc.backgroundColor, base.bg),
      surface: pickHexColor(tc.surface, base.surface),
      primary: pickHexColor(tc.primaryColor, base.primary),
      accent: pickHexColor(tc.accentColor, base.accent),
      ink: pickHexColor(tc.inkColor, base.ink),
      border: base.border,
    };
  }, [invitation.webThemeKey, invitation.themeConfig]);

  if (invitation.webThemeKey === 'sand-editorial-v1') {
    return <SandEditorialInvitation invitation={invitation} isPreviewMode={isPreviewMode} />;
  }

  if (invitation.webThemeKey === 'royal-rajasthani-v1') {
    return <RajasthaniRoyalInvitation invitation={invitation} isPreviewMode={isPreviewMode} />;
  }

  if (invitation.webThemeKey === 'royal-farmaan-v1') {
    return <RoyalFarmaanInvitation invitation={invitation} isPreviewMode={isPreviewMode} />;
  }

  if (invitation.webThemeKey === 'royal-velvet-arch-v1') {
    return <RoyalVelvetArchInvitation invitation={invitation} isPreviewMode={isPreviewMode} />;
  }

  const showTabs =
    invitation.layoutConfig?.navigationStyle === 'top-tabs' ||
    (payload.events && payload.events.length > 0);
  const animatedClass = invitation.isAnimated
    ? 'motion-safe:transition-all motion-safe:duration-700'
    : '';

  const t = LABELS[locale];
  const canToggleLanguage = invitation.language === LanguageCode.BOTH;
  const events = Array.isArray(payload.events) ? payload.events : [];
  const customEntries =
    payload.customFields && typeof payload.customFields === 'object'
      ? Object.entries(payload.customFields).filter(
          ([, v]) => v !== null && v !== undefined && String(v).trim() !== '',
        )
      : [];

  return (
    <div
      className={`min-h-[60vh] px-4 py-8 sm:px-6 lg:px-8 ${animatedClass}`}
      style={{ backgroundColor: palette.bg, color: palette.ink }}
    >
      <article
        className="mx-auto max-w-3xl overflow-hidden rounded-2xl border shadow-sm"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        {isPreviewMode && (
          <div
            className="px-4 py-2 text-center text-[11px] font-semibold tracking-wider text-white"
            style={{ backgroundColor: palette.primary }}
          >
            {t.previewWatermark}
          </div>
        )}

        {/* Top Language & Section Navigation Bar */}
        <header
          className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 text-xs"
          style={{ borderColor: palette.border }}
        >
          <span
            className="font-semibold uppercase tracking-widest"
            style={{ color: palette.primary }}
          >
            {t.invitationTag}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            {showTabs && (
              <nav aria-label="Invitation Sections" className="flex flex-wrap gap-1">
                {(
                  [
                    ['all', t.tabAll],
                    ['couple', t.tabCouple],
                    ['events', t.tabEvents],
                    ['rsvp', t.tabNotes],
                  ] as const
                ).map(([tabKey, label]) => (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => setActiveTab(tabKey)}
                    className="rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors"
                    style={
                      activeTab === tabKey
                        ? {
                            backgroundColor: palette.primary,
                            borderColor: palette.primary,
                            color: '#FFFFFF',
                          }
                        : {
                            borderColor: palette.border,
                            color: palette.ink,
                          }
                    }
                  >
                    {label}
                  </button>
                ))}
              </nav>
            )}

            {canToggleLanguage && (
              <div className="flex overflow-hidden rounded-full border" style={{ borderColor: palette.accent }}>
                <button
                  type="button"
                  onClick={() => setLocale('en')}
                  className="px-2.5 py-0.5 text-[11px] font-medium"
                  style={
                    locale === 'en'
                      ? { backgroundColor: palette.accent, color: '#FFFFFF' }
                      : { color: palette.ink }
                  }
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLocale('hi')}
                  className="px-2.5 py-0.5 text-[11px] font-medium"
                  style={
                    locale === 'hi'
                      ? { backgroundColor: palette.accent, color: '#FFFFFF' }
                      : { color: palette.ink }
                  }
                >
                  हिन्दी
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Hero / Cover Banner */}
        <section
          className="border-b px-6 py-12 text-center"
          style={{ borderColor: palette.border }}
        >
          <p
            className="text-xs font-semibold uppercase tracking-[0.25em]"
            style={{ color: palette.accent }}
          >
            {locale === 'hi'
              ? payload.headlineHi || invitation.templateTitleHi || t.invitationTag
              : payload.headlineEn || invitation.templateTitleEn || t.invitationTag}
          </p>

          <h1
            className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-5xl"
            style={{ color: palette.primary }}
          >
            {payload.brideName || 'Bride'} <span style={{ color: palette.accent }}>&amp;</span>{' '}
            {payload.groomName || 'Groom'}
          </h1>

          {payload.coupleQuote && (
            <p className="mx-auto mt-4 max-w-xl text-sm italic opacity-80">
              &ldquo;{payload.coupleQuote}&rdquo;
            </p>
          )}
        </section>

        {/* Family Section */}
        {(activeTab === 'all' || activeTab === 'couple') &&
          (payload.brideParents || payload.groomParents) && (
            <section
              className="border-b px-6 py-8 text-center"
              style={{ borderColor: palette.border }}
            >
              <h2
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: palette.accent }}
              >
                {t.withBlessings}
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div
                  className="rounded-xl border p-4"
                  style={{ borderColor: palette.border, backgroundColor: palette.bg }}
                >
                  <p className="text-xs font-medium opacity-70">{t.brideFamily}</p>
                  <p className="mt-1 font-medium">{payload.brideParents || '—'}</p>
                </div>
                <div
                  className="rounded-xl border p-4"
                  style={{ borderColor: palette.border, backgroundColor: palette.bg }}
                >
                  <p className="text-xs font-medium opacity-70">{t.groomFamily}</p>
                  <p className="mt-1 font-medium">{payload.groomParents || '—'}</p>
                </div>
              </div>
            </section>
          )}

        {/* Ceremonies & Venues Section */}
        {(activeTab === 'all' || activeTab === 'events') && events.length > 0 && (
          <section
            className="border-b px-6 py-8"
            style={{ borderColor: palette.border }}
          >
            <h2
              className="text-center font-display text-2xl font-semibold"
              style={{ color: palette.primary }}
            >
              {t.ceremonies}
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {events.map((ev, index) => (
                <div
                  key={`${ev.eventName ?? 'ceremony'}-${index}`}
                  className="rounded-xl border p-4"
                  style={{ borderColor: palette.border, backgroundColor: palette.bg }}
                >
                  <h3 className="font-display text-lg font-semibold" style={{ color: palette.primary }}>
                    {ev.eventName || `Ceremony ${index + 1}`}
                  </h3>
                  <p className="mt-1 text-xs font-medium opacity-80">
                    {ev.eventDate} {ev.eventTime ? `· ${ev.eventTime}` : ''}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed opacity-85">{ev.venueAddress}</p>
                  {isSafeHttpUrl(ev.mapsUrl) && (
                    <a
                      href={ev.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center text-xs font-semibold underline"
                      style={{ color: palette.primary }}
                    >
                      {t.openMap} →
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Custom Dynamic Highlights & RSVP Hosts */}
        {(activeTab === 'all' || activeTab === 'rsvp') && (
          <section className="space-y-4 px-6 py-8 text-center">
            {customEntries.length > 0 && (
              <div className="space-y-2">
                <h3
                  className="text-xs font-semibold uppercase tracking-[0.2em]"
                  style={{ color: palette.accent }}
                >
                  {t.extraHighlights}
                </h3>
                <div className="mx-auto grid max-w-xl gap-2 text-xs sm:grid-cols-2">
                  {customEntries.map(([key, value]) => (
                    <div
                      key={key}
                      className="rounded-lg border px-3 py-2"
                      style={{ borderColor: palette.border }}
                    >
                      <span className="block text-[10px] uppercase opacity-60">
                        {key.replace(/[._]/g, ' ')}
                      </span>
                      <span className="font-medium">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(payload.rsvpHosts || payload.rsvpNote) && (
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-[0.2em]"
                  style={{ color: palette.accent }}
                >
                  {t.rsvpHosts}
                </p>
                {payload.rsvpHosts && (
                  <p className="mt-1 font-display text-lg font-medium">{payload.rsvpHosts}</p>
                )}
                {payload.rsvpNote && <p className="mt-1 text-xs opacity-75">{payload.rsvpNote}</p>}
              </div>
            )}
          </section>
        )}
      </article>
    </div>
  );
}
