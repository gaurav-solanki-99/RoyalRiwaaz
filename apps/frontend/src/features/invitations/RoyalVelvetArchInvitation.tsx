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

interface VelvetEventItem {
  eventName?: string;
  eventDate?: string;
  eventTime?: string;
  venueAddress?: string;
  dressCode?: string;
  mapsUrl?: string | null;
}

interface VelvetPayload {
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
  events?: VelvetEventItem[];
}

const DEFAULT_VELVET_EVENTS: VelvetEventItem[] = [
  {
    eventName: 'Sangeet & Music Night',
    eventDate: 'Jan 24, 2027 • 7:00 PM',
    eventTime: '7:00 PM',
    venueAddress: 'Grand Ballroom',
    dressCode: 'Music, Dance & Celebration',
  },
  {
    eventName: 'Haldi & Mehendi',
    eventDate: 'Jan 25, 2027 • 10:00 AM',
    eventTime: '10:00 AM',
    venueAddress: 'Palace Courtyard',
    dressCode: 'Henna & Yellow Rituals',
  },
  {
    eventName: 'The Wedding Ceremony',
    eventDate: 'Jan 25, 2027 • 4:00 PM',
    eventTime: '4:00 PM',
    venueAddress: 'Sacred Mandap',
    dressCode: 'Eternal Vows under the Golden Arch',
    mapsUrl: 'https://maps.google.com/?q=250+Palace+Drive+Udaipur',
  },
  {
    eventName: 'Grand Reception',
    eventDate: 'Jan 25, 2027 • 8:00 PM',
    eventTime: '8:00 PM',
    venueAddress: 'Royal Banquet Hall',
    dressCode: 'A Night of Feasting & Dancing',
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
    const dotted = summary.match(/(\d{2})\.(\d{2})\.(\d{4})/);
    if (dotted) {
      const parsed = Date.parse(`${dotted[3]}-${dotted[1]}-${dotted[2]}T16:00:00`);
      if (!Number.isNaN(parsed)) return parsed;
    }
    const direct = Date.parse(summary);
    if (!Number.isNaN(direct)) return direct;
  }
  return Date.parse('January 25, 2027 16:00:00');
}

function computeCountdown(targetMs: number, nowMs: number) {
  const diff = Math.max(0, targetMs - nowMs);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

/** Graceful floating rose petals overlay */
function FallingRosePetals() {
  const petals = [
    { left: '8%', top: '14%', rot: '18deg', size: 'h-3 w-4' },
    { left: '19%', top: '42%', rot: '-26deg', size: 'h-2.5 w-3.5' },
    { left: '34%', top: '24%', rot: '42deg', size: 'h-2 w-3' },
    { left: '68%', top: '18%', rot: '-14deg', size: 'h-3 w-4' },
    { left: '81%', top: '38%', rot: '28deg', size: 'h-2.5 w-3.5' },
    { left: '91%', top: '60%', rot: '-35deg', size: 'h-3 w-4' },
    { left: '14%', top: '72%', rot: '12deg', size: 'h-2.5 w-3.5' },
    { left: '76%', top: '76%', rot: '-22deg', size: 'h-2 w-3' },
  ];

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {petals.map((p, i) => (
        <span
          key={`petal-${i}`}
          className={`absolute block rounded-full bg-gradient-to-br from-[#B62231] via-[#8E1120] to-[#4E0710] opacity-80 shadow-sm ${p.size}`}
          style={{
            left: p.left,
            top: p.top,
            transform: `rotate(${p.rot})`,
            borderRadius: '60% 40% 55% 45%',
          }}
        />
      ))}
    </div>
  );
}

