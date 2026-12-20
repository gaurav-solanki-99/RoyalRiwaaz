'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowDown,
  Calendar,
  Check,
  Clock,
  MailOpen,
  MapPin,
  Navigation,
  Plane,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { LanguageCode, type PublicWebInvitationDto } from '@wedding/shared-types';

interface SandEventItem {
  eventName?: string;
  eventDate?: string;
  eventTime?: string;
  venueAddress?: string;
  dressCode?: string;
  mapsUrl?: string | null;
}

interface SandPayload {
  brideName?: string;
  groomName?: string;
  welcomeLineEn?: string;
  welcomeLineHi?: string;
  coupleQuote?: string;
  storyNarrative?: string;
  brideParents?: string;
  groomParents?: string;
  rsvpHosts?: string;
  weddingDateSummary?: string;
  cityVenueSummary?: string;
  travelAirportNote?: string;
  travelStayNote?: string;
  venueMapsUrl?: string | null;
  heroPhotoUrl?: string;
  storyPhotoUrl?: string;
  galleryImages?: string[];
  rsvpDeadline?: string;
  events?: SandEventItem[];
}

const DEFAULT_SAND_EVENTS: SandEventItem[] = [
  {
    eventName: 'Mehendi',
    eventDate: 'Thursday, 17 Dec 2026',
    eventTime: '12:00 PM',
    venueAddress: 'Courtyard Lawns, The Oberoi Udaivilas',
    dressCode: 'Earthy Greens & Mustard',
    mapsUrl: 'https://maps.google.com/?q=The+Oberoi+Udaivilas+Udaipur',
  },
  {
    eventName: 'Haldi',
    eventDate: 'Thursday, 17 Dec 2026',
    eventTime: '3:30 PM',
    venueAddress: 'Surya Pavilion Terrace',
    dressCode: 'Marigold Yellow & Raw Ivory',
  },
  {
    eventName: 'Sangeet',
    eventDate: 'Thursday, 17 Dec 2026',
    eventTime: '7:30 PM',
    venueAddress: 'Grand Durbar Courtyard',
    dressCode: 'Warm Terracotta & Antique Gold',
  },
  {
    eventName: 'Wedding (Shubh Vivah)',
    eventDate: 'Friday, 18 Dec 2026',
    eventTime: '6:00 PM • Baraat Welcome',
    venueAddress: 'Lakefront Mandap, The Oberoi Udaivilas, Udaipur',
    dressCode: 'Heritage Indian Silk & Pastel Chanderi',
    mapsUrl: 'https://maps.google.com/?q=The+Oberoi+Udaivilas+Udaipur',
  },
  {
    eventName: 'Reception',
    eventDate: 'Saturday, 19 Dec 2026',
    eventTime: '7:30 PM',
    venueAddress: 'Amber Terrace Dining Hall',
    dressCode: 'Evening Formal & Warm Bronze',
  },
];

function isSafeHttpUrl(url: unknown): url is string {
  return typeof url === 'string' && (url.startsWith('https://') || url.startsWith('http://'));
}

const SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|jpg|png|webp|avif);base64,[A-Za-z0-9+/=]+$/i;

function isSafeMediaUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (SAFE_DATA_IMAGE_RE.test(trimmed)) return true;
  return isSafeHttpUrl(trimmed);
}

/** Smooth scroll-triggered reveal section using IntersectionObserver. */
function ScrollRevealSection({
  id,
  className = '',
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.16 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={ref}
      className={`snap-start transition-all duration-1000 ease-out ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      } ${className}`}
    >
      {children}
    </section>
  );
}

type EnvelopePhase = 'closed' | 'opening' | 'opened';

