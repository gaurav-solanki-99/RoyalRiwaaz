'use client';

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Calendar,
  Check,
  Clock,
  MapPin,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LanguageCode, type PublicWebInvitationDto } from '@wedding/shared-types';

interface FarmaanEventItem {
  eventName?: string;
  eventDate?: string;
  eventTime?: string;
  venueAddress?: string;
  dressCode?: string;
  mapsUrl?: string | null;
}

interface FarmaanPayload {
  brideName?: string;
  groomName?: string;
  welcomeLineEn?: string;
  welcomeLineHi?: string;
  coupleQuote?: string;
  storyNarrative?: string;
  brideParents?: string;
  groomParents?: string;
  rsvpHosts?: string;
  rsvpDeadline?: string;
  weddingDateSummary?: string;
  weddingTargetDate?: string;
  cityVenueSummary?: string;
  travelAirportNote?: string;
  travelStayNote?: string;
  venueMapsUrl?: string | null;
  heroPhotoUrl?: string;
  storyPhotoUrl?: string;
  galleryImages?: string[];
  events?: FarmaanEventItem[];
}

const DEFAULT_FARMAAN_EVENTS: FarmaanEventItem[] = [
  {
    eventName: 'Mehendi Ceremony',
    eventDate: '20 October 2026',
    eventTime: '4:00 PM onwards',
    venueAddress: 'Radisson Hotel, Mumbai',
    dressCode: 'Shades of Green & Yellow',
  },
  {
    eventName: 'Haldi Ceremony',
    eventDate: '21 October 2026',
    eventTime: '11:00 AM onwards',
    venueAddress: 'Poolside Courtyard, Radisson Hotel',
    dressCode: 'Festive Marigold & Ivory',
  },
  {
    eventName: 'Wedding Ceremony',
    eventDate: '21 October 2026',
    eventTime: '7:00 PM onwards',
    venueAddress: 'Hotel Radisson Blu, Mumbai',
    dressCode: 'Royal Crimson, Ivory & Gold',
    mapsUrl: 'https://maps.google.com/?q=Radisson+Blu+Mumbai',
  },
];

function isSafeHttpUrl(url?: string | null): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeMediaUrl(url?: string | null): url is string {
  if (!url) return false;
  if (url.startsWith('/')) return true;
  if (url.startsWith('data:image/')) return true;
  return isSafeHttpUrl(url);
}

function resolveTargetTimestamp(rawTarget?: string, summary?: string): number {
  if (rawTarget) {
    const ms = Date.parse(rawTarget);
    if (!Number.isNaN(ms)) return ms;
  }
  if (summary) {
    const match = summary.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
    if (match) {
      const parsed = Date.parse(`${match[2]} ${match[1]}, ${match[3]} 19:00:00`);
      if (!Number.isNaN(parsed)) return parsed;
    }
    const direct = Date.parse(summary);
    if (!Number.isNaN(direct)) return direct;
  }
  return Date.parse('October 21, 2027 19:00:00');
}

function computeCountdown(targetMs: number, nowMs: number) {
  const diff = Math.max(0, targetMs - nowMs);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function parseDateParts(summary: string) {
  const m = summary.match(/(\d{1,2})\s+([A-Za-z]+),?\s*(\d{4})/);
  if (m) {
    return { day: m[1] || '21', month: m[2] || 'October', year: m[3] || '2027' };
  }
  return { day: '21', month: 'October', year: '2027' };
}

/** Deterministic golden sparkle/streak dust inspired by the Royal Farmaan welcome cover */
function GoldenSparkleDust() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Upper soft golden bokeh glow */}
      <div
        className="absolute -left-24 -top-16 h-64 w-80 rotate-12 opacity-40 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(212,168,87,0.45) 0%, rgba(168,94,24,0.18) 55%, transparent 80%)',
        }}
      />
      <div
        className="absolute -right-20 top-0 h-56 w-72 -rotate-12 opacity-30 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(235,190,104,0.38) 0%, rgba(140,70,18,0.12) 60%, transparent 80%)',
        }}
      />

      {/* Sweeping golden ember streak along bottom */}
      <div
        className="absolute -bottom-10 -left-16 h-56 w-[135%] rotate-[14deg] opacity-55"
        style={{
          background:
            'linear-gradient(90deg, transparent 5%, rgba(198,136,42,0.12) 25%, rgba(242,196,104,0.34) 55%, rgba(190,118,30,0.22) 82%, transparent 98%)',
          filter: 'blur(18px)',
        }}
      />

      {/* Crisp flying golden streak dashes */}
      {[
        { left: '8%', top: '76%', w: '18px', rot: '22deg', op: '0.65' },
        { left: '16%', top: '84%', w: '24px', rot: '18deg', op: '0.7' },
        { left: '26%', top: '89%', w: '14px', rot: '24deg', op: '0.5' },
        { left: '38%', top: '80%', w: '20px', rot: '20deg', op: '0.55' },
        { left: '49%', top: '88%', w: '28px', rot: '16deg', op: '0.75' },
        { left: '61%', top: '82%', w: '22px', rot: '21deg', op: '0.8' },
        { left: '72%', top: '87%', w: '30px', rot: '19deg', op: '0.85' },
        { left: '81%', top: '91%', w: '20px', rot: '22deg', op: '0.7' },
        { left: '89%', top: '83%', w: '26px', rot: '17deg', op: '0.78' },
        { left: '14%', top: '8%', w: '16px', rot: '24deg', op: '0.35' },
        { left: '78%', top: '10%', w: '22px', rot: '20deg', op: '0.42' },
        { left: '88%', top: '18%', w: '14px', rot: '23deg', op: '0.3' },
        { left: '6%', top: '20%', w: '12px', rot: '18deg', op: '0.28' },
      ].map((s, idx) => (
        <span
          key={`spark-${idx}`}
          className="absolute block h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#F6D383] to-[#C68A2E]"
          style={{
            left: s.left,
            top: s.top,
            width: s.w,
            opacity: Number(s.op),
            transform: `rotate(${s.rot})`,
            boxShadow: '0 0 8px rgba(246,211,131,0.65)',
          }}
        />
      ))}
    </div>
  );
}