/** Decorative hanging brass lamp for velvet sections */
function HangingGoldLamp({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 60 120"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className ?? ''}`}
      fill="none"
    >
      <line x1="30" y1="0" x2="30" y2="38" stroke="#D4A857" strokeWidth="2" />
      <circle cx="30" cy="40" r="4" fill="#D4A857" />
      <path d="M18 50 Q30 34 42 50 Z" fill="#B6852D" stroke="#F5D692" strokeWidth="1.2" />
      <path d="M16 50 L20 82 L40 82 L44 50 Z" fill="rgba(255,223,140,0.28)" stroke="#D4A857" strokeWidth="1.6" />
      <ellipse cx="30" cy="66" rx="7" ry="10" fill="#FFE8A3" opacity="0.88" />
      <circle cx="30" cy="68" r="3" fill="#FFF7DC" />
      <path d="M18 82 Q30 96 42 82 Z" fill="#B6852D" stroke="#F5D692" strokeWidth="1.2" />
      <circle cx="30" cy="96" r="2.8" fill="#D4A857" />
      <line x1="30" y1="98" x2="30" y2="112" stroke="#D4A857" strokeWidth="1.6" />
    </svg>
  );
}

/** Ornate Golden Crest Monogram */
function VelvetCrest({ initials }: { initials: string }) {
  return (
    <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#D4A857] bg-gradient-to-b from-[#6B0E18] to-[#3B060B] shadow-[0_10px_28px_rgba(0,0,0,0.6),0_0_22px_rgba(212,168,87,0.3)] sm:h-20 sm:w-20">
      <div className="absolute inset-1 rounded-full border border-dotted border-[#F0CA7A]/70" />
      <span className="font-[family-name:var(--font-script)] text-2xl text-[#F7DDA2] sm:text-3xl">
        {initials}
      </span>
    </div>
  );
}

type StagePhase = 'lights-off' | 'lights-on' | 'opening' | 'opened';