export function SandEditorialInvitation({
  invitation,
  isPreviewMode = false,
  initialOpened = false,
}: {
  invitation: PublicWebInvitationDto;
  isPreviewMode?: boolean;
  initialOpened?: boolean;
}) {
  const defaultLang: 'en' | 'hi' = invitation.language === LanguageCode.HI ? 'hi' : 'en';
  const [locale, setLocale] = useState<'en' | 'hi'>(defaultLang);
  const [phase, setPhase] = useState<EnvelopePhase>(initialOpened ? 'opened' : 'closed');
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Interactive RSVP preview state
  const [attendance, setAttendance] = useState<'accept' | 'decline'>('accept');
  const [guestCount, setGuestCount] = useState('2');
  const [guestName, setGuestName] = useState('');
  const [guestNote, setGuestNote] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
    };
  }, []);

  const raw = (invitation.webPayload ?? {}) as SandPayload;
  const brideName = raw.brideName || 'Ananya Sharma';
  const groomName = raw.groomName || 'Aarav Verma';
  const brideParents = raw.brideParents || 'Smt. Sunita & Shri Rajesh Sharma';
  const groomParents = raw.groomParents || 'Smt. Kavita & Shri Suresh Verma';
  const rsvpHosts = raw.rsvpHosts || 'The Sharma & Verma Families';
  const rsvpDeadline = raw.rsvpDeadline || '30 November';
  const weddingDateSummary = raw.weddingDateSummary || '17 – 19 December 2026';
  const cityVenueSummary = raw.cityVenueSummary || 'The Oberoi Udaivilas • Udaipur, Rajasthan';
  const heroPhotoUrl = isSafeMediaUrl(raw.heroPhotoUrl) ? raw.heroPhotoUrl : '';
  const storyPhotoUrl = isSafeMediaUrl(raw.storyPhotoUrl) ? raw.storyPhotoUrl : '';
  const galleryImages = Array.isArray(raw.galleryImages)
    ? raw.galleryImages.filter((item): item is string => isSafeMediaUrl(item))
    : [];

  const events =
    Array.isArray(raw.events) && raw.events.length > 0 ? raw.events : DEFAULT_SAND_EVENTS;

  const primaryMapUrl = isSafeHttpUrl(raw.venueMapsUrl)
    ? raw.venueMapsUrl
    : events.find((e) => isSafeHttpUrl(e.mapsUrl))?.mapsUrl ??
      'https://maps.google.com/?q=The+Oberoi+Udaivilas+Udaipur';

  const handleOpenEnvelope = () => {
    if (phase !== 'closed') return;
    setPhase('opening');
    openTimerRef.current = setTimeout(() => {
      setPhase('opened');
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }, 1350);
  };

  const handleReplayEnvelope = () => {
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    setPhase('closed');
  };

  const handleScrollToSection = (sectionId: string) => {
    if (typeof document === 'undefined') return;
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleRsvpSubmit = (e: FormEvent) => {
    e.preventDefault();
    setRsvpSubmitted(true);
  };

  // ============================================================================
  // Stage 1 & 2: Closed Luxury Mandala Envelope + Animated Opening Transition
  // ============================================================================
  if (phase !== 'opened') {
    const isOpening = phase === 'opening';

    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10 text-[#26221E]"
        style={{
          backgroundColor: '#F7F3EC',
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(138, 109, 75, 0.035) 0px, rgba(138, 109, 75, 0.035) 1px, transparent 1px, transparent 4px)',
        }}
      >
        <div
          className={`mb-6 text-center transition-opacity duration-500 ${
            isOpening ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#8A6D4B]">
            ॥ शुभ विवाह निमंत्रण ॥
          </p>
          <h1 className="mt-2 font-display text-2xl font-normal text-[#26221E] sm:text-3xl">
            {brideName} <span className="italic text-[#9C5A3C]">&amp;</span> {groomName}
          </h1>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#8A6D4B]">
            {weddingDateSummary}
          </p>
        </div>

        {/* 3D Perspective Envelope Stage */}
        <div
          className={`relative mx-auto w-full max-w-[390px] transition-all duration-700 ${
            isOpening ? 'scale-105' : 'scale-100'
          }`}
          style={{ perspective: '1400px' }}
        >
          <button
            type="button"
            onClick={handleOpenEnvelope}
            aria-label="Open Wedding Invitation Envelope"
            className="group relative block aspect-[3/4] w-full cursor-pointer select-none text-left focus:outline-none"
          >
            <div className="relative h-full w-full overflow-hidden rounded-lg border border-[#8A6D4B]/30 bg-[#EFE8DC] shadow-[0_24px_60px_rgba(38,34,30,0.18)]">
              {/* Layer 1: Inner Mandala Stationery Card Emerging Upward on Open */}
              <div
                className="absolute inset-x-4 bottom-3 top-6 z-10 flex flex-col items-center justify-center overflow-hidden rounded-md border border-[#8A6D4B]/35 bg-[#F7F3EC] p-6 text-center shadow-lg transition-all duration-1000 ease-out"
                style={{
                  transform: isOpening
                    ? 'translateY(-38%) scale(1.04)'
                    : 'translateY(10%) scale(0.95)',
                  opacity: isOpening ? 1 : 0.75,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/design-materials/sand/template-bg.avif"
                  alt="Mandala stationery card"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
                />
                <div className="relative z-10 space-y-2 rounded-lg bg-[#F7F3EC]/85 px-4 py-5 backdrop-blur-[1px]">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#9C5A3C]">
                    Save The Date
                  </p>
                  <p className="font-display text-2xl text-[#26221E]">
                    {brideName} <span className="italic text-[#9C5A3C]">&amp;</span> {groomName}
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#8A6D4B]">
                    {cityVenueSummary}
                  </p>
                </div>
              </div>

              {/* Layer 2: Front Lower Envelope Pocket */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 top-[24%] z-20 overflow-hidden border-t border-[#8A6D4B]/30 bg-[#EDE0CB] shadow-[0_-6px_18px_rgba(38,34,30,0.08)]"
                style={{
                  clipPath: 'polygon(0 0, 50% 30%, 100% 0, 100% 100%, 0 100%)',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/design-materials/sand/template-bg.avif"
                  alt="Mandala envelope pocket"
                  className="h-full w-full object-cover object-bottom"
                />
              </div>

              {/* Closed Reference Overlay */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/design-materials/sand/envelope-closed.png"
                alt="Closed mandala wedding envelope"
                className={`pointer-events-none absolute inset-0 z-[25] h-full w-full scale-[1.06] object-cover transition-opacity duration-300 ${
                  isOpening ? 'opacity-0' : 'opacity-100'
                }`}
              />

              {/* Layer 3: Animated 3D Top Flap + Antique Gold Wax Seal */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 z-30 origin-top transition-all duration-700 ease-out"
                style={{
                  height: '58%',
                  transformStyle: 'preserve-3d',
                  transform: isOpening ? 'rotateX(175deg)' : 'rotateX(0deg)',
                  opacity: isOpening ? 0.15 : 1,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/design-materials/sand/envelope-flap.png"
                  alt="Mandala envelope flap with antique wax seal"
                  className="h-full w-full object-contain object-top drop-shadow-md"
                />
              </div>

              {!isOpening && (
                <div className="pointer-events-none absolute left-1/2 top-[48%] z-40 -translate-x-1/2 -translate-y-1/2">
                  <span className="animate-seal-pulse block h-16 w-16 rounded-full border border-[#E5C67E]/70" />
                </div>
              )}
            </div>
          </button>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={handleOpenEnvelope}
              disabled={isOpening}
              className="inline-flex items-center gap-2 rounded-full border border-[#9C5A3C]/40 bg-[#9C5A3C] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#F7F3EC] shadow-md transition hover:bg-[#844A30] disabled:opacity-70"
            >
              <MailOpen className="h-4 w-4" />
              {isOpening ? 'Opening Invitation…' : 'Tap Seal to Open Invitation'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // Stage 3: Full-Viewport Save-The-Date First Screen + Smooth Scroll Sections
  // ============================================================================
  return (
    <div
      className="animate-sand-reveal snap-y snap-proximity text-[#26221E]"
      style={{
        backgroundColor: '#F7F3EC',
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(138, 109, 75, 0.03) 0px, rgba(138, 109, 75, 0.03) 1px, transparent 1px, transparent 4px), repeating-linear-gradient(90deg, rgba(156, 90, 60, 0.025) 0px, rgba(156, 90, 60, 0.025) 1px, transparent 1px, transparent 4px)',
      }}
    >
      {/* Screen 1: Full-Viewport Animated Save-The-Date Cover */}
      <section className="relative flex min-h-screen snap-start flex-col justify-between overflow-hidden border-b border-[#26221E]/12 bg-[#F7F3EC]">
        {/* Background Mandala Paper Motif matching screenshot */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/design-materials/sand/template-bg.avif"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />

        {isPreviewMode && (
          <div className="relative z-20 bg-[#9C5A3C] px-4 py-2 text-center text-[11px] font-medium uppercase tracking-[0.22em] text-[#F7F3EC]">
            Preview Mode • Watermarked Stationery Draft
          </div>
        )}

        {/* Top Stationery Controls Bar */}
        <header className="relative z-20 mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 px-6 pt-6 text-xs">
          <span className="font-medium uppercase tracking-[0.26em] text-[#8A6D4B]">
            {locale === 'hi' ? '॥ शुभ विवाह निमंत्रण ॥' : 'Shubh Vivah'}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReplayEnvelope}
              className="inline-flex items-center gap-1 rounded-full border border-[#8A6D4B]/35 bg-[#EFE8DC]/80 px-2.5 py-1 text-[11px] font-medium text-[#8A6D4B] transition hover:text-[#9C5A3C]"
            >
              <RotateCcw className="h-3 w-3" /> Envelope
            </button>

            {invitation.language === LanguageCode.BOTH && (
              <div className="inline-flex overflow-hidden rounded-full border border-[#8A6D4B]/40 bg-[#EFE8DC]/80">
                <button
                  type="button"
                  onClick={() => setLocale('en')}
                  className={`px-3 py-1 text-[11px] font-medium transition-colors ${
                    locale === 'en' ? 'bg-[#9C5A3C] text-[#F7F3EC]' : 'text-[#26221E]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLocale('hi')}
                  className={`px-3 py-1 text-[11px] font-medium transition-colors ${
                    locale === 'hi' ? 'bg-[#9C5A3C] text-[#F7F3EC]' : 'text-[#26221E]'
                  }`}
                >
                  हिन्दी
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Centered Staggered Animated Save-The-Date Typography (First View After Envelope) */}
        <div className="relative z-10 mx-auto flex max-w-4xl flex-1 flex-col items-center justify-center px-6 py-12 text-center sm:px-12">
          {heroPhotoUrl && (
            <div className="animate-sand-text-1 mb-6 h-32 w-28 overflow-hidden rounded-t-full rounded-b-xl border border-[#8A6D4B]/45 bg-[#EFE8DC] p-1 shadow-md sm:h-40 sm:w-32">
              <div
                role="img"
                aria-label={`${brideName} & ${groomName}`}
                className="h-full w-full rounded-t-full rounded-b-lg bg-cover bg-center"
                style={{ backgroundImage: `url('${heroPhotoUrl}')` }}
              />
            </div>
          )}

          <p className="animate-sand-text-1 text-[11px] font-semibold uppercase tracking-[0.35em] text-[#9C5A3C] sm:text-xs">
            {locale === 'hi' ? 'तिथि सुरक्षित रखें • शुभ आमंत्रण' : 'SAVE THE DATE'}
          </p>

          <p className="animate-sand-text-2 mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#8A6D4B] sm:text-base">
            {locale === 'hi'
              ? raw.welcomeLineHi ||
                'ईश्वर की असीम अनुकंपा एवं बड़ों के आशीर्वाद से, सपरिवार पधारने का स्नेहभरा आमंत्रण।'
              : raw.welcomeLineEn ||
                'With grateful hearts and the blessings of our families, we invite you to celebrate the union of'}
          </p>

          <h1 className="animate-sand-text-3 mt-7 font-display text-5xl font-normal leading-[1.12] tracking-tight text-[#26221E] sm:text-7xl">
            {brideName}
            <span className="mx-3 inline-block font-display text-4xl italic text-[#9C5A3C] sm:text-6xl">
              &amp;
            </span>
            {groomName}
          </h1>

          <div className="animate-sand-line mx-auto my-8 h-px w-28 origin-center bg-[#8A6D4B]/55" />

          <div className="animate-sand-text-4 space-y-2">
            <p className="font-display text-2xl text-[#26221E] sm:text-3xl">{weddingDateSummary}</p>
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#8A6D4B] sm:text-sm">
              {cityVenueSummary}
            </p>
          </div>
        </div>

        {/* Smooth Scroll Trigger Footer of First Page */}
        <div className="animate-sand-text-5 relative z-10 pb-8 text-center">
          <button
            type="button"
            onClick={() => handleScrollToSection('sand-story-section')}
            className="animate-sand-float inline-flex flex-col items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.24em] text-[#8A6D4B] transition hover:text-[#9C5A3C]"
          >
            <span>{locale === 'hi' ? 'आगे देखने के लिए स्क्रॉल करें' : 'Scroll to View Details'}</span>
            <ArrowDown className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Container for Smoothly Scrolled Inner Editorial Sections */}
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <article className="overflow-hidden rounded-2xl border border-[#8A6D4B]/25 bg-[#F7F3EC] shadow-[0_12px_40px_rgba(38,34,30,0.06)]">
          {/* 2. Couple & Family Story */}
          <ScrollRevealSection
            id="sand-story-section"
            className="border-b border-[#26221E]/12 bg-[#EFE8DC]/55 px-6 py-16 sm:px-12"
          >
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9C5A3C]">
                {locale === 'hi' ? 'हमारी कहानी एवं परिवार' : 'Couple & Family Story'}
              </p>
              <h2 className="mt-2 font-display text-3xl font-normal text-[#26221E] sm:text-4xl">
                {locale === 'hi' ? 'दो परिवार, एक स्नेहिल बंधन' : 'Two Families, One Story'}
              </h2>
              <p className="mt-5 text-sm leading-7 text-[#26221E]/85">
                {raw.storyNarrative ||
                  raw.coupleQuote ||
                  'What began as an unhurried conversation over filter coffee in Jaipur grew into four years of shared journeys, quiet Sunday mornings, and a deep love for family traditions. Surrounded by those who shaped our lives, we look forward to welcoming you by the tranquil lakes of Udaipur.'}
              </p>

              <div className="mt-9 grid gap-4 text-center sm:grid-cols-2">
                <div className="rounded-xl border border-[#8A6D4B]/25 bg-[#F7F3EC] p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8A6D4B]">
                    {locale === 'hi' ? 'वधू परिवार' : "Bride's Family"}
                  </p>
                  <p className="mt-2 font-display text-lg text-[#26221E]">{brideParents}</p>
                </div>
                <div className="rounded-xl border border-[#8A6D4B]/25 bg-[#F7F3EC] p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8A6D4B]">
                    {locale === 'hi' ? 'वर परिवार' : "Groom's Family"}
                  </p>
                  <p className="mt-2 font-display text-lg text-[#26221E]">{groomParents}</p>
                </div>
              </div>

              {(storyPhotoUrl || galleryImages.length > 0) && (
                <div className="mt-8 space-y-4">
                  {storyPhotoUrl && (
                    <div className="overflow-hidden rounded-xl border border-[#8A6D4B]/30 bg-[#F7F3EC] p-1.5">
                      <div
                        role="img"
                        aria-label={`${brideName} and ${groomName} story`}
                        className="h-56 w-full rounded-lg bg-cover bg-center sm:h-72"
                        style={{ backgroundImage: `url('${storyPhotoUrl}')` }}
                      />
                    </div>
                  )}
                  {galleryImages.length > 0 && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {galleryImages.map((imgUrl, idx) => (
                        <div
                          key={`${imgUrl}-${idx}`}
                          className="overflow-hidden rounded-xl border border-[#8A6D4B]/25 bg-[#F7F3EC] p-1"
                        >
                          <div
                            role="img"
                            aria-label={`Gallery photo ${idx + 1}`}
                            className="h-44 w-full rounded-lg bg-cover bg-center"
                            style={{ backgroundImage: `url('${imgUrl}')` }}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </ScrollRevealSection>

          {/* 3. Event Schedule Cards/Rows */}
          <ScrollRevealSection
            id="sand-events-section"
            className="border-b border-[#26221E]/12 px-6 py-16 sm:px-12"
          >
            <div className="mb-8 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9C5A3C]">
                {locale === 'hi' ? 'समारोह कार्यक्रम' : 'Wedding Itinerary'}
              </p>
              <h2 className="mt-2 font-display text-3xl font-normal text-[#26221E] sm:text-4xl">
                {locale === 'hi' ? 'मांगलिक कार्यक्रम सूची' : 'Ceremonies & Celebrations'}
              </h2>
            </div>

            <div className="divide-y divide-[#26221E]/12 rounded-xl border border-[#8A6D4B]/25 bg-[#EFE8DC]/40">
              {events.map((ev, index) => (
                <div
                  key={`${ev.eventName ?? 'ceremony'}-${index}`}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8A6D4B]">
                        0{index + 1}
                      </span>
                      <h3 className="font-display text-xl font-normal text-[#26221E]">
                        {ev.eventName || `Ceremony ${index + 1}`}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#26221E]/75">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#9C5A3C]" />
                        {ev.eventDate}
                      </span>
                      {ev.eventTime && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-[#9C5A3C]" />
                          {ev.eventTime}
                        </span>
                      )}
                    </div>

                    {ev.venueAddress && (
                      <p className="inline-flex items-start gap-1.5 text-xs text-[#26221E]/80">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8A6D4B]" />
                        <span>{ev.venueAddress}</span>
                      </p>
                    )}
                  </div>

                  {ev.dressCode && (
                    <div className="shrink-0 sm:text-right">
                      <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8A6D4B]">
                        Dress Code
                      </span>
                      <span className="mt-1 inline-block rounded-full border border-[#9C5A3C]/30 bg-[#F7F3EC] px-3 py-1 text-xs font-medium text-[#9C5A3C]">
                        {ev.dressCode}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ScrollRevealSection>

          {/* 4. Venue & Travel Details */}
          <ScrollRevealSection
            id="sand-travel-section"
            className="border-b border-[#26221E]/12 bg-[#EFE8DC]/55 px-6 py-16 sm:px-12"
          >
            <div className="mb-8 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9C5A3C]">
                {locale === 'hi' ? 'स्थान एवं यात्रा विवरण' : 'Venue & Travel'}
              </p>
              <h2 className="mt-2 font-display text-3xl font-normal text-[#26221E] sm:text-4xl">
                {locale === 'hi' ? 'पधारने का मार्ग एवं आवास' : 'Getting Here & Stay'}
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col justify-between rounded-xl border border-[#8A6D4B]/25 bg-[#F7F3EC] p-6">
                <div className="space-y-2">
                  <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8A6D4B]">
                    <MapPin className="h-3.5 w-3.5 text-[#9C5A3C]" /> Primary Venue
                  </p>
                  <h3 className="font-display text-xl text-[#26221E]">{cityVenueSummary}</h3>
                  <p className="text-xs leading-relaxed text-[#26221E]/75">
                    Haridasji Ki Magri, Mulla Talai, Udaipur, Rajasthan 313001. Valet parking and
                    lake jetty transfers are arranged for all wedding guests.
                  </p>
                </div>

                {isSafeHttpUrl(primaryMapUrl) && (
                  <a
                    href={primaryMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg border border-[#9C5A3C] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#9C5A3C] transition hover:bg-[#9C5A3C] hover:text-[#F7F3EC]"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    {locale === 'hi' ? 'लोकेशन मैप खोलें' : 'Open Map & Directions'}
                  </a>
                )}
              </div>

              <div className="space-y-4 rounded-xl border border-[#8A6D4B]/25 bg-[#F7F3EC] p-6">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8A6D4B]">
                    <Plane className="h-3.5 w-3.5 text-[#9C5A3C]" /> Arrivals & Transfers
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#26221E]/80">
                    {raw.travelAirportNote ||
                      'Maharana Pratap Airport (UDR) is 40 minutes from the venue; Udaipur City Railway Station is 15 minutes away. Dedicated chauffeur cars await confirmed arrivals.'}
                  </p>
                </div>
                <div className="h-px bg-[#26221E]/10" />
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8A6D4B]">
                    <Sparkles className="h-3.5 w-3.5 text-[#9C5A3C]" /> Hospitality & Stay
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#26221E]/80">
                    {raw.travelStayNote ||
                      'Guest rooms are reserved from 17th Dec noon check-in through 19th Dec afternoon. Early winter mornings are crisp—please carry a light shawl for lakeside evenings.'}
                  </p>
                </div>
              </div>
            </div>
          </ScrollRevealSection>

          {/* 5. RSVP & Guest Notes */}
          <ScrollRevealSection id="sand-rsvp-section" className="px-6 py-16 sm:px-12">
            <div className="mx-auto max-w-xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9C5A3C]">
                {locale === 'hi' ? 'स्वागताकांक्षी एवं विनीत' : 'R.S.V.P. & Guest Notes'}
              </p>
              <h2 className="mt-2 font-display text-3xl font-normal text-[#26221E] sm:text-4xl">
                {locale === 'hi' ? 'अपनी उपस्थिति की पुष्टि करें' : `Kindly Reply by ${rsvpDeadline}`}
              </h2>
              <p className="mt-2 text-xs text-[#8A6D4B]">Hosted with warmth by {rsvpHosts}</p>

              {rsvpSubmitted ? (
                <div className="mt-6 space-y-3 rounded-xl border border-[#8A6D4B]/35 bg-[#EFE8DC] p-6 text-center">
                  <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#9C5A3C] text-[#F7F3EC]">
                    <Check className="h-5 w-5" />
                  </div>
                  <p className="font-display text-xl text-[#26221E]">
                    {attendance === 'accept'
                      ? `We look forward to celebrating with you${guestName ? `, ${guestName}` : ''}!`
                      : `Thank you for letting us know${guestName ? `, ${guestName}` : ''}.`}
                  </p>
                  <p className="text-xs text-[#26221E]/75">
                    Preview State:{' '}
                    {attendance === 'accept'
                      ? `Attending (${guestCount} guest(s))`
                      : 'Unable to attend'}
                    {guestNote ? ` · Note: "${guestNote}"` : ''}
                  </p>
                  <button
                    type="button"
                    onClick={() => setRsvpSubmitted(false)}
                    className="text-xs font-medium text-[#9C5A3C] underline"
                  >
                    Edit RSVP Response
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleRsvpSubmit}
                  className="mt-6 space-y-4 rounded-xl border border-[#8A6D4B]/30 bg-[#EFE8DC]/60 p-6 text-left"
                >
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAttendance('accept')}
                      className={`rounded-lg border px-3 py-2.5 text-xs font-medium transition ${
                        attendance === 'accept'
                          ? 'border-[#9C5A3C] bg-[#9C5A3C] text-[#F7F3EC]'
                          : 'border-[#8A6D4B]/30 bg-[#F7F3EC] text-[#26221E]'
                      }`}
                    >
                      Joyfully Accepts
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance('decline')}
                      className={`rounded-lg border px-3 py-2.5 text-xs font-medium transition ${
                        attendance === 'decline'
                          ? 'border-[#26221E] bg-[#26221E] text-[#F7F3EC]'
                          : 'border-[#8A6D4B]/30 bg-[#F7F3EC] text-[#26221E]'
                      }`}
                    >
                      Regretfully Declines
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[#8A6D4B]">
                        Guest / Family Name
                      </label>
                      <input
                        type="text"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="e.g. Dr. Vikram & Meera Joshi"
                        className="w-full rounded-lg border border-[#8A6D4B]/30 bg-[#F7F3EC] px-3 py-2 text-xs text-[#26221E] placeholder:text-[#26221E]/40 focus:border-[#9C5A3C] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[#8A6D4B]">
                        Guests
                      </label>
                      <select
                        value={guestCount}
                        onChange={(e) => setGuestCount(e.target.value)}
                        disabled={attendance === 'decline'}
                        className="w-full rounded-lg border border-[#8A6D4B]/30 bg-[#F7F3EC] px-3 py-2 text-xs text-[#26221E] disabled:opacity-50"
                      >
                        <option value="1">1 Guest</option>
                        <option value="2">2 Guests</option>
                        <option value="3">3 Guests</option>
                        <option value="4">4 Guests</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-[#8A6D4B]">
                      Travel Arrival or Dietary Notes (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={guestNote}
                      onChange={(e) => setGuestNote(e.target.value)}
                      placeholder="Flight/train arrival time, Jain/vegan meal note, or wishes for the couple…"
                      className="w-full rounded-lg border border-[#8A6D4B]/30 bg-[#F7F3EC] px-3 py-2 text-xs text-[#26221E] placeholder:text-[#26221E]/40 focus:border-[#9C5A3C] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#9C5A3C] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#F7F3EC] transition hover:bg-[#844A30]"
                  >
                    Confirm R.S.V.P.
                  </button>
                </form>
              )}
            </div>
          </ScrollRevealSection>
        </article>
      </div>
    </div>
  );
}