export function RoyalFarmaanInvitation({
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
  const [isOpened, setIsOpened] = useState(initialOpened);
  const [openingAnim, setOpeningAnim] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // RSVP form state
  const [attendance, setAttendance] = useState<'accept' | 'decline'>('accept');
  const [guestName, setGuestName] = useState('');
  const [guestNote, setGuestNote] = useState('');
  const [rsvpSent, setRsvpSent] = useState(false);

  const raw = (invitation.webPayload ?? {}) as FarmaanPayload;
  const brideName = raw.brideName || 'Ananya Verma';
  const groomName = raw.groomName || 'Rahul Sharma';
  const brideFirst = brideName.split(' ')[0] || 'Ananya';
  const groomFirst = groomName.split(' ')[0] || 'Rahul';
  const monogram = `${groomFirst.charAt(0)}${brideFirst.charAt(0)}`.toUpperCase();

  const brideParents = raw.brideParents || 'Smt. Sunita & Shri Rajesh Verma';
  const groomParents = raw.groomParents || 'Smt. Kavita & Shri Suresh Sharma';
  const rsvpHosts = raw.rsvpHosts || 'The Sharma & Verma Families';
  const rsvpDeadline = raw.rsvpDeadline || '30 September 2027';
  const weddingDateSummary = raw.weddingDateSummary || '21 October 2027';
  const cityVenueSummary = raw.cityVenueSummary || 'Hotel Radisson Blu, Mumbai';
  const heroPhotoUrl = isSafeMediaUrl(raw.heroPhotoUrl) ? raw.heroPhotoUrl : '';
  const storyPhotoUrl = isSafeMediaUrl(raw.storyPhotoUrl) ? raw.storyPhotoUrl : '';
  const galleryImages = Array.isArray(raw.galleryImages)
    ? raw.galleryImages.filter((u): u is string => isSafeMediaUrl(u))
    : [];
  const events =
    Array.isArray(raw.events) && raw.events.length > 0 ? raw.events : DEFAULT_FARMAAN_EVENTS;
  const primaryMapUrl = isSafeHttpUrl(raw.venueMapsUrl)
    ? raw.venueMapsUrl
    : events.find((e) => isSafeHttpUrl(e.mapsUrl))?.mapsUrl ??
      'https://maps.google.com/?q=Radisson+Blu+Mumbai';

  const targetMs = useMemo(
    () => resolveTargetTimestamp(raw.weddingTargetDate, weddingDateSummary),
    [raw.weddingTargetDate, weddingDateSummary],
  );
  const [nowMs, setNowMs] = useState(() => Date.parse('2026-12-22T00:00:00'));

  useEffect(() => {
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
      if (audioEl) audioEl.pause();
    };
  }, []);

  const countdown = computeCountdown(targetMs, nowMs);
  const dateParts = parseDateParts(weddingDateSummary);
  const primaryTimeText =
    events[events.length - 1]?.eventTime || events[0]?.eventTime || '7 PM ONWARDS';

  const startMusicSafe = () => {
    const audioEl = audioRef.current;
    if (!audioEl) return;
    if (audioEl.paused) {
      audioEl.volume = 0.42;
      const p = audioEl.play();
      if (p && typeof p.then === 'function') {
        p.then(() => setMusicPlaying(true)).catch(() => setMusicPlaying(false));
      } else {
        setMusicPlaying(true);
      }
    }
  };

  const toggleMusic = () => {
    const audioEl = audioRef.current;
    if (!audioEl) return;
    if (audioEl.paused) {
      startMusicSafe();
    } else {
      audioEl.pause();
      setMusicPlaying(false);
    }
  };

  const handleOpenScroll = () => {
    if (openingAnim || isOpened) return;
    startMusicSafe();
    setOpeningAnim(true);
    openTimerRef.current = setTimeout(() => {
      setIsOpened(true);
      setOpeningAnim(false);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 620);
  };

  const handleReplayCover = () => {
    setIsOpened(false);
    setOpeningAnim(false);
  };

  const handleRsvpSubmit = (e: FormEvent) => {
    e.preventDefault();
    setRsvpSent(true);
  };

  // =========================================================================
  // PAGE 1 — WELCOME COVER (ROYAL FARMAAN DARK VELVET + COUPLE & ARCHWAY)
  // =========================================================================
  if (!isOpened) {
    return (
      <div className="relative flex h-screen min-h-[640px] w-full flex-col items-center justify-center overflow-hidden bg-[#060404] px-4 py-6 text-[#E6C57A]">
        <audio ref={audioRef} src="/design-materials/sand/wedding-theme.mp3" loop preload="auto" />

        {/* Looping Faded Background Video */}
        <video
          src="/assets/farmaan/page1-bg.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45"
        />

        {/* Soft Dark Velvet Vignette Fade so Foreground Scroll & Couple Stay Crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(6,4,4,0.28) 0%, rgba(6,4,4,0.72) 65%, rgba(6,4,4,0.92) 100%)',
          }}
        />

        <GoldenSparkleDust />

        {isPreviewMode && (
          <div className="absolute left-4 top-4 z-30 rounded-full border border-[#D4A857]/50 bg-[#1B1011]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6C57A]">
            Preview Mode
          </div>
        )}

        <div
          className={`relative z-10 flex w-full max-w-[500px] flex-col items-center text-center transition-all duration-700 ease-out ${
            openingAnim ? 'scale-105 opacity-0' : 'scale-100 opacity-100'
          }`}
        >
          {/* Top Heading */}
          <p className="font-[family-name:var(--font-display)] text-sm font-medium uppercase tracking-[0.34em] text-[#E8C984] sm:text-base">
            {locale === 'hi' ? 'आप सादर आमंत्रित हैं' : "YOU'RE INVITED"}
          </p>

          {/* Interactive Scroll + Crimson Archway + Large Centered Couple Stage */}
          <button
            type="button"
            onClick={handleOpenScroll}
            aria-label="Open Royal Wedding Invitation"
            className="group relative mt-3 h-[min(66vh,540px)] w-full max-w-[460px] focus:outline-none"
          >
            {/* 1. Rolled Crimson Farmaan Scroll with Gold Knobs & Hanging Tassels (top) */}
            <img
              src="/assets/farmaan/farmaan-scroll.png"
              alt="Rolled crimson royal farmaan scroll with golden knobs and tassels"
              className="pointer-events-none absolute left-1/2 top-0 z-30 w-full -translate-x-1/2 select-none object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.85)] transition-transform duration-500 group-hover:-translate-y-1"
            />

            {/* 2. Carved Crimson Wooden Jharokha Archway (centered directly under scroll) */}
            <img
              src="/assets/farmaan/crimson-arch.png"
              alt="Carved crimson wooden Rajasthani archway"
              className="pointer-events-none absolute left-1/2 top-[15%] z-20 h-[66%] w-auto max-w-[74%] -translate-x-1/2 select-none object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.9)]"
            />

            {/* 3. Uploaded Couple Artwork — Large & Centered Right Inside the Archway */}
            <img
              src="/assets/farmaan/couple-hero.png"
              alt={`${groomName} & ${brideName}`}
              className="pointer-events-none absolute bottom-0 left-1/2 z-30 h-[68%] w-auto max-w-[92%] -translate-x-1/2 select-none object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.92)] transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </button>

          {/* Bottom Trigger CTA */}
          <button
            type="button"
            onClick={handleOpenScroll}
            className="mt-4 inline-flex items-center gap-2 font-[family-name:var(--font-display)] text-sm font-semibold uppercase tracking-[0.3em] text-[#EBD090] transition hover:text-white sm:text-base"
            style={{ textShadow: '0 0 16px rgba(232,201,132,0.5)' }}
          >
            <Sparkles className="h-3.5 w-3.5 animate-pulse text-[#D4A857]" />
            <span>{locale === 'hi' ? 'खोलने के लिए क्लिक करें' : 'CLICK TO OPEN'}</span>
            <Sparkles className="h-3.5 w-3.5 animate-pulse text-[#D4A857]" />
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // OPENED ROYAL FARMAAN SCROLL INVITATION (DARK VELVET + GOLD + CRIMSON)
  // =========================================================================
  const eventThemeColors = [
    {
      bannerBg: 'bg-[#2C3A26]',
      bannerBorder: 'border-[#C9A35E]',
      dot: 'bg-[#8FA677]',
    },
    {
      bannerBg: 'bg-[#E8BA55]',
      bannerBorder: 'border-[#7B161E]',
      textDark: true,
      dot: 'bg-[#D4A857]',
    },
    {
      bannerBg: 'bg-[#6F1921]',
      bannerBorder: 'border-[#D4A857]',
      dot: 'bg-[#C99B3B]',
    },
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#060404] text-[#F4E6C8]">
      <audio ref={audioRef} src="/design-materials/sand/wedding-theme.mp3" loop preload="auto" />

      {/* Fixed Looping Faded Video Behind ALL Scrolled Pages */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <video
          src="/assets/farmaan/page1-bg.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="h-full w-full object-cover opacity-40"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(6,4,4,0.32) 0%, rgba(6,4,4,0.72) 65%, rgba(6,4,4,0.92) 100%)',
          }}
        />
      </div>

      <GoldenSparkleDust />

      {/* Minimal Floating Top Controls */}
      <header className="sticky top-0 z-40 border-b border-[#D4A857]/25 bg-[#080606]/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-2.5">
          <div className="flex items-center gap-2">
            {isPreviewMode && (
              <span className="rounded bg-[#7B161E] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F4E6C8]">
                Preview Mode
              </span>
            )}
            <button
              type="button"
              onClick={handleReplayCover}
              className="inline-flex items-center gap-1 rounded-full border border-[#D4A857]/40 bg-[#181010] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#E6C57A] transition hover:bg-[#261617]"
            >
              <RotateCcw className="h-3 w-3" /> Cover
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={musicPlaying ? 'Mute wedding music' : 'Play wedding music'}
              className="inline-flex items-center gap-1 rounded-full border border-[#D4A857]/40 bg-[#181010] px-3 py-1 text-[11px] font-semibold text-[#E6C57A] transition hover:bg-[#261617]"
            >
              {musicPlaying ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{musicPlaying ? 'Playing' : 'Sound'}</span>
            </button>

            {invitation.language === LanguageCode.BOTH && (
              <div className="inline-flex rounded-full border border-[#D4A857]/40 bg-[#181010] p-0.5 text-[10px] font-semibold">
                <button
                  type="button"
                  onClick={() => setLocale('en')}
                  className={`rounded-full px-2 py-0.5 ${
                    locale === 'en' ? 'bg-[#7B161E] text-[#F4E6C8]' : 'text-[#CBB07A]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLocale('hi')}
                  className={`rounded-full px-2 py-0.5 ${
                    locale === 'hi' ? 'bg-[#7B161E] text-[#F4E6C8]' : 'text-[#CBB07A]'
                  }`}
                >
                  हिन्दी
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-xl px-4 pb-16 pt-10 text-center">
        {/* Announcement Heading */}
        <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.18em] text-[#E6C989] sm:text-sm">
          {locale === 'hi'
            ? raw.welcomeLineHi || 'हम आपको सादर आमंत्रित करते हैं'
            : raw.welcomeLineEn || 'We cordially invite you to the wedding of'}
        </p>

        <h1 className="mt-2 font-[family-name:var(--font-script)] text-5xl font-normal tracking-wide text-[#F3D89A] drop-shadow-[0_4px_16px_rgba(212,168,87,0.3)] sm:text-6xl">
          {groomFirst} <span className="px-1 text-4xl text-[#D4A857] sm:text-5xl">&amp;</span>{' '}
          {brideFirst}
        </h1>

        <p className="mt-1 text-[11px] font-medium tracking-[0.16em] text-[#BFA67A]">
          {groomParents} • {brideParents}
        </p>

        {/* Unrolled Crimson Farmaan Scroll with Tilted Scalloped Couple Photo */}
        <div className="relative mx-auto mt-7 max-w-[420px]">
          <img
            src="/assets/farmaan/farmaan-scroll.png"
            alt="Scroll header"
            className="relative z-20 mx-auto w-full object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)]"
          />
          <div className="relative z-10 mx-auto -my-[13%] w-[70%] border-x-[6px] border-[#C9A057] bg-gradient-to-b from-[#69141B] via-[#7B161E] to-[#560E15] px-5 py-14 shadow-[0_24px_48px_rgba(0,0,0,0.8)]">
            {/* Inner subtle gold vertical braiding lines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1.5 w-[2px] border-l border-dotted border-[#E8C57B]/75"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-1.5 w-[2px] border-r border-dotted border-[#E8C57B]/75"
            />

            {/* Tilted Scalloped Stamp Couple Photo Frame */}
            <div className="mx-auto w-[84%] -rotate-[5deg] rounded-sm border-[6px] border-dashed border-[#4D0B11] bg-[#4D0B11] p-1 shadow-[0_16px_30px_rgba(0,0,0,0.58)] transition-transform duration-500 hover:rotate-0">
              <div className="bg-[#FAF4E8] p-2">
                <img
                  src={
                    heroPhotoUrl && !heroPhotoUrl.endsWith('majestic-palace-venue.jpg')
                      ? heroPhotoUrl
                      : '/assets/farmaan/couple-hero.png'
                  }
                  alt={`${groomName} & ${brideName}`}
                  className="mx-auto aspect-[4/5] w-full bg-[#190A0C] object-cover object-top"
                />
              </div>
            </div>
          </div>
          <img
            src="/assets/farmaan/farmaan-scroll.png"
            alt="Scroll footer"
            className="relative z-20 mx-auto w-full rotate-180 object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)]"
          />
        </div>

        {/* Page 2 Bottom Row: Left (Floral Vinyl + Shehnai CTA) | Right (Wax-Seal Date Card + Gathbandhan) */}
        <div className="mt-14 grid items-stretch gap-6 sm:grid-cols-2">
          {/* LEFT COLUMN */}
          <div className="flex flex-col items-center justify-between gap-7">
            {/* Uploaded Floral Vinyl Player */}
            <button
              type="button"
              onClick={toggleMusic}
              className="group flex flex-col items-center focus:outline-none"
            >
              <img
                src="/assets/farmaan/vinyl-floral.png"
                alt="Floral vinyl record player"
                className={`h-36 w-36 object-contain drop-shadow-[0_12px_26px_rgba(0,0,0,0.8)] transition-transform duration-500 group-hover:scale-105 ${
                  musicPlaying ? 'animate-pulse' : ''
                }`}
              />
              <span className="mt-2 font-[family-name:var(--font-display)] text-sm tracking-[0.14em] text-[#E6C57A]">
                {musicPlaying ? 'Tap to pause' : 'Tap to play'}
              </span>
            </button>

            {/* Scalloped Cream Plaque + Uploaded Shehnai Musician */}
            <div className="relative mt-2 w-full max-w-[235px] pb-3 pl-9">
              <div className="rounded-[26px] border-2 border-[#C89B4F] bg-gradient-to-b from-[#FAF3E3] to-[#EBD8B5] px-4 py-4 text-center shadow-[0_14px_30px_rgba(0,0,0,0.65)]">
                <p className="font-[family-name:var(--font-display)] text-xs font-semibold text-[#5C1A1B]">
                  {locale === 'hi' ? 'विवाह कार्यक्रम विवरण' : 'For Wedding Details'}
                </p>
                <a
                  href="#farmaan-ceremonies"
                  className="mt-2.5 inline-block rounded-full border border-[#8A5A17]/40 bg-gradient-to-b from-[#F4D078] to-[#C88E2B] px-5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#3B180A] shadow-md transition hover:brightness-105"
                >
                  {locale === 'hi' ? 'यहाँ क्लिक करें' : 'CLICK HERE'}
                </a>
              </div>

              {/* Shehnai Musician Seated at Bottom-Left Corner */}
              <img
                src="/assets/farmaan/shehnai-player.png"
                alt="Traditional shehnai musician"
                className="pointer-events-none absolute -bottom-2 -left-3 h-28 w-auto object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.8)]"
              />
            </div>
          </div>

          {/* RIGHT COLUMN: Ornate Lace-Bordered Crimson Date Card + Wax Seal + Gathbandhan */}
          <div className="relative mx-auto flex w-full max-w-[260px] flex-col justify-between overflow-visible rounded-sm border-[3px] border-dotted border-[#D4A857] p-2">
            {/* Wax Seal Monogram Badge overlapping Top-Right Corner */}
            <span
              className="absolute -right-5 -top-5 z-20 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#E6C57A]/70 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-[#F7E0B2] shadow-[0_10px_24px_rgba(0,0,0,0.85)]"
              style={{
                background:
                  'radial-gradient(circle at 32% 30%, #B7262E 0%, #86151C 58%, #4F0A0F 100%)',
              }}
            >
              {monogram}
            </span>

            <div className="relative flex h-full flex-col justify-between overflow-hidden border border-[#D4A857]/65 bg-gradient-to-b from-[#7E1B24] via-[#6D141C] to-[#4A0B11] px-5 pb-16 pt-7 text-center shadow-[0_18px_40px_rgba(0,0,0,0.75)]">
              <div className="text-left">
                <p className="font-[family-name:var(--font-display)] text-5xl font-normal leading-none text-[#F4D9A0]">
                  {dateParts.day}
                </p>
                <p className="-mt-1 ml-6 font-[family-name:var(--font-script)] text-4xl text-[#F7E0B2]">
                  {dateParts.month}
                </p>
                <p className="ml-20 text-sm font-semibold tracking-[0.2em] text-[#E6C57A]">
                  {dateParts.year}
                </p>
              </div>

              <div className="mt-5 space-y-1 text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E6C57A]">
                  {primaryTimeText}
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F5E4C3]">
                  AT {cityVenueSummary}
                </p>
              </div>

              {/* Stylized Golden-Crimson Gathbandhan Knot Ribbon across Bottom */}
              <svg
                viewBox="0 0 240 60"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full"
                aria-hidden="true"
              >
                <path
                  d="M0 10 C 45 20, 75 26, 108 32 C 138 38, 175 44, 240 52 L 240 60 L 0 26 Z"
                  fill="#E8C680"
                  opacity="0.88"
                />
                <path
                  d="M0 18 C 52 25, 84 30, 114 34 C 154 40, 190 42, 240 46 L 240 56 L 0 32 Z"
                  fill="#C48933"
                  opacity="0.7"
                />
                <ellipse cx="112" cy="34" rx="16" ry="11" fill="#8C1B22" stroke="#F0CC82" strokeWidth="2" />
                <path d="M100 32 Q112 22 124 36" fill="none" stroke="#F0CC82" strokeWidth="1.8" />
                <path d="M126 35 C 165 40, 198 48, 240 50" fill="none" stroke="#7A131A" strokeWidth="6" />
              </svg>
            </div>
          </div>
        </div>

        {/* Ceremony Banners (Page 3: Dedicated Mehendi Ceremony + Remaining Events) */}
        <div id="farmaan-ceremonies" className="mt-16 space-y-12 text-left">
          {events.map((ev, idx) => {
            if (idx === 0) {
              const parts = (ev.eventName || 'Mehendi Ceremony').trim().split(/\s+/);
              const mainWord = parts[0] || 'Mehendi';
              const restWords = parts.slice(1).join(' ') || 'Ceremony';
              return (
                <section key={`${ev.eventName ?? 'mehendi'}-0`} className="space-y-8">
                  {/* Tilted Polaroid Hands & Kaleere Frame with Wax Seal + Floral Corner */}
                  <div className="relative mx-auto w-[92%] max-w-[440px]">
                    {/* Top-Right 3D Wax Seal Monogram */}
                    <span
                      className="absolute -right-4 -top-5 z-20 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#E6C57A]/70 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-[#F7E0B2] shadow-[0_12px_26px_rgba(0,0,0,0.85)] sm:h-20 sm:w-20 sm:text-2xl"
                      style={{
                        background:
                          'radial-gradient(circle at 32% 30%, #B7262E 0%, #86151C 58%, #4F0A0F 100%)',
                      }}
                    >
                      {monogram}
                    </span>

                    <div className="-rotate-[2.5deg] bg-[#D9BA99] p-3.5 shadow-[0_22px_48px_rgba(0,0,0,0.85)] sm:p-4">
                      <img
                        src={storyPhotoUrl || '/assets/farmaan/mehendi-hands.jpg'}
                        alt={`${groomName} & ${brideName} hands and floral garland`}
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </div>

                    {/* Bottom-Left Crimson & Ivory Floral Spray */}
                    <svg
                      viewBox="0 0 120 110"
                      className="pointer-events-none absolute -bottom-10 -left-8 z-20 h-28 w-28 drop-shadow-[0_8px_14px_rgba(0,0,0,0.65)]"
                      aria-hidden="true"
                    >
                      <path d="M46 58 C24 38, 18 18, 32 8 C46 22, 48 42, 46 58 Z" fill="#5F7E4E" />
                      <path d="M42 62 C18 56, 8 44, 6 32 C24 38, 34 48, 42 62 Z" fill="#49653B" />
                      <path d="M64 68 C82 54, 96 52, 108 58 C92 70, 76 72, 64 68 Z" fill="#567346" />
                      <circle cx="52" cy="54" r="16" fill="#8C1B26" />
                      <circle cx="52" cy="54" r="11" fill="#A92A37" />
                      <circle cx="52" cy="54" r="6" fill="#680F18" />
                      <circle cx="52" cy="54" r="2.2" fill="#F1D084" />
                      <circle cx="72" cy="44" r="12" fill="#F6EAE2" />
                      <circle cx="72" cy="44" r="6" fill="#E3C0C0" />
                      <circle cx="62" cy="76" r="10" fill="#F9F1E1" />
                      <circle cx="62" cy="76" r="4" fill="#E2B955" />
                      <circle cx="34" cy="70" r="8" fill="#8C1B26" opacity="0.88" />
                    </svg>
                  </div>

                  {/* Deep Olive-Green Banner with Gold Border & Script Title */}
                  <div className="mx-auto border-2 border-[#C8A870] bg-[#2D3C22] px-6 py-4 text-center shadow-[0_14px_30px_rgba(0,0,0,0.72)] sm:py-5">
                    <h2 className="font-[family-name:var(--font-script)] text-5xl font-normal leading-none text-[#F4E9D2] sm:text-6xl">
                      {mainWord}
                    </h2>
                    <p className="mt-0.5 font-[family-name:var(--font-script)] text-3xl text-[#E3CE9E] sm:text-4xl">
                      {restWords}
                    </p>
                  </div>

                  {/* 2-Column Details (Left: Poem + Timeline Dots | Right: Uploaded Mehendi Couple) */}
                  <div className="grid items-center gap-6 pt-2 sm:grid-cols-12">
                    <div className="space-y-6 sm:col-span-6">
                      <p className="font-[family-name:var(--font-display)] text-sm leading-relaxed text-[#EADBC0] sm:text-[15px]">
                        {locale === 'hi'
                          ? 'मेहंदी, संगीत, हँसी-खुशी और प्यारी परंपराओं से भरी इस शाम में हमारे साथ शामिल होकर विवाह के शुभ उत्सव की शुरुआत करें।'
                          : 'Celebrate an evening filled with vibrant henna, music, laughter, and cherished traditions as we begin the wedding festivities together.'}
                      </p>

                      {/* Vertical Timeline Dots connected by crisp line */}
                      <div className="relative space-y-6 pl-8">
                        <div
                          aria-hidden="true"
                          className="absolute bottom-2 left-[9px] top-2 w-[2px] bg-[#FAF4E8]/85"
                        />

                        <div className="relative flex items-center text-sm font-medium text-[#F1E4CA]">
                          <span className="absolute -left-8 h-5 w-5 rounded-full border-2 border-[#080606] bg-[#9EB26D] shadow-sm" />
                          <span>{ev.eventTime || '4:00 PM onwards'}</span>
                        </div>

                        <div className="relative flex items-center text-sm font-medium text-[#F1E4CA]">
                          <span className="absolute -left-8 h-5 w-5 rounded-full border-2 border-[#080606] bg-[#9EB26D] shadow-sm" />
                          <span>{ev.venueAddress || 'Radisson Hotel, Mumbai'}</span>
                        </div>

                        <div className="relative flex items-center text-sm font-medium text-[#F1E4CA]">
                          <span className="absolute -left-8 h-5 w-5 rounded-full border-2 border-[#080606] bg-[#9EB26D] shadow-sm" />
                          <span>{ev.dressCode || 'Shades of Green & Yellow'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-center sm:col-span-6 sm:justify-end">
                      <img
                        src="/assets/farmaan/mehendi-couple.png"
                        alt={`${groomName} & ${brideName} celebrating Mehendi`}
                        className="animate-farmaan-dance w-full max-w-[300px] select-none object-contain drop-shadow-[0_18px_32px_rgba(0,0,0,0.85)]"
                      />
                    </div>
                  </div>
                </section>
              );
            }

            if (idx === 1) {
              const parts = (ev.eventName || 'Haldi Ceremony').trim().split(/\s+/);
              const mainWord = parts[0] || 'Haldi';
              const restWords = parts.slice(1).join(' ') || 'Ceremony';
              return (
                <section
                  key={`${ev.eventName ?? 'haldi'}-1`}
                  className="relative space-y-8 overflow-hidden py-10"
                >
                  {/* Antique-Gold Corner Flourishes */}
                  {[
                    'left-0 top-0',
                    'right-0 top-0 -scale-x-100',
                    'bottom-0 left-0 -scale-y-100',
                    'bottom-0 right-0 -scale-x-100 -scale-y-100',
                  ].map((pos, i) => (
                    <svg
                      key={`corner-${i}`}
                      viewBox="0 0 90 90"
                      aria-hidden="true"
                      className={`pointer-events-none absolute h-20 w-20 text-[#C89B54]/75 ${pos}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    >
                      <path d="M4 4 C28 6, 46 22, 48 48 C22 46, 6 28, 4 4 Z" opacity="0.55" />
                      <path d="M8 18 C22 14, 34 26, 32 42" />
                      <path d="M18 8 C14 22, 26 34, 42 32" />
                      <path d="M6 6 C38 8, 62 20, 74 4" strokeWidth="1.2" opacity="0.65" />
                      <path d="M6 6 C8 38, 20 62, 4 74" strokeWidth="1.2" opacity="0.65" />
                      <circle cx="20" cy="20" r="3" fill="currentColor" opacity="0.7" />
                      <circle cx="38" cy="14" r="2" fill="currentColor" opacity="0.6" />
                      <circle cx="14" cy="38" r="2" fill="currentColor" opacity="0.6" />
                    </svg>
                  ))}

                  {/* Warm Saffron-Gold Haldi Banner Flanked by Festive Umbrellas */}
                  <div className="relative z-10 mx-auto flex items-center justify-between gap-2 border-2 border-[#D4A857] bg-[#F7CA69] px-4 py-4 text-center shadow-[0_14px_32px_rgba(0,0,0,0.72)] sm:px-8 sm:py-5">
                    {/* Left Festive Rajasthani Umbrella (Chhatri) */}
                    <svg
                      viewBox="0 0 64 72"
                      className="h-14 w-14 shrink-0 -rotate-12 drop-shadow-sm sm:h-16 sm:w-16"
                      aria-hidden="true"
                    >
                      <path d="M32 10 L32 64" stroke="#8C4716" strokeWidth="3" strokeLinecap="round" />
                      <path d="M8 32 Q32 2 56 32 Z" fill="#E66424" stroke="#7A1D12" strokeWidth="1.5" />
                      <path d="M20 32 Q32 6 44 32 Z" fill="#F29E29" />
                      <path d="M32 32 L32 10" stroke="#7A1D12" strokeWidth="1.2" />
                      <circle cx="32" cy="8" r="2.6" fill="#C68A1E" />
                      <path d="M8 32 Q14 38 20 32 Q26 38 32 32 Q38 38 44 32 Q50 38 56 32" fill="none" stroke="#9B1B1B" strokeWidth="2.5" />
                    </svg>

                    <div className="flex-1">
                      <h2 className="font-[family-name:var(--font-script)] text-5xl font-normal leading-none text-[#7E1718] sm:text-6xl">
                        {mainWord}
                      </h2>
                      <p className="mt-0.5 font-[family-name:var(--font-script)] text-3xl text-[#4D3B27] sm:text-4xl">
                        {restWords}
                      </p>
                    </div>

                    {/* Right Festive Rajasthani Umbrella (Chhatri) */}
                    <svg
                      viewBox="0 0 64 72"
                      className="h-14 w-14 shrink-0 rotate-12 drop-shadow-sm sm:h-16 sm:w-16"
                      aria-hidden="true"
                    >
                      <path d="M32 10 L32 64" stroke="#8C4716" strokeWidth="3" strokeLinecap="round" />
                      <path d="M8 32 Q32 2 56 32 Z" fill="#E66424" stroke="#7A1D12" strokeWidth="1.5" />
                      <path d="M20 32 Q32 6 44 32 Z" fill="#F29E29" />
                      <path d="M32 32 L32 10" stroke="#7A1D12" strokeWidth="1.2" />
                      <circle cx="32" cy="8" r="2.6" fill="#C68A1E" />
                      <path d="M8 32 Q14 38 20 32 Q26 38 32 32 Q38 38 44 32 Q50 38 56 32" fill="none" stroke="#9B1B1B" strokeWidth="2.5" />
                    </svg>
                  </div>

                  {/* 2-Column Details (Left: Poem + Timeline Dots | Right: Uploaded Haldi Couple) */}
                  <div className="relative z-10 grid items-center gap-6 pt-2 sm:grid-cols-12">
                    <div className="space-y-6 sm:col-span-6">
                      <p className="font-[family-name:var(--font-display)] text-sm leading-relaxed text-[#EADBC0] sm:text-[15px]">
                        {locale === 'hi'
                          ? 'प्यार और हँसी-खुशी के इस शुभ रंग में रंगकर हमारे साथ आनंदमय हल्दी समारोह की शुरुआत करें।'
                          : 'Celebrate love and laughter as we kick off the festivities with the joyful Haldi ceremony.'}
                      </p>

                      {/* Vertical Timeline Dots connected by crisp line */}
                      <div className="relative space-y-6 pl-8">
                        <div
                          aria-hidden="true"
                          className="absolute bottom-2 left-[9px] top-2 w-[2px] bg-[#FAF4E8]/85"
                        />

                        <div className="relative flex items-center text-sm font-medium text-[#F1E4CA]">
                          <span className="absolute -left-8 h-5 w-5 rounded-full border-2 border-[#080606] bg-[#9EB26D] shadow-sm" />
                          <span>{ev.eventTime || '11:00 AM onwards'}</span>
                        </div>

                        <div className="relative flex items-center text-sm font-medium text-[#F1E4CA]">
                          <span className="absolute -left-8 h-5 w-5 rounded-full border-2 border-[#080606] bg-[#9EB26D] shadow-sm" />
                          <span>{ev.venueAddress || 'Radisson Hotel, Mumbai'}</span>
                        </div>

                        <div className="relative flex items-center text-sm font-medium text-[#F1E4CA]">
                          <span className="absolute -left-8 h-5 w-5 rounded-full border-2 border-[#080606] bg-[#9EB26D] shadow-sm" />
                          <span>{ev.dressCode || 'Shades of Yellow'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-center sm:col-span-6 sm:justify-end">
                      <img
                        src="/assets/farmaan/haldi-couple.png"
                        alt={`${groomName} & ${brideName} celebrating Haldi`}
                        className="animate-farmaan-dance w-full max-w-[300px] select-none object-contain drop-shadow-[0_18px_32px_rgba(0,0,0,0.85)]"
                      />
                    </div>
                  </div>
                </section>
              );
            }

            if (idx === 2) {
              const parts = (ev.eventName || 'Wedding Ceremony').trim().split(/\s+/);
              const mainWord = parts[0] || 'Wedding';
              const restWords = parts.slice(1).join(' ') || 'Ceremony';
              const evDate = parseDateParts(ev.eventDate || weddingDateSummary);
              return (
                <section
                  key={`${ev.eventName ?? 'wedding'}-2`}
                  className="relative space-y-10 overflow-hidden py-8"
                >
                  {/* Deep Crimson Banner with Symmetrical Side Mandalas */}
                  <div className="relative overflow-hidden border-y border-[#D4A857]/60 bg-[#741923] px-6 py-4 text-center shadow-[0_14px_30px_rgba(0,0,0,0.75)]">
                    {/* Left Mandala Half-Circle */}
                    <svg
                      viewBox="0 0 100 100"
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-10 top-1/2 h-24 w-24 -translate-y-1/2 text-[#F3D79B]/55"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    >
                      <circle cx="50" cy="50" r="44" strokeDasharray="3 3" />
                      <circle cx="50" cy="50" r="34" />
                      <circle cx="50" cy="50" r="24" strokeDasharray="2 3" />
                      <circle cx="50" cy="50" r="14" />
                      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                        <line
                          key={`lm-${deg}`}
                          x1="50"
                          y1="6"
                          x2="50"
                          y2="20"
                          transform={`rotate(${deg} 50 50)`}
                        />
                      ))}
                    </svg>

                    {/* Right Mandala Half-Circle */}
                    <svg
                      viewBox="0 0 100 100"
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-10 top-1/2 h-24 w-24 -translate-y-1/2 text-[#F3D79B]/55"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    >
                      <circle cx="50" cy="50" r="44" strokeDasharray="3 3" />
                      <circle cx="50" cy="50" r="34" />
                      <circle cx="50" cy="50" r="24" strokeDasharray="2 3" />
                      <circle cx="50" cy="50" r="14" />
                      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                        <line
                          key={`rm-${deg}`}
                          x1="50"
                          y1="6"
                          x2="50"
                          y2="20"
                          transform={`rotate(${deg} 50 50)`}
                        />
                      ))}
                    </svg>

                    <h2 className="relative z-10 font-[family-name:var(--font-script)] text-5xl font-normal leading-none text-[#F7E5BF] sm:text-6xl">
                      {mainWord}
                    </h2>
                    <p className="relative z-10 -mt-1 font-[family-name:var(--font-script)] text-3xl text-[#E3CA94] sm:text-4xl">
                      {restWords}
                    </p>
                  </div>

                  {/* Large Centered Lace-Bordered Crimson Wedding Card + Wax Seal + Gathbandhan */}
                  <div className="relative mx-auto w-full max-w-[330px] rounded-sm border-[5px] border-dotted border-[#D4A857]/90 p-2.5 shadow-[0_24px_56px_rgba(0,0,0,0.85)]">
                    {/* Overlapping 3D Crimson Wax Seal Monogram */}
                    <span
                      className="absolute -right-7 -top-7 z-20 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#E6C57A]/70 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[#F7E0B2] shadow-[0_14px_30px_rgba(0,0,0,0.9)]"
                      style={{
                        background:
                          'radial-gradient(circle at 32% 30%, #B7262E 0%, #86151C 58%, #4F0A0F 100%)',
                      }}
                    >
                      {monogram}
                    </span>

                    <div className="relative overflow-hidden border border-[#D4A857]/75 bg-gradient-to-b from-[#7E1B24] via-[#6D141C] to-[#4A0B11] px-7 pb-28 pt-10 text-center">
                      <div className="text-left">
                        <p className="font-[family-name:var(--font-display)] text-7xl font-normal leading-none text-[#F6DFA8]">
                          {evDate.day}
                        </p>
                        <p className="-mt-2 ml-10 font-[family-name:var(--font-script)] text-5xl text-[#F9E7C2]">
                          {evDate.month}
                        </p>
                        <p className="ml-24 mt-1 font-[family-name:var(--font-display)] text-2xl tracking-[0.14em] text-[#F1D293]">
                          {evDate.year}
                        </p>
                      </div>

                      <div className="mt-7 space-y-1.5 text-center">
                        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#F2D598]">
                          {ev.eventTime || '7 PM ONWARDS'}
                        </p>
                        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#F8EBCE]">
                          AT {ev.venueAddress || cityVenueSummary}
                        </p>
                      </div>

                      {/* Ornate Diagonal Gathbandhan Knot & Tassels */}
                      <svg
                        viewBox="0 0 280 95"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full"
                        aria-hidden="true"
                      >
                        <path
                          d="M0 12 C 55 24, 92 34, 126 42 C 165 52, 215 62, 280 76 L 280 95 L 0 36 Z"
                          fill="#F1D69B"
                          opacity="0.92"
                        />
                        <path
                          d="M0 24 C 60 32, 96 40, 130 46 C 170 54, 216 64, 280 80 L 280 92 L 0 42 Z"
                          fill="#C78A32"
                          opacity="0.72"
                        />
                        <path
                          d="M126 45 C 185 52, 232 68, 280 78"
                          fill="none"
                          stroke="#8E1A22"
                          strokeWidth="12"
                        />
                        <ellipse
                          cx="126"
                          cy="46"
                          rx="22"
                          ry="16"
                          fill="#8E1A22"
                          stroke="#F4D38B"
                          strokeWidth="2.5"
                        />
                        <path
                          d="M108 42 Q126 26 144 48"
                          fill="none"
                          stroke="#F4D38B"
                          strokeWidth="2.2"
                        />
                        <path
                          d="M112 52 Q126 62 140 44"
                          fill="none"
                          stroke="#F4D38B"
                          strokeWidth="1.8"
                        />
                        {/* 3 Small Golden Hanging Tassels */}
                        <line x1="115" y1="60" x2="108" y2="78" stroke="#E5B75C" strokeWidth="1.6" />
                        <polygon points="108,76 103,87 113,87" fill="#D49532" />
                        <line x1="126" y1="62" x2="124" y2="82" stroke="#E5B75C" strokeWidth="1.6" />
                        <polygon points="124,80 119,91 129,91" fill="#D49532" />
                        <line x1="138" y1="59" x2="142" y2="78" stroke="#E5B75C" strokeWidth="1.6" />
                        <polygon points="142,76 137,87 147,87" fill="#D49532" />
                      </svg>
                    </div>
                  </div>
                </section>
              );
            }

            const palette = eventThemeColors[idx % eventThemeColors.length] ?? {
              bannerBg: 'bg-[#6F1921]',
              bannerBorder: 'border-[#D4A857]',
              textDark: false,
              dot: 'bg-[#C99B3B]',
            };
            const isLightBanner = palette.textDark;
            return (
              <section key={`${ev.eventName ?? 'event'}-${idx}`} className="space-y-4">
                <div
                  className={`rounded-md border ${palette.bannerBorder} ${palette.bannerBg} px-5 py-3 text-center shadow-lg`}
                >
                  <h2
                    className={`font-[family-name:var(--font-display)] text-2xl font-semibold italic ${
                      isLightBanner ? 'text-[#4A2210]' : 'text-[#F6DCA2]'
                    }`}
                  >
                    {ev.eventName}
                  </h2>
                </div>

                <div className="rounded-xl border border-[#D4A857]/25 bg-[#120C0D] p-5">
                  <div className="space-y-2.5 text-xs text-[#E8D7B6]">
                    <p className="flex items-center gap-2.5">
                      <Calendar className="h-4 w-4 shrink-0 text-[#D4A857]" />
                      <span>{ev.eventDate}</span>
                    </p>
                    {ev.eventTime && (
                      <p className="flex items-center gap-2.5">
                        <Clock className="h-4 w-4 shrink-0 text-[#D4A857]" />
                        <span>{ev.eventTime}</span>
                      </p>
                    )}
                    <p className="flex items-center gap-2.5">
                      <MapPin className="h-4 w-4 shrink-0 text-[#D4A857]" />
                      <span>{ev.venueAddress}</span>
                    </p>
                    {ev.dressCode && (
                      <p className="inline-flex items-center gap-2 pt-1 text-[#D4A857]">
                        <span className={`h-2 w-2 rounded-full ${palette.dot}`} />
                        <span>Dress Code: {ev.dressCode}</span>
                      </p>
                    )}
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        {/* Venue Directions Button */}
        <div className="mt-8">
          <a
            href={primaryMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D4A857] bg-[#7B161E] px-6 py-2.5 text-xs font-bold uppercase tracking-[0.2em] text-[#F5DEB0] shadow-md transition hover:bg-[#5E1017]"
          >
            <MapPin className="h-3.5 w-3.5" />
            View Venue on Map
          </a>
        </div>

        {/* Optional Story / Gallery Images */}
        {(storyPhotoUrl || galleryImages.length > 0) && (
          <div className="mt-12 grid gap-3 sm:grid-cols-2">
            {storyPhotoUrl && (
              <img
                src={storyPhotoUrl}
                alt={`${groomName} & ${brideName}`}
                className="h-56 w-full rounded-xl border border-[#D4A857]/40 object-cover"
              />
            )}
            {galleryImages.map((u, i) => (
              <img
                key={`g-${i}`}
                src={u}
                alt={`Memory ${i + 1}`}
                className="h-56 w-full rounded-xl border border-[#D4A857]/40 object-cover"
              />
            ))}
          </div>
        )}

        {/* Live Countdown */}
        <div className="mt-14 rounded-2xl border border-[#D4A857]/35 bg-[#120B0C] p-6">
          <p className="font-[family-name:var(--font-display)] text-xl italic text-[#F0D395]">
            We can&apos;t wait to celebrate with you!
          </p>
          <div className="mt-4 grid grid-cols-4 gap-2 font-mono">
            {[
              { label: 'DAYS', value: countdown.days },
              { label: 'HOURS', value: countdown.hours },
              { label: 'MINUTES', value: countdown.minutes },
              { label: 'SECONDS', value: countdown.seconds },
            ].map((u) => (
              <div key={u.label} className="rounded-lg border border-[#D4A857]/25 bg-[#0A0707] py-2.5">
                <p className="text-2xl font-bold text-[#F3D89A]">
                  {String(u.value).padStart(2, '0')}
                </p>
                <p className="mt-0.5 text-[9px] font-semibold tracking-[0.18em] text-[#B89D6B]">
                  {u.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Kindly RSVP Card */}
        <div className="mt-10 rounded-2xl border-2 border-[#D4A857]/70 bg-gradient-to-b from-[#6F1921] to-[#420C12] p-6 text-center shadow-2xl">
          <p className="font-[family-name:var(--font-display)] text-xl italic text-[#F6DCA2]">
            Kindly RSVP here
          </p>
          <p className="mt-1 text-xs text-[#E2C289]">
            Reply by {rsvpDeadline} • Hosted by {rsvpHosts}
          </p>

          {rsvpSent ? (
            <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-[#D4A857]/60 bg-[#2A090C] px-4 py-3 text-xs font-semibold text-[#F6DCA2]">
              <Check className="h-4 w-4 text-[#E6C57A]" />
              <span>
                Thank you {guestName || 'Guest'}! Your RSVP has been noted by {rsvpHosts}.
              </span>
            </div>
          ) : (
            <form onSubmit={handleRsvpSubmit} className="mt-5 space-y-3 text-left">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setAttendance('accept')}
                  className={`rounded-lg border px-3 py-2 text-xs font-bold uppercase tracking-wider transition ${
                    attendance === 'accept'
                      ? 'border-[#F3D89A] bg-[#D4A857] text-[#240B0D]'
                      : 'border-[#D4A857]/40 bg-black/25 text-[#F3D89A]'
                  }`}
                >
                  Accepts
                </button>
                <button
                  type="button"
                  onClick={() => setAttendance('decline')}
                  className={`rounded-lg border px-3 py-2 text-xs font-bold uppercase tracking-wider transition ${
                    attendance === 'decline'
                      ? 'border-[#F3D89A] bg-[#D4A857] text-[#240B0D]'
                      : 'border-[#D4A857]/40 bg-black/25 text-[#F3D89A]'
                  }`}
                >
                  Declines
                </button>
              </div>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Your Full Name"
                className="w-full rounded-lg border border-[#D4A857]/45 bg-[#19090B] px-3.5 py-2.5 text-sm text-[#FFF1D2] placeholder-[#B89B6E] focus:border-[#F3D89A] focus:outline-none"
              />
              <textarea
                rows={2}
                value={guestNote}
                onChange={(e) => setGuestNote(e.target.value)}
                placeholder="Wishes or arrival notes…"
                className="w-full rounded-lg border border-[#D4A857]/45 bg-[#19090B] px-3.5 py-2.5 text-sm text-[#FFF1D2] placeholder-[#B89B6E] focus:border-[#F3D89A] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-[#D4A857] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.22em] text-[#240B0D] transition hover:bg-[#E4BE72]"
              >
                Send RSVP
              </button>
            </form>
          )}
        </div>

        <button
          type="button"
          onClick={handleReplayCover}
          className="mt-10 font-[family-name:var(--font-display)] text-sm italic text-[#D4A857] transition hover:text-[#F6DCA2]"
        >
          Back to Invitation
        </button>
      </main>
    </div>
  );
}