export function RoyalVelvetArchInvitation({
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
  const [phase, setPhase] = useState<StagePhase>(initialOpened ? 'opened' : 'lights-off');
  const [musicPlaying, setMusicPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  // RSVP form state
  const [guestName, setGuestName] = useState('');
  const [guestCount, setGuestCount] = useState('2');
  const [dietary, setDietary] = useState('');
  const [attendance, setAttendance] = useState('Joyfully Accepting');
  const [rsvpToast, setRsvpToast] = useState<string | null>(null);

  const raw = (invitation.webPayload ?? {}) as VelvetPayload;
  const groomName = raw.groomName || 'Aarav';
  const brideName = raw.brideName || 'Vanshika';
  const groomFirst = groomName.split(' ')[0] || 'Aarav';
  const brideFirst = brideName.split(' ')[0] || 'Vanshika';
  const initials = `${groomFirst.charAt(0)}&${brideFirst.charAt(0)}`.toUpperCase();
  const weddingDateSummary = raw.weddingDateSummary || '01.25.2027';
  const cityVenueSummary = raw.cityVenueSummary || 'The Grand Ballroom • 250 Palace Drive';
  const groomParents = raw.groomParents || 'A man of charm, warmth, and enduring love.';
  const brideParents = raw.brideParents || 'A vision of grace, beauty, and joyful laughter.';
  const rsvpDeadline = raw.rsvpDeadline || 'December 20';
  const heroPhotoUrl = isSafeMediaUrl(raw.heroPhotoUrl) ? raw.heroPhotoUrl : '';
  const storyPhotoUrl = isSafeMediaUrl(raw.storyPhotoUrl) ? raw.storyPhotoUrl : '';
  const events =
    Array.isArray(raw.events) && raw.events.length > 0 ? raw.events : DEFAULT_VELVET_EVENTS;
  const primaryMapUrl = isSafeHttpUrl(raw.venueMapsUrl)
    ? raw.venueMapsUrl
    : events.find((e) => isSafeHttpUrl(e.mapsUrl))?.mapsUrl ??
      'https://maps.google.com/?q=250+Palace+Drive+Udaipur';

  const targetMs = useMemo(
    () => resolveTargetTimestamp(raw.weddingTargetDate, weddingDateSummary),
    [raw.weddingTargetDate, weddingDateSummary],
  );
  const [nowMs, setNowMs] = useState(() => Date.parse('2026-12-23T00:00:00'));

  useEffect(() => {
    setNowMs(Date.now());
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const audioEl = audioRef.current;
    const timers = timersRef.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
      if (audioEl) audioEl.pause();
    };
  }, []);

  const countdown = computeCountdown(targetMs, nowMs);
  const lightsLit = phase !== 'lights-off';
  const curtainsOpen = phase === 'opening' || phase === 'opened';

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

  const handleOpenCurtains = () => {
    if (phase !== 'lights-off') return;
    startMusicSafe();
    // Play curtain-open reveal video seamlessly from start
    const vid = videoRef.current;
    if (vid) {
      vid.currentTime = 0;
      const vp = vid.play();
      if (vp && typeof vp.catch === 'function') {
        vp.catch(() => {});
      }
    }
    // 1. Switch ON the golden Jhumar Chandeliers & Fairy Lights first
    setPhase('lights-on');

    // 2. Smoothly part the real pleated crimson velvet curtains left & right
    const t1 = setTimeout(() => {
      setPhase('opening');
    }, 850);

    // 3. Reveal the full grand illuminated invitation
    const t2 = setTimeout(() => {
      setPhase('opened');
    }, 2200);

    timersRef.current.push(t1, t2);
  };

  const handleReplayCurtains = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
      vid.currentTime = 0;
    }
    setPhase('lights-off');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRsvpSubmit = (e: FormEvent) => {
    e.preventDefault();
    const who = guestName.trim() || 'Honored Guest';
    setRsvpToast(`Thank you ${who}! Your RSVP (${attendance}, ${guestCount} guest(s)) has been recorded.`);
    setTimeout(() => setRsvpToast(null), 6000);
  };

  const eventImages = [
    '/assets/velvet/event-sangeet.jpg',
    '/assets/velvet/event-haldi.jpg',
    '/assets/velvet/event-wedding.jpg',
    '/assets/velvet/event-reception.jpg',
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#3A060C] text-[#F7E8CC]">
      <audio ref={audioRef} src="/design-materials/sand/wedding-theme.mp3" loop preload="auto" />

      {/* ===================================================================== */}
      {/* TOP NAVIGATION BAR                                                    */}
      {/* ===================================================================== */}
      <header className="sticky top-0 z-50 border-b border-[#D4A857]/35 bg-[#46070F]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5">
          <div className="flex items-center gap-4">
            {isPreviewMode && (
              <span className="rounded bg-[#D4A857] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#2B0609]">
                Preview
              </span>
            )}
            <nav className="hidden items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F1D599] md:flex">
              <a href="#velvet-hero" className="hover:text-white">
                Home
              </a>
              <a href="#velvet-couple" className="hover:text-white">
                The Couple
              </a>
              <a href="#velvet-events" className="hover:text-white">
                Events
              </a>
            </nav>
          </div>

          <a
            href="#velvet-hero"
            className="font-[family-name:var(--font-script)] text-2xl text-[#F5D692] sm:text-3xl"
          >
            {initials}
          </a>

          <div className="flex items-center gap-3">
            <nav className="hidden items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F1D599] md:flex">
              <a href="#velvet-venue" className="hover:text-white">
                Reception
              </a>
              <a href="#velvet-rsvp" className="hover:text-white">
                RSVP
              </a>
            </nav>

            {curtainsOpen && (
              <button
                type="button"
                onClick={handleReplayCurtains}
                className="inline-flex items-center gap-1 rounded-full border border-[#D4A857]/50 bg-[#2A0408] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#F1D599] hover:bg-[#3E080F]"
              >
                <RotateCcw className="h-3 w-3" /> Curtains
              </button>
            )}

            <button
              type="button"
              onClick={toggleMusic}
              aria-label={musicPlaying ? 'Mute music' : 'Play music'}
              className="inline-flex items-center gap-1 rounded-full border border-[#D4A857]/50 bg-[#2A0408] px-2.5 py-1 text-[10px] font-semibold text-[#F1D599] hover:bg-[#3E080F]"
            >
              {musicPlaying ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>

            {invitation.language === LanguageCode.BOTH && (
              <div className="inline-flex rounded-full border border-[#D4A857]/45 bg-[#2A0408] p-0.5 text-[10px] font-semibold">
                <button
                  type="button"
                  onClick={() => setLocale('en')}
                  className={`rounded-full px-2 py-0.5 ${
                    locale === 'en' ? 'bg-[#D4A857] text-[#2A0408]' : 'text-[#F1D599]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLocale('hi')}
                  className={`rounded-full px-2 py-0.5 ${
                    locale === 'hi' ? 'bg-[#D4A857] text-[#2A0408]' : 'text-[#F1D599]'
                  }`}
                >
                  हिन्दी
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* SECTION 1: HERO — JHUMAR LIGHTS OFF -> ON -> REAL CURTAINS OPENING    */}
      {/* ===================================================================== */}
      <section
        id="velvet-hero"
        className="relative flex min-h-[92vh] w-full flex-col items-center justify-center overflow-hidden bg-[#1D0306] px-4 py-16 text-center"
      >
        {/* BACK LAYER: Grand Illuminated Crystal Jhumar Palace Hall */}
        <img
          src="/assets/velvet/palace-arch-hall.jpg"
          alt="Royal palace wedding hall with glowing crystal jhumar chandeliers and Persian carpet"
          className="absolute inset-0 h-full w-full object-cover transition-[filter,transform] duration-[1200ms] ease-out"
          style={{
            filter: lightsLit ? 'brightness(1) saturate(1.06)' : 'brightness(0.24) saturate(0.7)',
            transform: curtainsOpen ? 'scale(1)' : 'scale(1.06)',
          }}
        />

        {/* Uploaded Curtain-Open Reveal Video (plays & fades in smoothly as curtains open) */}
        <video
          ref={videoRef}
          src="/assets/velvet/curtain-open.mp4"
          poster="/assets/velvet/palace-arch-hall.jpg"
          muted
          playsInline
          loop
          preload="auto"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-[1100ms] ease-out"
          style={{
            opacity: curtainsOpen ? 1 : 0,
          }}
        />

        {/* Warm Golden Chandelier (Jhumar) Lights-On Radial Bloom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-[1100ms] ease-out"
          style={{
            opacity: lightsLit ? 1 : 0,
            background:
              'radial-gradient(circle at 50% 18%, rgba(255,219,128,0.48) 0%, rgba(212,168,87,0.16) 36%, rgba(45,5,10,0.42) 85%)',
          }}
        />

        {/* Subtle Dark Scrim for Typography Legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2A0408]/35 via-[#2A0408]/25 to-[#3A060C]/80"
        />

        <FallingRosePetals />

        {/* REAL PLEATED VELVET CURTAIN LEFT */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 origin-left overflow-hidden shadow-[14px_0_40px_rgba(0,0,0,0.65)] transition-all duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{
            transform: curtainsOpen
              ? 'translateX(-84%) scaleX(0.78)'
              : 'translateX(0%) scaleX(1)',
            filter: lightsLit ? 'brightness(1)' : 'brightness(0.42)',
          }}
        >
          <img
            src="/assets/velvet/curtain-left.jpg"
            alt=""
            className="h-full w-full object-cover object-right"
          />
        </div>

        {/* REAL PLEATED VELVET CURTAIN RIGHT */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2 origin-right overflow-hidden shadow-[-14px_0_40px_rgba(0,0,0,0.65)] transition-all duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
          style={{
            transform: curtainsOpen
              ? 'translateX(84%) scaleX(0.78)'
              : 'translateX(0%) scaleX(1)',
            filter: lightsLit ? 'brightness(1)' : 'brightness(0.42)',
          }}
        >
          <img
            src="/assets/velvet/curtain-right.jpg"
            alt=""
            className="h-full w-full object-cover object-left"
          />
        </div>

        {/* Center Hero Typography */}
        <div className="relative z-30 mx-auto flex max-w-xl flex-col items-center px-4">
          {!curtainsOpen && <VelvetCrest initials={initials} />}

          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.3em] text-[#F5D692] drop-shadow-md">
            {phase === 'lights-off'
              ? locale === 'hi'
                ? 'शाही उत्सव में आपका स्वागत है'
                : 'WELCOME TO THE CELEBRATION'
              : phase === 'lights-on'
                ? locale === 'hi'
                  ? 'झूमर की रोशनी जगमगा रही है…'
                  : 'ILLUMINATING THE GRAND HALL…'
                : locale === 'hi'
                  ? 'शुभ विवाह आमंत्रण'
                  : 'FOR THE WEDDING OF'}
          </p>

          <h1 className="mt-2 font-[family-name:var(--font-script)] text-5xl font-normal text-[#F7E0AA] drop-shadow-[0_6px_18px_rgba(0,0,0,0.75)] sm:text-7xl">
            {curtainsOpen ? 'Save the Date' : 'Save the Date'}
          </h1>

          <p className="mt-2 font-[family-name:var(--font-script)] text-4xl text-[#FFEAC0] drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)] sm:text-6xl">
            {groomFirst} <span className="text-[#D4A857]">&amp;</span> {brideFirst}
          </p>

          <p className="mt-3 font-[family-name:var(--font-royal-display)] text-base font-bold tracking-[0.26em] text-[#F5D692] drop-shadow-md sm:text-xl">
            {weddingDateSummary}
          </p>

          {phase === 'lights-off' ? (
            <button
              type="button"
              onClick={handleOpenCurtains}
              className="mt-7 inline-flex flex-col items-center rounded-full border-2 border-[#F5D692] bg-gradient-to-b from-[#F4D27E] via-[#D4A857] to-[#9E6B1E] px-8 py-3 text-[#2B0609] shadow-[0_14px_34px_rgba(0,0,0,0.7),0_0_24px_rgba(244,210,126,0.45)] transition hover:scale-105"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.2em]">
                <Sparkles className="h-3.5 w-3.5" />
                OPEN CURTAINS TO ENTER
              </span>
              <span className="mt-0.5 text-[10px] font-semibold">
                Unveil the Celebration • पर्दा खोलें
              </span>
            </button>
          ) : (
            <a
              href="#velvet-couple"
              className="mt-7 inline-flex items-center gap-2 rounded-full border border-[#F5D692]/80 bg-gradient-to-b from-[#F4D27E] to-[#B78228] px-7 py-2.5 text-xs font-bold uppercase tracking-[0.22em] text-[#2B0609] shadow-lg transition hover:brightness-110"
            >
              ENTER CELEBRATION
            </a>
          )}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 2: MEET THE COUPLE (ORNATE GOLD FRAMES + LARGER PORTRAITS)    */}
      {/* ===================================================================== */}
      <section
        id="velvet-couple"
        className="relative overflow-hidden border-t border-[#D4A857]/35 bg-[#3B060D] px-4 py-16 text-center sm:py-24"
        style={{
          backgroundImage: "url('/assets/velvet/maroon-rose-bg.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#2C0308]/40"
        />

        {/* Hanging Golden Chandelier Lamps on Left & Right */}
        <HangingGoldLamp className="absolute left-3 top-0 z-10 h-28 w-14 opacity-90 sm:left-8 sm:h-36 sm:w-16" />
        <HangingGoldLamp className="absolute right-3 top-0 z-10 h-28 w-14 opacity-90 sm:right-8 sm:h-36 sm:w-16" />

        <div className="relative z-10 mx-auto max-w-5xl">
          <h2 className="font-[family-name:var(--font-script)] text-5xl text-[#F5D692] drop-shadow-md sm:text-6xl">
            Meet the Couple
          </h2>

          <div className="mt-10 grid gap-8 sm:grid-cols-2 sm:gap-10">
            {/* Groom Ornate Gold Frame Card */}
            <div className="relative mx-auto aspect-[481/683] w-full max-w-[390px] drop-shadow-[0_22px_48px_rgba(0,0,0,0.72)]">
              {/* Soft Velvet Dark Tint Inside Arch Backplate */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[6%] bottom-[2%] top-[5%] rounded-t-[160px] rounded-b-md bg-gradient-to-b from-[#550A14]/65 via-[#3F060D]/78 to-[#2B0408]/88"
              />

              {/* Groom Portrait Clipped Precisely Inside Gold Oval Ring */}
              <div
                className="absolute z-10 overflow-hidden bg-[#EFE3CC]"
                style={{
                  left: '23.8%',
                  top: '13.7%',
                  width: '52.2%',
                  height: '42.1%',
                  borderRadius: '50%',
                }}
              >
                <img
                  src={heroPhotoUrl || '/assets/velvet/groom-portrait.jpg'}
                  alt={groomName}
                  className="h-full w-full object-cover object-top"
                />
              </div>

              {/* Ornate Gold Filigree Arch Frame + Painted Rose Overlay */}
              <img
                src="/assets/velvet/couple-gold-frame.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 h-full w-full select-none object-fill"
              />

              {/* Name & Subtitle Positioned Inside Lower Frame Box */}
              <div className="absolute inset-x-[12%] bottom-[10%] top-[60%] z-30 flex flex-col items-center justify-center px-2 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E6C57A]">
                  The Groom
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-script)] text-4xl leading-tight text-[#F7DDA2] sm:text-5xl">
                  {groomName}
                </h3>
                <p className="mt-1.5 max-w-[230px] text-xs leading-relaxed text-[#F1DFBE]">
                  {groomParents}
                </p>
              </div>
            </div>

            {/* Bride Ornate Gold Frame Card */}
            <div className="relative mx-auto aspect-[481/683] w-full max-w-[390px] drop-shadow-[0_22px_48px_rgba(0,0,0,0.72)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[6%] bottom-[2%] top-[5%] rounded-t-[160px] rounded-b-md bg-gradient-to-b from-[#550A14]/65 via-[#3F060D]/78 to-[#2B0408]/88"
              />

              {/* Bride Portrait Clipped Precisely Inside Gold Oval Ring */}
              <div
                className="absolute z-10 overflow-hidden bg-[#EFE3CC]"
                style={{
                  left: '23.8%',
                  top: '13.7%',
                  width: '52.2%',
                  height: '42.1%',
                  borderRadius: '50%',
                }}
              >
                <img
                  src={storyPhotoUrl || '/assets/velvet/bride-portrait.jpg'}
                  alt={brideName}
                  className="h-full w-full object-cover object-top"
                />
              </div>

              {/* Ornate Gold Filigree Arch Frame + Painted Rose Overlay */}
              <img
                src="/assets/velvet/couple-gold-frame.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 h-full w-full select-none object-fill"
              />

              <div className="absolute inset-x-[12%] bottom-[10%] top-[60%] z-30 flex flex-col items-center justify-center px-2 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#E6C57A]">
                  The Bride
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-script)] text-4xl leading-tight text-[#F7DDA2] sm:text-5xl">
                  {brideName}
                </h3>
                <p className="mt-1.5 max-w-[230px] text-xs leading-relaxed text-[#F1DFBE]">
                  {brideParents}
                </p>
              </div>
            </div>
          </div>

          <a
            href="#velvet-events"
            className="mt-10 inline-block rounded-full border border-[#F5D692]/70 bg-gradient-to-b from-[#F4D27E] to-[#B78228] px-8 py-2.5 text-xs font-bold uppercase tracking-[0.2em] text-[#2B0609] shadow-md transition hover:brightness-110"
          >
            Our Story
          </a>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 3: THE COUNTDOWN TO FOREVER                                   */}
      {/* ===================================================================== */}
      <section className="relative border-y border-[#D4A857]/40 bg-gradient-to-b from-[#4B0812] to-[#34040A] px-4 py-14 text-center">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-[family-name:var(--font-script)] text-4xl text-[#F5D692] sm:text-5xl">
            The Countdown to Forever
          </h2>
          <p className="mt-2 font-[family-name:var(--font-royal-display)] text-2xl font-bold tracking-[0.22em] text-[#FFEAC0] sm:text-3xl">
            {weddingDateSummary.replace(/\./g, ' . ')}
          </p>

          <div className="mt-7 grid grid-cols-4 gap-3 sm:mx-auto sm:max-w-lg sm:gap-4">
            {[
              { label: 'Days', value: countdown.days },
              { label: 'Hours', value: countdown.hours },
              { label: 'Minutes', value: countdown.minutes },
              { label: 'Seconds', value: countdown.seconds },
            ].map((u) => (
              <div
                key={u.label}
                className="rounded-lg border-2 border-[#D4A857] bg-gradient-to-b from-[#F6DEA3] via-[#DFB968] to-[#B6852D] py-3 text-[#2B0609] shadow-[0_12px_24px_rgba(0,0,0,0.45)]"
              >
                <p className="font-[family-name:var(--font-royal-display)] text-2xl font-bold sm:text-3xl">
                  {String(u.value).padStart(2, '0')}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em]">{u.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 4: OUR CELEBRATION EVENTS (FLORAL CHANDELIER ARCH BACKDROP)   */}
      {/* ===================================================================== */}
      <section
        id="velvet-events"
        className="relative overflow-hidden px-4 py-20 text-center text-[#3D1216] sm:py-24"
        style={{
          backgroundImage: "url('/assets/velvet/velvet-arch-floral-bg.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#FBF3E7]/55"
        />
        <HangingGoldLamp className="absolute left-3 top-0 z-10 h-28 w-14 opacity-90 sm:left-8 sm:h-32 sm:w-16" />
        <HangingGoldLamp className="absolute right-3 top-0 z-10 h-28 w-14 opacity-90 sm:right-8 sm:h-32 sm:w-16" />
        <FallingRosePetals />
        <div className="relative z-10 mx-auto max-w-6xl">
          <h2 className="font-[family-name:var(--font-script)] text-5xl text-[#6B0D18] drop-shadow-[0_2px_10px_rgba(255,248,236,0.95)] sm:text-6xl">
            Our Celebration Events
          </h2>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {events.map((ev, idx) => {
              const eventImg = eventImages[idx % eventImages.length] ?? '/assets/velvet/event-wedding.jpg';
              return (
                <article
                  key={`${ev.eventName ?? 'event'}-${idx}`}
                  className="flex flex-col justify-between overflow-hidden rounded-t-[80px] rounded-b-xl border-2 border-[#D4A857]/80 bg-[#FFFDF8] p-3.5 shadow-[0_12px_28px_rgba(61,18,22,0.14)] transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div>
                    <div className="mx-auto h-36 w-full overflow-hidden rounded-t-[68px] rounded-b-lg border border-[#D4A857]/60 bg-[#3B060D] shadow-inner">
                      <img
                        src={eventImg}
                        alt={ev.eventName || `Celebration event ${idx + 1}`}
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    </div>

                    <h3 className="mt-4 font-[family-name:var(--font-royal-display)] text-sm font-bold uppercase tracking-wide text-[#5A0E17]">
                      {ev.eventName}
                    </h3>
                    <p className="mt-2 inline-flex items-center justify-center gap-1 text-[11px] font-semibold text-[#7A5124]">
                      <Calendar className="h-3 w-3" /> {ev.eventDate}
                    </p>
                    {ev.eventTime && (
                      <p className="mt-1 flex items-center justify-center gap-1 text-[11px] text-[#5B3B2B]">
                        <Clock className="h-3 w-3" /> {ev.eventTime}
                      </p>
                    )}
                    <p className="mt-1 text-xs font-medium text-[#3D1216]">{ev.venueAddress}</p>
                    {ev.dressCode && (
                      <p className="mt-1 text-[11px] italic text-[#7A5124]">{ev.dressCode}</p>
                    )}
                  </div>

                  <a
                    href={isSafeHttpUrl(ev.mapsUrl) ? ev.mapsUrl : primaryMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block rounded-full border border-[#B6852D]/60 bg-gradient-to-b from-[#F4D27E] to-[#C6923A] px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#2B0609] shadow-sm transition hover:brightness-105"
                  >
                    View Details
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 5: VENUE & RECEPTION (GRAND BALLROOM)                         */}
      {/* ===================================================================== */}
      <section
        id="velvet-venue"
        className="relative border-t border-[#D4A857]/40 bg-[#4A0812] px-4 py-16 text-center sm:py-20"
      >
        <div className="mx-auto max-w-5xl">
          <h2 className="font-[family-name:var(--font-script)] text-5xl text-[#F5D692] sm:text-6xl">
            Venue &amp; Reception
          </h2>

          <div className="mt-8 overflow-hidden rounded-2xl border-2 border-[#D4A857] bg-[#FAF2E3] shadow-[0_24px_56px_rgba(0,0,0,0.55)]">
            <img
              src="/assets/velvet/grand-ballroom.jpg"
              alt="Grand royal banquet ballroom with chandeliers and crimson drapes"
              className="h-72 w-full object-cover sm:h-96"
            />
            <div className="grid divide-y divide-[#D4A857]/35 bg-[#F8F1E4] px-4 py-5 text-[#3D1216] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="px-4 py-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6B0D18]">
                  THE GRAND BALLROOM
                </p>
                <p className="mt-1 text-xs">{cityVenueSummary}</p>
              </div>
              <div className="px-4 py-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6B0D18]">
                  DRESS CODE
                </p>
                <p className="mt-1 text-xs">Royal Ethnic &amp; Velvet Glamour</p>
              </div>
              <div className="px-4 py-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6B0D18]">
                  VALET &amp; STAYS
                </p>
                <a
                  href={primaryMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#8F1A24] hover:underline"
                >
                  <MapPin className="h-3.5 w-3.5" /> Open Google Maps
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 6: RSVP & FOOTER                                              */}
      {/* ===================================================================== */}
      <section
        id="velvet-rsvp"
        className="relative overflow-hidden border-t border-[#D4A857]/40 px-4 py-16 text-center sm:py-20"
        style={{
          backgroundImage: "url('/assets/velvet/maroon-rose-bg.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#2C0308]/55"
        />

        <div className="relative z-10 mx-auto max-w-lg">
          <h2 className="font-[family-name:var(--font-royal-display)] text-3xl font-bold tracking-[0.16em] text-[#F5D692]">
            RSVP
          </h2>
          <p className="mt-1 text-xs text-[#EEDBB8]">Kindly Respond by {rsvpDeadline}</p>

          <div className="mt-6 rounded-2xl border-2 border-[#D4A857] bg-[#F8F1E4] p-6 text-left text-[#3D1216] shadow-[0_24px_60px_rgba(0,0,0,0.65)] sm:p-8">
            {rsvpToast && (
              <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-700/30 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
                <Check className="h-4 w-4 shrink-0 text-emerald-700" />
                <span>{rsvpToast}</span>
              </div>
            )}

            <form onSubmit={handleRsvpSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#6B0D18]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="mt-1 w-full rounded border border-[#D4A857]/70 bg-white px-3 py-2 text-sm focus:border-[#6B0D18] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#6B0D18]">
                    Number of Guests
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="mt-1 w-full rounded border border-[#D4A857]/70 bg-white px-3 py-2 text-sm focus:border-[#6B0D18] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#6B0D18]">
                    Will You Attend?
                  </label>
                  <select
                    value={attendance}
                    onChange={(e) => setAttendance(e.target.value)}
                    className="mt-1 w-full rounded border border-[#D4A857]/70 bg-white px-3 py-2 text-sm focus:border-[#6B0D18] focus:outline-none"
                  >
                    <option>Joyfully Accepting</option>
                    <option>Regretfully Declining</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#6B0D18]">
                  Dietary Preferences
                </label>
                <input
                  type="text"
                  value={dietary}
                  onChange={(e) => setDietary(e.target.value)}
                  placeholder="Vegetarian, Jain, allergies…"
                  className="mt-1 w-full rounded border border-[#D4A857]/70 bg-white px-3 py-2 text-sm focus:border-[#6B0D18] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-full border border-[#B6852D] bg-gradient-to-b from-[#F4D27E] to-[#B78228] px-5 py-2.5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#2B0609] shadow-md transition hover:brightness-105"
              >
                SEND RSVP
              </button>
            </form>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#D4A857]/30 bg-[#2C0308] px-4 py-6 text-center text-xs text-[#EEDBB8]">
        <p className="font-semibold tracking-wider text-[#F5D692]">
          {groomFirst} &amp; {brideFirst} • {weddingDateSummary} • #{groomFirst}Weds{brideFirst}
        </p>
        <p className="mt-1 text-[11px] text-[#EEDBB8]/70">
          With Love &amp; Blessings • RoyalRiwaaz
        </p>
      </footer>
    </div>
  );
}
