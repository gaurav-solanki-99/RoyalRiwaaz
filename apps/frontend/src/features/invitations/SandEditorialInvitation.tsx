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
  Volume2,
  VolumeX,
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

/** Ornamental Rajasthani Mewar scalloped arch header divider. */
function MewarArchDivider({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 34"
      fill="none"
      aria-hidden="true"
      className={`mx-auto h-7 w-56 text-[#8A6D4B] ${className}`}
    >
      <path
        d="M8 24H92C102 24 108 16 116 11C124 6 132 4 140 2C148 4 156 6 164 11C172 16 178 24 188 24H272"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <path
        d="M112 24C120 18 128 12 140 9C152 12 160 18 168 24"
        stroke="#9C5A3C"
        strokeWidth="1.1"
        strokeOpacity="0.7"
      />
      <circle cx="140" cy="18" r="3" fill="#9C5A3C" fillOpacity="0.85" />
      <circle cx="102" cy="24" r="1.8" fill="currentColor" fillOpacity="0.65" />
      <circle cx="178" cy="24" r="1.8" fill="currentColor" fillOpacity="0.65" />
    </svg>
  );
}

/** Architectural silhouette of Udaipur City Palace domes & Lake Pichola ripples. */
function UdaipurPalaceSkylineMotif() {
  return (
    <svg
      viewBox="0 0 360 72"
      fill="none"
      aria-hidden="true"
      className="mx-auto mb-3 h-14 w-72 text-[#8A6D4B]"
    >
      <path
        d="M32 52H74V36L82 28L90 36V52H112V30C112 24 118 20 124 20C130 20 136 24 136 30V52H154V24L168 12L180 4L192 12L206 24V52H224V30C224 24 230 20 236 20C242 20 248 24 248 30V52H270V36L278 28L286 36V52H328"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeOpacity="0.65"
        strokeLinejoin="round"
      />
      <path d="M180 4V0M82 28V24M278 28V24" stroke="#9C5A3C" strokeWidth="1.2" />
      <path
        d="M168 52V38C168 33 173 29 180 29C187 29 192 33 192 38V52"
        stroke="#9C5A3C"
        strokeWidth="1.15"
        strokeOpacity="0.75"
      />
      <path
        d="M18 59H342M54 64H306M98 69H262"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.4"
        strokeLinecap="round"
      />
    </svg>
  );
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
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);

  // Interactive RSVP preview state
  const [attendance, setAttendance] = useState<'accept' | 'decline'>('accept');
  const [guestCount, setGuestCount] = useState('2');
  const [guestName, setGuestName] = useState('');
  const [guestNote, setGuestNote] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
      if (audioEl) {
        audioEl.pause();
      }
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

  const startMusic = () => {
    const audioEl = audioRef.current;
    if (!audioEl) return;
    audioEl.volume = 0.65;
    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => setMusicPlaying(true))
        .catch(() => setMusicPlaying(false));
    } else {
      setMusicPlaying(true);
    }
  };

  const toggleMusic = () => {
    const audioEl = audioRef.current;
    if (!audioEl) return;
    if (musicPlaying && !audioEl.paused) {
      audioEl.pause();
      setMusicPlaying(false);
    } else {
      startMusic();
    }
  };

  const handleOpenEnvelope = () => {
    if (phase !== 'closed') return;
    startMusic();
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

  const audioElement = (
    <audio ref={audioRef} src="/design-materials/sand/wedding-theme.mp3" loop preload="auto" />
  );

  // ============================================================================
  // Stage 1 & 2: Closed Luxury Mandala Envelope + Animated Opening Transition
  // ============================================================================
  if (phase !== 'opened') {
    const isOpening = phase === 'opening';

    return (
      <>
        {audioElement}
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

        {/* 3D Perspective Envelope Stage flanked by Udaipur Turahi Heralds */}
        <div className="relative mx-auto flex w-full max-w-4xl items-center justify-center gap-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/design-materials/sand/turahi-right.png"
            alt="Rajasthani Turahi herald"
            className={`hidden h-56 w-auto select-none object-contain transition-all duration-700 md:block ${
              isOpening ? '-translate-x-4 opacity-0' : 'opacity-90'
            }`}
          />

          <div
            className={`relative w-full max-w-[390px] transition-all duration-700 ${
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

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/design-materials/sand/turahi-left.png"
            alt="Rajasthani Turahi herald"
            className={`hidden h-56 w-auto select-none object-contain transition-all duration-700 md:block ${
              isOpening ? 'translate-x-4 opacity-0' : 'opacity-90'
            }`}
          />
        </div>
        </div>
      </>
    );
  }

  // ============================================================================
  // Stage 3: Full-Viewport Save-The-Date First Screen + Smooth Scroll Sections
  // ============================================================================
  return (
    <>
      {audioElement}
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
        {/* Looping Background Video behind Couple Names */}
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/design-materials/sand/template-bg.avif"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        >
          <source src="/design-materials/sand/first-page-bg.mp4" type="video/mp4" />
        </video>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(247,243,236,0.74)_18%,rgba(247,243,236,0.42)_100%)]"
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
              onClick={toggleMusic}
              aria-label={musicPlaying ? 'Pause wedding music' : 'Play wedding music'}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                musicPlaying
                  ? 'border-[#8B3E23]/45 bg-[#8B3E23] text-[#FAF6EE]'
                  : 'border-[#8A6D4B]/35 bg-[#EFE8DC]/85 text-[#8A6D4B] hover:text-[#8B3E23]'
              }`}
            >
              {musicPlaying ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{musicPlaying ? 'Music On' : 'Play Music'}</span>
            </button>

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

        {/* Centered Staggered Animated Save-The-Date inside Udaipur Jharokha Arch */}
        <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-8 text-center">
          <div className="w-full rounded-t-[150px] rounded-b-3xl border border-[#8A6D4B]/35 bg-[#F7F3EC]/58 px-6 py-10 shadow-[0_18px_50px_rgba(38,34,30,0.08)] backdrop-blur-[2px] sm:px-12 sm:py-12">
            <MewarArchDivider className="animate-sand-text-1 mb-3" />

            {heroPhotoUrl && (
              <div className="animate-sand-text-1 mx-auto mb-5 h-32 w-28 overflow-hidden rounded-t-full rounded-b-xl border border-[#8A6D4B]/45 bg-[#EFE8DC] p-1 shadow-md sm:h-40 sm:w-32">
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

            <p className="animate-sand-text-2 mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#6E563A] sm:text-base">
              {locale === 'hi'
                ? raw.welcomeLineHi ||
                  'ईश्वर की असीम अनुकंपा एवं बड़ों के आशीर्वाद से, सपरिवार पधारने का स्नेहभरा आमंत्रण।'
                : raw.welcomeLineEn ||
                  'With grateful hearts and the blessings of our families, we invite you to celebrate the union of'}
            </p>

            <h1 className="animate-sand-text-3 mt-6 font-display text-5xl font-normal leading-[1.12] tracking-tight text-[#26221E] sm:text-7xl">
              {brideName}
              <span className="mx-3 inline-block font-display text-4xl italic text-[#9C5A3C] sm:text-6xl">
                &amp;
              </span>
              {groomName}
            </h1>

            <div className="animate-sand-line mx-auto my-7 h-px w-28 origin-center bg-[#8A6D4B]/60" />

            <div className="animate-sand-text-4 space-y-2">
              <p className="font-display text-2xl text-[#26221E] sm:text-3xl">
                {weddingDateSummary}
              </p>
              <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#8A6D4B] sm:text-sm">
                {cityVenueSummary}
              </p>
            </div>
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

      {/* Scrolled Udaipur Editorial Container with Sticky Background Video */}
      <div className="relative overflow-x-clip">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="sticky top-0 h-screen w-full overflow-hidden">
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster="/design-materials/sand/template-bg.avif"
              className="h-full w-full object-cover"
            >
              <source src="/design-materials/sand/scroll-sections-bg.mp4" type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-[#F7F3EC]/45" />
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <article className="overflow-hidden rounded-2xl border border-[#8A6D4B]/45 bg-[#FAF6EE]/92 shadow-[0_24px_64px_rgba(38,34,30,0.16)] backdrop-blur-[4px]">
            {/* 2. Couple & Family Story — Heralded by Royal Turahi Players */}
            <ScrollRevealSection
              id="sand-story-section"
              className="relative border-b border-[#8A6D4B]/20 bg-gradient-to-b from-[#EFE7D8]/80 to-[#FAF6EE]/90 px-6 py-16 sm:px-12"
            >
            <div className="mx-auto max-w-2xl text-center">
              <div className="flex items-center justify-center gap-4 sm:gap-8">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/design-materials/sand/turahi-right.png"
                  alt="Udaipur Turahi horn player"
                  className="h-24 w-auto select-none object-contain sm:h-32"
                />
                <div>
                  <MewarArchDivider className="mb-1" />
                  <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#8B3E23]">
                    {locale === 'hi' ? 'हमारी कहानी एवं परिवार' : 'Couple & Family Story'}
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-semibold text-[#1E1915] sm:text-5xl">
                    {locale === 'hi' ? 'दो परिवार, एक स्नेहिल बंधन' : 'Two Families, One Story'}
                  </h2>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/design-materials/sand/turahi-left.png"
                  alt="Udaipur Turahi horn player"
                  className="h-24 w-auto select-none object-contain sm:h-32"
                />
              </div>

              <p className="mt-6 text-base leading-8 text-[#2B231D] sm:text-lg">
                {raw.storyNarrative ||
                  raw.coupleQuote ||
                  'What began as an unhurried conversation over filter coffee in Jaipur grew into four years of shared journeys, quiet Sunday mornings, and a deep love for family traditions. Surrounded by those who shaped our lives, we look forward to welcoming you by the tranquil lakes of Udaipur.'}
              </p>

              <div className="mt-9 grid gap-4 text-center sm:grid-cols-2">
                <div className="rounded-t-2xl rounded-b-xl border border-[#8A6D4B]/35 border-t-2 border-t-[#8B3E23] bg-[#FFFDF9]/95 p-6 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#8B3E23]">
                    {locale === 'hi' ? 'वधू परिवार' : "Bride's Family"}
                  </p>
                  <p className="mt-2 font-display text-xl font-semibold text-[#1E1915] sm:text-2xl">
                    {brideParents}
                  </p>
                </div>
                <div className="rounded-t-2xl rounded-b-xl border border-[#8A6D4B]/35 border-t-2 border-t-[#8B3E23] bg-[#FFFDF9]/95 p-6 shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#8B3E23]">
                    {locale === 'hi' ? 'वर परिवार' : "Groom's Family"}
                  </p>
                  <p className="mt-2 font-display text-xl font-semibold text-[#1E1915] sm:text-2xl">
                    {groomParents}
                  </p>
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

          {/* 3. Event Schedule Cards — Celebratory Udaipur Dhol Theme */}
          <ScrollRevealSection
            id="sand-events-section"
            className="border-b border-[#8A6D4B]/20 px-6 py-16 sm:px-12"
          >
            <div className="mb-10 flex flex-col items-center justify-center gap-4 text-center sm:flex-row sm:gap-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/design-materials/sand/dhol-player.png"
                alt="Rajasthani Dhol celebration"
                className="h-28 w-auto select-none object-contain sm:h-36"
              />
              <div>
                <MewarArchDivider className="mb-1" />
                <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#8B3E23]">
                  {locale === 'hi' ? 'समारोह कार्यक्रम' : 'Royal Udaipur Itinerary'}
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[#1E1915] sm:text-5xl">
                  {locale === 'hi' ? 'मांगलिक कार्यक्रम सूची' : 'Ceremonies & Celebrations'}
                </h2>
              </div>
            </div>

            <div className="space-y-4">
              {events.map((ev, index) => (
                <div
                  key={`${ev.eventName ?? 'ceremony'}-${index}`}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[#8A6D4B]/40 bg-[#FFFDF9]/95 p-5 shadow-sm transition hover:border-[#8B3E23]/60 hover:shadow-md sm:flex-row sm:items-center sm:p-6"
                >
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#8B3E23] font-display text-base font-semibold text-[#FAF6EE] shadow-sm">
                      0{index + 1}
                    </span>
                    <div className="space-y-1.5">
                      <h3 className="font-display text-2xl font-semibold text-[#1E1915] sm:text-[1.65rem]">
                        {ev.eventName || `Ceremony ${index + 1}`}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-medium text-[#2E251F] sm:text-[15px]">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-[#8B3E23]" />
                          {ev.eventDate}
                        </span>
                        {ev.eventTime && (
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-[#8B3E23]" />
                            {ev.eventTime}
                          </span>
                        )}
                      </div>

                      {ev.venueAddress && (
                        <p className="inline-flex items-start gap-1.5 text-sm text-[#3A2F27] sm:text-[15px]">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#6B502F]" />
                          <span>{ev.venueAddress}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                    {ev.dressCode && (
                      <div className="sm:text-right">
                        <span className="block text-[11px] font-bold uppercase tracking-[0.2em] text-[#6B502F]">
                          Dress Code
                        </span>
                        <span className="mt-1 inline-block rounded-full border border-[#8B3E23]/40 bg-[#8B3E23]/10 px-3.5 py-1.5 text-xs font-semibold text-[#7A3219] sm:text-sm">
                          {ev.dressCode}
                        </span>
                      </div>
                    )}
                    {isSafeHttpUrl(ev.mapsUrl) && (
                      <a
                        href={ev.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B3E23] hover:underline"
                      >
                        <Navigation className="h-3.5 w-3.5" /> Venue Map
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollRevealSection>

          {/* 4. Venue & Travel Details — Udaipur Palace & Lake Pichola Skyline */}
          <ScrollRevealSection
            id="sand-travel-section"
            className="border-b border-[#8A6D4B]/20 bg-gradient-to-b from-[#EFE7D8]/80 to-[#FAF6EE]/90 px-6 py-16 sm:px-12"
          >
            <div className="mb-9 text-center">
              <UdaipurPalaceSkylineMotif />
              <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#8B3E23]">
                {locale === 'hi' ? 'उदयपुर स्थान एवं यात्रा विवरण' : 'The City of Lakes • Venue & Travel'}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#1E1915] sm:text-5xl">
                {locale === 'hi' ? 'पधारने का मार्ग एवं आवास' : 'Getting Here & Stay'}
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col justify-between rounded-t-3xl rounded-b-xl border border-[#8A6D4B]/35 border-t-2 border-t-[#8B3E23] bg-[#FFFDF9]/95 p-6 shadow-sm">
                <div className="space-y-2.5">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#8B3E23]">
                    <MapPin className="h-4 w-4 text-[#8B3E23]" /> Royal Palace Venue
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#1E1915]">
                    {cityVenueSummary}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#2E251F]">
                    Haridasji Ki Magri, Lake Pichola, Udaipur, Rajasthan 313001. Valet parking and
                    royal lake jetty transfers are arranged for all wedding guests.
                  </p>
                </div>

                {isSafeHttpUrl(primaryMapUrl) && (
                  <a
                    href={primaryMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg border border-[#8B3E23] bg-[#8B3E23] px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF6EE] transition hover:bg-[#702F19]"
                  >
                    <Navigation className="h-4 w-4" />
                    {locale === 'hi' ? 'लोकेशन मैप खोलें' : 'Open Map & Directions'}
                  </a>
                )}
              </div>

              <div className="space-y-5 rounded-t-3xl rounded-b-xl border border-[#8A6D4B]/35 border-t-2 border-t-[#6B502F] bg-[#FFFDF9]/95 p-6 shadow-sm">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#8B3E23]">
                    <Plane className="h-4 w-4 text-[#8B3E23]" /> Arrivals & Transfers
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#2E251F]">
                    {raw.travelAirportNote ||
                      'Maharana Pratap Airport (UDR) is 40 minutes from the venue; Udaipur City Railway Station is 15 minutes away. Dedicated chauffeur cars await confirmed arrivals.'}
                  </p>
                </div>
                <div className="h-px bg-[#8A6D4B]/25" />
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#8B3E23]">
                    <Sparkles className="h-4 w-4 text-[#8B3E23]" /> Hospitality & Stay
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#2E251F]">
                    {raw.travelStayNote ||
                      'Guest rooms are reserved from 17th Dec noon check-in through 19th Dec afternoon. Early winter mornings are crisp—please carry a light shawl for lakeside evenings.'}
                  </p>
                </div>
              </div>
            </div>
          </ScrollRevealSection>

          {/* 5. RSVP & Guest Notes — Royal Udaipur Hospitality Blessing */}
          <ScrollRevealSection id="sand-rsvp-section" className="px-6 py-16 sm:px-12">
            <div className="mx-auto max-w-xl text-center">
              <MewarArchDivider className="mb-2" />
              <p className="text-xs font-bold uppercase tracking-[0.26em] text-[#8B3E23]">
                {locale === 'hi' ? 'स्वागताकांक्षी एवं विनीत' : 'R.S.V.P. & Guest Notes'}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#1E1915] sm:text-5xl">
                {locale === 'hi' ? 'अपनी उपस्थिति की पुष्टि करें' : `Kindly Reply by ${rsvpDeadline}`}
              </h2>
              <p className="mt-2.5 text-sm font-medium text-[#6B502F]">
                Hosted with warmth by {rsvpHosts}
              </p>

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
                  className="mt-6 space-y-4 rounded-xl border border-[#8A6D4B]/35 bg-[#FFFDF9]/95 p-6 text-left shadow-sm"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setAttendance('accept')}
                      className={`rounded-lg border px-3 py-3 text-sm font-semibold transition ${
                        attendance === 'accept'
                          ? 'border-[#8B3E23] bg-[#8B3E23] text-[#FAF6EE]'
                          : 'border-[#8A6D4B]/35 bg-[#FAF6EE] text-[#1E1915]'
                      }`}
                    >
                      Joyfully Accepts
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendance('decline')}
                      className={`rounded-lg border px-3 py-3 text-sm font-semibold transition ${
                        attendance === 'decline'
                          ? 'border-[#1E1915] bg-[#1E1915] text-[#FAF6EE]'
                          : 'border-[#8A6D4B]/35 bg-[#FAF6EE] text-[#1E1915]'
                      }`}
                    >
                      Regretfully Declines
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#6B502F]">
                        Guest / Family Name
                      </label>
                      <input
                        type="text"
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="e.g. Dr. Vikram & Meera Joshi"
                        className="w-full rounded-lg border border-[#8A6D4B]/35 bg-[#FAF6EE] px-3 py-2.5 text-sm text-[#1E1915] placeholder:text-[#6B502F]/50 focus:border-[#8B3E23] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#6B502F]">
                        Guests
                      </label>
                      <select
                        value={guestCount}
                        onChange={(e) => setGuestCount(e.target.value)}
                        disabled={attendance === 'decline'}
                        className="w-full rounded-lg border border-[#8A6D4B]/35 bg-[#FAF6EE] px-3 py-2.5 text-sm text-[#1E1915] disabled:opacity-50"
                      >
                        <option value="1">1 Guest</option>
                        <option value="2">2 Guests</option>
                        <option value="3">3 Guests</option>
                        <option value="4">4 Guests</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#6B502F]">
                      Travel Arrival or Dietary Notes (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={guestNote}
                      onChange={(e) => setGuestNote(e.target.value)}
                      placeholder="Flight/train arrival time, Jain/vegan meal note, or wishes for the couple…"
                      className="w-full rounded-lg border border-[#8A6D4B]/35 bg-[#FAF6EE] px-3 py-2.5 text-sm text-[#1E1915] placeholder:text-[#6B502F]/50 focus:border-[#8B3E23] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#8B3E23] px-4 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-[#FAF6EE] transition hover:bg-[#702F19]"
                  >
                    Confirm R.S.V.P.
                  </button>
                </form>
              )}

              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.26em] text-[#6B502F]">
                ॥ शुभम् भवतु ॥ • Warmly Awaited in Udaipur
              </p>
            </div>
          </ScrollRevealSection>
          </article>
        </div>
      </div>
      </div>
    </>
  );
}
