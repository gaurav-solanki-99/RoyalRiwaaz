'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  Calendar,
  Check,
  Clock,
  Heart,
  MapPin,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LanguageCode, type PublicWebInvitationDto } from '@wedding/shared-types';

interface RajasthaniEventItem {
  eventName?: string;
  eventDate?: string;
  eventTime?: string;
  venueAddress?: string;
  dressCode?: string;
  mapsUrl?: string | null;
}

interface RajasthaniPayload {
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
  events?: RajasthaniEventItem[];
}

const DEFAULT_RAJASTHANI_EVENTS: RajasthaniEventItem[] = [
  {
    eventName: 'Mehendi & Sangeet',
    eventDate: 'Nov 23, 2027',
    eventTime: '4:00 PM Onwards',
    venueAddress: 'Palace Courtyard, The Palace of Jaipur',
    dressCode: 'Marigold & Heritage Bandhani',
    mapsUrl: 'https://maps.google.com/?q=City+Palace+Jaipur+Rajasthan',
  },
  {
    eventName: 'Haldi Ceremony',
    eventDate: 'Nov 24, 2027',
    eventTime: '10:30 AM Onwards',
    venueAddress: 'Lotus Pool Pavilion, Jaipur',
    dressCode: 'Saffron Yellow & Ivory Linen',
  },
  {
    eventName: 'The Royal Wedding',
    eventDate: 'Nov 25, 2027',
    eventTime: '6:30 PM • Royal Baraat Welcome',
    venueAddress: 'The Heritage Durbar Hall, Palace of Jaipur',
    dressCode: 'Royal Rajputana Silk & Safa',
    mapsUrl: 'https://maps.google.com/?q=City+Palace+Jaipur+Rajasthan',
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
      const parsed = Date.parse(`${match[2]} ${match[1]}, ${match[3]} 18:30:00`);
      if (!Number.isNaN(parsed)) return parsed;
    }
    const direct = Date.parse(summary);
    if (!Number.isNaN(direct)) return direct;
  }
  return Date.parse('November 25, 2027 18:30:00');
}

function computeCountdown(targetMs: number, nowMs: number) {
  const diff = Math.max(0, targetMs - nowMs);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function findScrollableContainer(node: HTMLElement | null): HTMLElement | undefined {
  let parent = node?.parentElement ?? null;
  while (parent && parent !== document.body) {
    const style = window.getComputedStyle(parent);
    if (
      (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
      parent.scrollHeight > parent.clientHeight + 20
    ) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return undefined;
}

/** Sacred Golden Lord Ganesha Artwork */
function ShreeGaneshaCrest() {
  return (
    <div className="relative mx-auto flex items-center justify-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-28 w-28 rounded-full bg-[#F5D47A]/40 blur-2xl sm:h-36 sm:w-36"
      />
      <img
        src="/assets/ganeshji.png"
        alt="Lord Ganesha"
        className="relative h-28 w-28 object-contain drop-shadow-[0_10px_26px_rgba(140,86,18,0.38)] sm:h-36 sm:w-36"
      />
    </div>
  );
}

/** Shared heart shape path normalized to 320x280 so back view & gold foil align 100% */
function traceHeartPath(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.9);
  ctx.bezierCurveTo(w * 0.06, h * 0.62, w * 0.02, h * 0.22, w * 0.27, h * 0.12);
  ctx.bezierCurveTo(w * 0.41, h * 0.07, w * 0.5, h * 0.21, w * 0.5, h * 0.29);
  ctx.bezierCurveTo(w * 0.5, h * 0.21, w * 0.59, h * 0.07, w * 0.73, h * 0.12);
  ctx.bezierCurveTo(w * 0.98, h * 0.22, w * 0.94, h * 0.62, w * 0.5, h * 0.9);
  ctx.closePath();
}

const HEART_SVG_PATH =
  'M 160 252 C 19.2 173.6, 6.4 61.6, 86.4 33.6 C 131.2 19.6, 160 58.8, 160 81.2 C 160 58.8, 188.8 19.6, 233.6 33.6 C 313.6 61.6, 300.8 173.6, 160 252 Z';

/** Interactive Gold-Foil Scratch Heart that reveals the auspicious date */
function ScratchHeartDateReveal({
  dateText,
  cityText,
  locale,
}: {
  dateText: string;
  cityText: string;
  locale: 'en' | 'hi';
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
  const scratchedPointsRef = useRef(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    traceHeartPath(ctx, w, h);
    ctx.clip();

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#F7DC88');
    grad.addColorStop(0.5, '#C6923A');
    grad.addColorStop(1, '#8F5E17');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.24)';
    for (let i = 0; i < 48; i += 1) {
      ctx.beginPath();
      ctx.arc(((i * 67) % (w - 24)) + 12, ((i * 43) % (h - 24)) + 12, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#3B180E';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(locale === 'hi' ? 'यहाँ स्क्रैच करें' : 'SCRATCH HEART', w / 2, h * 0.49);
    ctx.font = '600 13px sans-serif';
    ctx.fillText(locale === 'hi' ? 'शुभ दिनांक देखें' : 'Reveal Save the Date', w / 2, h * 0.6);
    ctx.restore();

    traceHeartPath(ctx, w, h);
    ctx.strokeStyle = '#6D3E1C';
    ctx.lineWidth = 3;
    ctx.stroke();
  }, [locale, revealed]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    scratchedPointsRef.current += 1;
    if (scratchedPointsRef.current >= 16) {
      setRevealed(true);
    }
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    scratchingRef.current = true;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!scratchingRef.current) return;
    scratchAt(e.clientX, e.clientY);
  };

  return (
    <div className="mx-auto mt-6 flex flex-col items-center">
      <div className="relative h-[280px] w-[320px] sm:h-[312px] sm:w-[356px]">
        {/* Back Revealed View — Exact Same Heart Shape */}
        <svg
          viewBox="0 0 320 280"
          className="absolute inset-0 h-full w-full drop-shadow-[0_14px_30px_rgba(90,19,24,0.22)]"
          aria-hidden="true"
        >
          <path d={HEART_SVG_PATH} fill="#FFF8EB" stroke="#C6923A" strokeWidth="3.5" />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center px-12 pb-6 pt-12 text-center">
          <Heart className="h-6 w-6 fill-[#7C1D26] text-[#7C1D26]" />
          <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[#9A5E1A]">
            {locale === 'hi' ? 'शुभ विवाह' : 'SAVE THE DATE'}
          </p>
          <p className="mt-1 font-[family-name:var(--font-royal-display)] text-base font-bold text-[#4A2E1B] sm:text-lg">
            {dateText}
          </p>
          <p className="mt-1 max-w-[190px] text-[11px] font-semibold leading-snug text-[#7B4D26] sm:text-xs">
            {cityText}
          </p>
        </div>

        {/* Front Gold-Foil Canvas — Exact Same Heart Shape */}
        {!revealed && (
          <canvas
            ref={canvasRef}
            width={320}
            height={280}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={() => {
              scratchingRef.current = false;
            }}
            onPointerLeave={() => {
              scratchingRef.current = false;
            }}
            className="absolute inset-0 h-full w-full cursor-pointer touch-none drop-shadow-md"
            aria-label="Scratch golden heart to reveal wedding date"
          />
        )}
      </div>

      <button
        type="button"
        onClick={() => setRevealed((prev) => !prev)}
        className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-[#C6923A]/60 bg-[#FFFDF8]/90 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#5A1318] shadow-sm transition hover:bg-[#F5E9D3]"
      >
        <Sparkles className="h-3 w-3 text-[#C6923A]" />
        {revealed
          ? locale === 'hi'
            ? 'हार्ट फिर से ढकें'
            : 'Cover Heart Again'
          : locale === 'hi'
            ? 'स्क्रैच या टैप कर दिनांक देखें'
            : 'Scratch or Tap to Reveal Date'}
      </button>
    </div>
  );
}

export function RajasthaniRoyalInvitation({
  invitation,
  isPreviewMode = false,
}: {
  invitation: PublicWebInvitationDto;
  isPreviewMode?: boolean;
  initialOpened?: boolean;
}) {
  const defaultLang: 'en' | 'hi' = invitation.language === LanguageCode.HI ? 'hi' : 'en';
  const [locale, setLocale] = useState<'en' | 'hi'>(defaultLang);
  const [musicPlaying, setMusicPlaying] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Entrance Door refs
  const doorSectionRef = useRef<HTMLElement | null>(null);
  const doorStageRef = useRef<HTMLDivElement | null>(null);
  const leftDoorRef = useRef<HTMLDivElement | null>(null);
  const rightDoorRef = useRef<HTMLDivElement | null>(null);
  const doorRevealViewRef = useRef<HTMLDivElement | null>(null);
  const doorPlaqueRef = useRef<HTMLDivElement | null>(null);
  const doorScrollDistanceRef = useRef<number>(900);

  // Sky Parallax ref
  const skySectionRef = useRef<HTMLElement | null>(null);
  const skyBgRef = useRef<HTMLDivElement | null>(null);

  // Royal Roadway & Itinerary refs
  const corridorSectionRef = useRef<HTMLElement | null>(null);
  const corridorBgRef = useRef<HTMLImageElement | null>(null);
  const corridorIntroRef = useRef<HTMLDivElement | null>(null);
  const itineraryContainerRef = useRef<HTMLDivElement | null>(null);

  // Dynamic Payload values
  const raw = (invitation.webPayload ?? {}) as RajasthaniPayload;
  const brideName = raw.brideName || 'Ananya Sharma';
  const groomName = raw.groomName || 'Aarav Rathore';
  const brideParents = raw.brideParents || 'Smt. Sunita & Shri Rajesh Sharma';
  const groomParents = raw.groomParents || 'Smt. Gayatri & Thakur Vikram Rathore';
  const rsvpHosts = raw.rsvpHosts || 'The Rathore & Sharma Families';
  const rsvpDeadline = raw.rsvpDeadline || '30 October 2027';
  const weddingDateSummary = raw.weddingDateSummary || 'NOVEMBER 25, 2027';
  const cityVenueSummary = raw.cityVenueSummary || 'JAIPUR, RAJASTHAN';
  const heroPhotoUrl = isSafeMediaUrl(raw.heroPhotoUrl) ? raw.heroPhotoUrl : '';
  const storyPhotoUrl = isSafeMediaUrl(raw.storyPhotoUrl) ? raw.storyPhotoUrl : '';
  const galleryImages = Array.isArray(raw.galleryImages)
    ? raw.galleryImages.filter((item): item is string => isSafeMediaUrl(item))
    : [];

  const events =
    Array.isArray(raw.events) && raw.events.length > 0 ? raw.events : DEFAULT_RAJASTHANI_EVENTS;
  const primaryMapUrl = isSafeHttpUrl(raw.venueMapsUrl)
    ? raw.venueMapsUrl
    : events.find((e) => isSafeHttpUrl(e.mapsUrl))?.mapsUrl ??
      'https://maps.google.com/?q=City+Palace+Jaipur+Rajasthan';

  const targetMs = useMemo(
    () => resolveTargetTimestamp(raw.weddingTargetDate, weddingDateSummary),
    [raw.weddingTargetDate, weddingDateSummary],
  );
  const [nowMs, setNowMs] = useState(() => Date.parse('2026-12-21T00:00:00'));

  // RSVP form state
  const [attendance, setAttendance] = useState<'accept' | 'decline'>('accept');
  const [guestName, setGuestName] = useState('');
  const [guestContact, setGuestContact] = useState('');
  const [guestMessage, setGuestMessage] = useState('');
  const [rsvpToast, setRsvpToast] = useState<string | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
    const interval = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      if (audioEl) audioEl.pause();
    };
  }, []);

  // Register GSAP ScrollTrigger cinematic timeline
  useEffect(() => {
    if (typeof window === 'undefined' || !rootRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const scroller = findScrollableContainer(rootRef.current);

    const ctx = gsap.context(() => {
      // 1. Section 1: 3D Swing-Open Carved Doors inside Stationary Haveli Portal (scrub: 1)
      if (
        doorSectionRef.current &&
        doorStageRef.current &&
        leftDoorRef.current &&
        rightDoorRef.current
      ) {
        const scrollDistance = Math.round(window.innerHeight * 1.45);
        doorScrollDistanceRef.current = scrollDistance;

        const doorTl = gsap.timeline({
          scrollTrigger: {
            trigger: doorSectionRef.current,
            scroller,
            start: 'top top',
            end: () => `+=${scrollDistance}`,
            scrub: 1,
            pin: true,
            anticipatePin: 1,
          },
        });

        // Stage A (0 -> 0.50): Fade top plaque & swing carved wooden doors open cleanly (82deg)
        if (doorPlaqueRef.current) {
          doorTl.to(doorPlaqueRef.current, { opacity: 0, y: -18, duration: 0.2 }, 0);
        }
        doorTl.to(
          leftDoorRef.current,
          { rotateY: 82, filter: 'brightness(0.82)', ease: 'power2.inOut', duration: 0.48 },
          0.04,
        );
        doorTl.to(
          rightDoorRef.current,
          { rotateY: -82, filter: 'brightness(0.82)', ease: 'power2.inOut', duration: 0.48 },
          0.04,
        );

        // Reveal the full crisp Sacred Sky view gently as doors part
        if (doorRevealViewRef.current) {
          doorTl.fromTo(
            doorRevealViewRef.current,
            { opacity: 0.65, scale: 0.95 },
            { opacity: 1, scale: 1, ease: 'power2.out', duration: 0.55 },
            0.12,
          );
        }

        // Stage B (0.50 -> 1.0): Zoom foreground portal frame outward & fade completely to 0
        doorTl.to(
          doorStageRef.current,
          { scale: 2.15, ease: 'power2.in', duration: 0.5 },
          0.5,
        );
        doorTl.to(
          doorStageRef.current,
          { opacity: 0, ease: 'power2.inOut', duration: 0.32, pointerEvents: 'none' },
          0.68,
        );
      }

      // 2. Section 2: Sky & Forts Parallax
      if (skySectionRef.current && skyBgRef.current) {
        gsap.fromTo(
          skyBgRef.current,
          { yPercent: -6, scale: 1.08 },
          {
            yPercent: 8,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: skySectionRef.current,
              scroller,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          },
        );
      }

      // 3 & 4. Royal Corridor Zoom (1 -> 1.35) + Moving Staggered Itinerary Cards
      if (corridorSectionRef.current && corridorBgRef.current) {
        const roadTl = gsap.timeline({
          scrollTrigger: {
            trigger: corridorSectionRef.current,
            scroller,
            start: 'top top',
            end: '+=175%',
            scrub: 1,
            pin: true,
            anticipatePin: 1,
          },
        });

        roadTl.fromTo(
          corridorBgRef.current,
          { scale: 1, yPercent: 0 },
          { scale: 1.35, yPercent: -4, ease: 'none', duration: 1.8 },
          0,
        );

        if (corridorIntroRef.current) {
          roadTl.to(corridorIntroRef.current, { opacity: 0, y: -36, duration: 0.45 }, 0.12);
        }

        if (itineraryContainerRef.current) {
          roadTl.fromTo(
            itineraryContainerRef.current,
            { opacity: 0, y: 70 },
            { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' },
            0.35,
          );
        }

        const cards = gsap.utils.toArray<HTMLElement>('.raj-event-card');
        if (cards.length > 0) {
          roadTl.fromTo(
            cards,
            { opacity: 0, y: 34, scale: 0.96 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              stagger: 0.22,
              duration: 0.45,
              ease: 'power2.out',
            },
            0.5,
          );
        }
      }

      // 5. Cinematic Scroll Reveals for Story, Countdown, Venue, Hospitality & RSVP Details
      gsap.utils.toArray<HTMLElement>('.raj-cinematic-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 42, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              scroller,
              start: 'top 86%',
              once: true,
            },
          },
        );
      });

      const hospCards = gsap.utils.toArray<HTMLElement>('.raj-hosp-card');
      if (hospCards.length > 0) {
        gsap.fromTo(
          hospCards,
          { opacity: 0, y: 36, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.85,
            stagger: 0.16,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: hospCards[0],
              scroller,
              start: 'top 85%',
              once: true,
            },
          },
        );
      }

      const venueBg = document.querySelector<HTMLElement>('.raj-venue-bg');
      if (venueBg) {
        gsap.fromTo(
          venueBg,
          { scale: 1.1 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '#raj-venue',
              scroller,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            },
          },
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const countdown = computeCountdown(targetMs, nowMs);

  const toggleMusic = () => {
    const audioEl = audioRef.current;
    if (!audioEl) return;
    if (audioEl.paused) {
      audioEl.volume = 0.42;
      const playPromise = audioEl.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => setMusicPlaying(true)).catch(() => setMusicPlaying(false));
      } else {
        setMusicPlaying(true);
      }
    } else {
      audioEl.pause();
      setMusicPlaying(false);
    }
  };

  const startMusicSafe = () => {
    if (!musicPlaying && audioRef.current && audioRef.current.paused) {
      audioRef.current.volume = 0.42;
      const p = audioRef.current.play();
      if (p && typeof p.then === 'function') {
        p.then(() => setMusicPlaying(true)).catch(() => {});
      }
    }
  };

  const handleOpenDoorsScroll = () => {
    if (typeof window === 'undefined') return;
    startMusicSafe();
    const scroller = rootRef.current ? findScrollableContainer(rootRef.current) : undefined;
    // Scroll through the pinned doorway so the carved doors swing open and reveal the full crisp Sacred Sky view!
    const targetOffset = Math.round(doorScrollDistanceRef.current * 0.98);
    if (scroller) {
      scroller.scrollTo({ top: targetOffset, behavior: 'smooth' });
    } else if (doorSectionRef.current) {
      const top = doorSectionRef.current.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + targetOffset, behavior: 'smooth' });
    }
  };

  const scrollToSection = (sectionId: string) => {
    if (typeof window === 'undefined') return;
    startMusicSafe();
    const target = document.getElementById(sectionId);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleRsvpSubmit = (e: FormEvent) => {
    e.preventDefault();
    const displayGuest = guestName.trim() || 'Respected Guest';
    const message =
      attendance === 'accept'
        ? `Khamma Ghani ${displayGuest}! Your RSVP has been joyfully noted by ${rsvpHosts}.`
        : `Thank you ${displayGuest}. Your warm wishes have been shared with ${rsvpHosts}.`;
    setRsvpToast(message);
    setTimeout(() => setRsvpToast(null), 7000);
  };

  return (
    <div
      ref={rootRef}
      className="relative min-h-screen overflow-x-clip bg-[#F5E9D3] font-[family-name:var(--font-lato)] text-[#4A2E1B]"
    >
      {/* Background Royal Shehnai / Wedding Soundtrack */}
      <audio ref={audioRef} src="/design-materials/sand/wedding-theme.mp3" loop preload="auto" />

      {/* ===================================================================== */}
      {/* 1. FIXED TRANSLUCENT TOP NAVIGATION BAR                                */}
      {/* ===================================================================== */}
      <header className="sticky top-0 z-50 border-b border-[#C6923A]/40 bg-[#F5E9D3]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            {isPreviewMode && (
              <span className="rounded bg-[#5A1318] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F5E9D3]">
                Preview Mode
              </span>
            )}
            <a
              href="#raj-entrance"
              className="font-[family-name:var(--font-royal-display)] text-xs font-bold tracking-[0.14em] text-[#5A1318] sm:text-sm"
            >
              THE ROYAL RAJASTHANI WEDDING
            </a>
          </div>

          <nav className="hidden items-center gap-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#4A2E1B] md:flex">
            <a href="#raj-entrance" className="transition hover:text-[#5A1318]">
              Home
            </a>
            <a href="#raj-story-sky" className="transition hover:text-[#5A1318]">
              Our Story
            </a>
            <a href="#raj-corridor" className="transition hover:text-[#5A1318]">
              Events
            </a>
            <a href="#raj-venue" className="transition hover:text-[#5A1318]">
              Venue
            </a>
            <a href="#raj-hospitality" className="transition hover:text-[#5A1318]">
              Gallery
            </a>
            <a
              href="#raj-rsvp"
              className="rounded-full bg-[#5A1318] px-4 py-1.5 text-[#F5E9D3] transition hover:bg-[#430D11]"
            >
              RSVP
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={musicPlaying ? 'Mute wedding music' : 'Play wedding music'}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C6923A]/55 bg-[#FFFDF8]/85 px-2.5 py-1 text-[11px] font-semibold text-[#5A1318] shadow-sm transition hover:bg-white"
            >
              {musicPlaying ? (
                <Volume2 className="h-3.5 w-3.5 text-[#5A1318]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#8A5A2B]" />
              )}
              <span className="hidden sm:inline">{musicPlaying ? 'Music' : 'Sound'}</span>
            </button>

            {invitation.language === LanguageCode.BOTH && (
              <div className="inline-flex rounded-full border border-[#C6923A]/55 bg-[#FFFDF8]/85 p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setLocale('en')}
                  className={`rounded-full px-2.5 py-0.5 transition ${
                    locale === 'en' ? 'bg-[#5A1318] text-white' : 'text-[#4A2E1B]'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLocale('hi')}
                  className={`rounded-full px-2.5 py-0.5 transition ${
                    locale === 'hi' ? 'bg-[#5A1318] text-white' : 'text-[#4A2E1B]'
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
      {/* 2. SECTION 1: THE ROYAL ENTRANCE -> REVEALS FULL SACRED SKY HERO      */}
      {/* ===================================================================== */}
      <section
        id="raj-entrance"
        ref={doorSectionRef}
        className="relative h-screen min-h-[620px] w-full overflow-hidden bg-[#F5E9D3]"
      >
        {/* BACK LAYER (z-10): FULL REAL SACRED SKY & ANNOUNCEMENT VIEW (stays bright & crisp!) */}
        <div
          ref={doorRevealViewRef}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-cover bg-center px-4 text-center will-change-transform"
          style={{ backgroundImage: "url('/assets/sky-fort.png')" }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FAF2E2]/80 via-[#F5E9D3]/25 to-[#F5E9D3]/65"
          />

          <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center">
            <ShreeGaneshaCrest />

            <p className="mt-4 text-xs font-bold uppercase tracking-[0.28em] text-[#5A1318] sm:text-sm">
              श्री गणेशाय नमः | JAI SHREE GANESH
            </p>

            <p className="mt-2 max-w-xl text-sm font-medium text-[#4A2E1B]/90">
              {locale === 'hi'
                ? raw.welcomeLineHi ||
                  'ईश्वर की असीम अनुकंपा एवं बड़ों के आशीर्वाद से, सपरिवार पधारने का शाही आमंत्रण'
                : raw.welcomeLineEn ||
                  'With the divine blessings of Lord Ganesha and our beloved families, we invite you to celebrate'}
            </p>

            <h2 className="mt-4 font-[family-name:var(--font-royal-display)] text-3xl font-bold tracking-wide text-[#4A2E1B] drop-shadow-[0_2px_12px_rgba(255,250,240,0.95)] sm:text-5xl md:text-6xl">
              {groomName}{' '}
              <span className="font-[family-name:var(--font-display)] font-normal text-[#C6923A]">
                &amp;
              </span>{' '}
              {brideName}
            </h2>

            <p className="mt-2.5 font-[family-name:var(--font-royal-display)] text-xs font-bold uppercase tracking-[0.28em] text-[#5A1318] sm:text-base">
              THE ROYAL RAJASTHANI WEDDING
            </p>

            <p className="mt-2 text-xs font-bold uppercase tracking-[0.22em] text-[#4A2E1B] sm:text-sm">
              {weddingDateSummary} • {cityVenueSummary}
            </p>

            <button
              type="button"
              onClick={() => scrollToSection('raj-story-sky')}
              className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-[#C6923A]/70 bg-[#FFFDF8]/90 px-5 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#5A1318] shadow-sm transition hover:bg-[#F5E9D3]"
            >
              <span>
                {locale === 'hi'
                  ? 'शुभ दिनांक व कार्यक्रम देखें ↓'
                  : 'Scroll Down for Date & Events ↓'}
              </span>
            </button>
          </div>
        </div>

        {/* FOREGROUND PORTAL LAYER (z-20): Stationary Haveli Arch + Hinged 3D Doors (zooms away & fades to 0!) */}
        <div
          ref={doorStageRef}
          onClick={handleOpenDoorsScroll}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenDoorsScroll();
            }
          }}
          aria-label="Open carved Rajasthani palace doors"
          className="absolute left-1/2 top-1/2 z-20 h-[max(100%,56.25vw)] w-[max(100%,177.78vh)] -translate-x-1/2 -translate-y-1/2 cursor-pointer will-change-transform"
        >
          {/* Exact Cutout Door Box with 3D Hinged Carved Wooden Doors */}
          <div
            className="absolute left-[36.682%] top-[21.958%] z-20 flex h-[63.889%] w-[26.637%] overflow-visible"
            style={{ perspective: '1100px' }}
          >
            {/* Left Carved Teak Door (Hinged at Left Jamb) */}
            <div
              ref={leftDoorRef}
              className="relative h-full w-1/2 origin-left drop-shadow-[4px_6px_14px_rgba(0,0,0,0.5)] will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <img
                src="/assets/wooden-door-left.png"
                alt="Left carved wooden Rajasthani palace door"
                className="h-full w-full object-fill"
              />
            </div>

            {/* Right Carved Teak Door (Hinged at Right Jamb) */}
            <div
              ref={rightDoorRef}
              className="relative h-full w-1/2 origin-right drop-shadow-[-4px_6px_14px_rgba(0,0,0,0.5)] will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <img
                src="/assets/wooden-door-right.png"
                alt="Right carved wooden Rajasthani palace door"
                className="h-full w-full object-fill"
              />
            </div>
          </div>

          {/* Stationary Carved Sandstone Haveli Archway & Marigolds */}
          <img
            src="/assets/haveli-frame-open.png"
            alt="Carved Rajasthani sandstone haveli entrance portal with marigold garlands"
            className="pointer-events-none relative z-30 h-full w-full select-none object-fill"
          />
        </div>

        {/* Center Plaque Banner + Scroll/Tap Trigger (z-40 over viewport) */}
        <div
          ref={doorPlaqueRef}
          className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-between px-4 py-8 sm:py-12"
        >
          <div className="mt-2 rounded-2xl border-2 border-[#C6923A] bg-[#F5E9D3]/95 px-6 py-3 text-center shadow-[0_14px_34px_rgba(38,16,8,0.45)] backdrop-blur-sm">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#5A1318]">
              {locale === 'hi' ? 'शाही वैवाहिक आमंत्रण' : 'ROYAL RAJASTHANI CELEBRATION'}
            </p>
            <h1 className="mt-0.5 font-[family-name:var(--font-royal-display)] text-lg font-bold tracking-[0.12em] text-[#4A2E1B] sm:text-2xl">
              WELCOME TO THE ROYAL UNION
            </h1>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenDoorsScroll();
            }}
            className="pointer-events-auto mb-4 inline-flex animate-bounce items-center gap-2 rounded-full border border-[#F5E9D3]/80 bg-[#5A1318]/95 px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] text-[#F5E9D3] shadow-[0_12px_28px_rgba(0,0,0,0.48)] transition hover:bg-[#420C10]"
          >
            <span>
              {locale === 'hi'
                ? 'दरवाज़ा खोलने के लिए स्क्रॉल या टैप करें'
                : 'Scroll or Tap to Open Doors'}
            </span>
            <ArrowDown className="h-4 w-4 text-[#F3CF7E]" />
          </button>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. SECTION 2: SCRATCH HEART, LIVE COUNTDOWN & OUR STORY               */}
      {/* ===================================================================== */}
      <section
        id="raj-story-sky"
        ref={skySectionRef}
        className="relative overflow-hidden bg-gradient-to-b from-[#F5E9D3] via-[#F7ECDA] to-[#EFE0C4] px-4 py-16 sm:py-20"
      >
        <div
          ref={skyBgRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20 will-change-transform"
          style={{ backgroundImage: "url('/assets/sky-fort.png')" }}
        />

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#5A1318]">
            {locale === 'hi' ? 'शुभ दिनांक व उलटी गिनती' : 'SAVE THE DATE & COUNTDOWN'}
          </p>
          <h3 className="mt-1 font-[family-name:var(--font-royal-display)] text-2xl font-bold text-[#4A2E1B] sm:text-3xl">
            {locale === 'hi' ? 'दिल को स्क्रैच कर शुभ दिन जानें' : 'Scratch the Golden Heart'}
          </h3>

          {/* Gold-Foil Scratch Heart Date Reveal */}
          <ScratchHeartDateReveal
            dateText={weddingDateSummary}
            cityText={cityVenueSummary}
            locale={locale}
          />

          {/* Live Royal Wedding Countdown */}
          <div className="mt-6 w-full max-w-lg rounded-2xl border border-[#C6923A]/65 bg-[#FFFDF8]/90 px-4 py-4 shadow-[0_14px_34px_rgba(74,46,27,0.16)] backdrop-blur-sm">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#5A1318]">
              {locale === 'hi' ? 'शुभ घड़ी की उलटी गिनती' : 'ROYAL WEDDING COUNTDOWN'}
            </p>
            <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
              {[
                { label: locale === 'hi' ? 'दिन' : 'Days', value: countdown.days },
                { label: locale === 'hi' ? 'घंटे' : 'Hours', value: countdown.hours },
                { label: locale === 'hi' ? 'मिनट' : 'Mins', value: countdown.minutes },
                { label: locale === 'hi' ? 'सेकंड' : 'Secs', value: countdown.seconds },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-xl border border-[#C6923A]/35 bg-[#F5E9D3]/70 py-2.5"
                >
                  <p className="font-[family-name:var(--font-royal-display)] text-2xl font-bold text-[#5A1318] sm:text-3xl">
                    {String(unit.value).padStart(2, '0')}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6D3E1C]">
                    {unit.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Couple & Families Story Medallion */}
          <div className="raj-cinematic-reveal mt-10 w-full max-w-3xl rounded-2xl border border-[#C6923A]/65 bg-[#FFFDF8]/95 p-6 text-left shadow-[0_18px_42px_rgba(58,28,12,0.18)] backdrop-blur-sm sm:p-8">
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#C6923A]">
              {locale === 'hi' ? 'हमारी कहानी एवं परिवार' : 'OUR STORY & BLESSINGS'}
            </p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-lg leading-relaxed text-[#4A2E1B] sm:text-xl">
              {raw.storyNarrative ||
                'Surrounded by timeless sandstone forts, golden desert sunsets, and cherished family traditions, we joyfully welcome you to celebrate our sacred union in the Pink City.'}
            </p>

            <div className="mt-5 grid gap-4 border-t border-[#C6923A]/30 pt-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#C6923A]/25 bg-[#F5E9D3]/45 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5A1318]">
                  {locale === 'hi' ? 'वर पक्ष' : 'Groom’s Family'}
                </p>
                <p className="mt-1 font-[family-name:var(--font-display)] text-base font-semibold text-[#4A2E1B]">
                  {groomParents}
                </p>
              </div>
              <div className="rounded-xl border border-[#C6923A]/25 bg-[#F5E9D3]/45 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5A1318]">
                  {locale === 'hi' ? 'वधू पक्ष' : 'Bride’s Family'}
                </p>
                <p className="mt-1 font-[family-name:var(--font-display)] text-base font-semibold text-[#4A2E1B]">
                  {brideParents}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection('raj-corridor')}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#C6923A]/60 bg-[#FAF2E3] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#5A1318] shadow-sm transition hover:bg-[#F5E9D3]"
            >
              <span>{locale === 'hi' ? 'शाही राजपथ पर आगे बढ़ें ↓' : 'Enter the Royal Roadway ↓'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. SECTION 3 & 4: THE ROYAL ROADWAY (ZOOM) & STAGGERED ITINERARY      */}
      {/* ===================================================================== */}
      <section
        id="raj-corridor"
        ref={corridorSectionRef}
        className="relative min-h-screen overflow-hidden border-t border-[#C6923A]/45 bg-[#331B0E]"
      >
        {/* Pinned Corridor Watercolor Zooming from scale 1 -> 1.35 */}
        <img
          ref={corridorBgRef}
          src="/assets/royal-corridor.png"
          alt="Grand pillared Rajasthani palace corridor with marigold garlands, camels, and brass diyas"
          className="absolute inset-0 h-full w-full origin-[50%_42%] object-cover will-change-transform"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#4A2E1B]/35 via-transparent to-[#2D1408]/65"
        />

        <div className="relative z-10 mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-4 py-16">
          {/* Initial Road Prompt */}
          <div
            ref={corridorIntroRef}
            className="pointer-events-none mb-6 text-center drop-shadow-[0_2px_12px_rgba(255,248,235,0.95)]"
          >
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#5A1318]">
              ↑
            </p>
            <p className="mt-1 inline-block rounded-xl border border-[#C6923A]/70 bg-[#F5E9D3]/95 px-5 py-2.5 font-[family-name:var(--font-royal-display)] text-sm font-bold uppercase tracking-[0.16em] text-[#4A2E1B] shadow-lg sm:text-base">
              STEP INTO THE ROYAL ROAD — SCROLL DOWN TO ENTER THE FESTIVITIES ↓
            </p>
          </div>

          {/* Royal Parchment Itinerary Revealed One-by-One */}
          <div
            ref={itineraryContainerRef}
            className="w-full max-w-2xl rounded-2xl border-2 border-[#C6923A] bg-[#FAF2E3]/95 p-5 shadow-[0_24px_60px_rgba(32,12,4,0.48)] backdrop-blur-md sm:p-7"
          >
            <div className="border-b border-[#C6923A]/40 pb-4 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#C6923A]">
                {locale === 'hi' ? 'मांगलिक वैवाहिक कार्यक्रम' : 'ROYAL CELEBRATION SCHEDULE'}
              </p>
              <h3 className="mt-1 font-[family-name:var(--font-royal-display)] text-2xl font-bold text-[#5A1318] sm:text-3xl">
                THE ROYAL ITINERARY &amp; EVENTS
              </h3>
            </div>

            <div className="mt-5 space-y-3.5">
              {events.map((ev, idx) => (
                <article
                  key={`${ev.eventName ?? 'event'}-${idx}`}
                  className="raj-event-card rounded-xl border border-[#C6923A]/55 bg-[#FFFDF8] p-4 shadow-sm transition hover:border-[#5A1318]/50"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C6923A] bg-[#F5E9D3] font-[family-name:var(--font-royal-display)] text-xs font-bold text-[#5A1318]">
                        0{idx + 1}
                      </span>
                      <div>
                        <h4 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#4A2E1B] sm:text-xl">
                          {ev.eventName}
                        </h4>
                        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[#7A4D26]">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-[#C6923A]" />
                            {ev.eventDate}
                          </span>
                          {ev.eventTime && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-[#C6923A]" />
                              {ev.eventTime}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#4A2E1B]/85">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#5A1318]" />
                          {ev.venueAddress}
                        </p>
                      </div>
                    </div>

                    {ev.dressCode && (
                      <span className="rounded-full border border-[#C6923A]/50 bg-[#F5E9D3]/70 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5A1318]">
                        {ev.dressCode}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. SECTION 5: THE MAJESTIC VENUE                                      */}
      {/* ===================================================================== */}
      <section
        id="raj-venue"
        className="relative min-h-[78vh] overflow-hidden border-t border-[#C6923A]/45 bg-[#EFE2C6]"
      >
        <img
          src="/assets/venue-palace.png"
          alt="The Palace of Jaipur courtyard with domes, scalloped arches, and lush fountains"
          className="raj-venue-bg h-[78vh] min-h-[540px] w-full object-cover will-change-transform"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-black/35"
        />

        {/* Floating Parchment Card on the Right */}
        <div className="absolute inset-0 mx-auto flex max-w-6xl items-center justify-center px-4 sm:justify-end sm:px-8">
          <div className="raj-cinematic-reveal w-full max-w-md rounded-2xl border-2 border-[#C6923A] bg-[#FAF2E3]/95 p-6 shadow-[0_22px_50px_rgba(32,12,4,0.45)] backdrop-blur-sm sm:p-7">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#C6923A]">
              {locale === 'hi' ? 'शाही विवाह स्थल' : 'THE ROYAL VENUE'}
            </p>
            <h3 className="mt-1 font-[family-name:var(--font-royal-display)] text-2xl font-bold text-[#5A1318]">
              THE PALACE OF JAIPUR
            </h3>

            <div className="mt-3 overflow-hidden rounded-xl border border-[#C6923A]/40">
              <img
                src="/assets/venue-palace.png"
                alt="Courtyard view of The Palace of Jaipur"
                className="h-36 w-full object-cover"
              />
            </div>

            <p className="mt-3.5 text-sm leading-relaxed text-[#4A2E1B]/90">
              {cityVenueSummary} — Heritage sandstone courtyards, scalloped Rajputana jharokhas,
              candlelit fountains, and lush royal gardens await our honored guests.
            </p>

            <a
              href={primaryMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6923A] px-5 py-3 text-xs font-bold uppercase tracking-[0.2em] text-[#2D1408] shadow-md transition hover:bg-[#B27E2A]"
            >
              <MapPin className="h-4 w-4" />
              {locale === 'hi' ? 'मैप पर स्थान देखें' : 'View on Map'}
            </a>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 6. SECTION 6: RAJASTHANI HERITAGE & HOSPITALITY (+ GALLERY)           */}
      {/* ===================================================================== */}
      <section
        id="raj-hospitality"
        className="border-t border-[#C6923A]/40 bg-[#FAF4E8] px-4 py-16 text-[#4A2E1B] sm:px-8 sm:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <div className="raj-cinematic-reveal text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#C6923A]">
              {locale === 'hi' ? 'मेहमानवाज़ी एवं आतिथ्य' : 'RAJASTHANI HERITAGE & DETAILS'}
            </p>
            <h3 className="mt-2 font-[family-name:var(--font-royal-display)] text-2xl font-bold text-[#5A1318] sm:text-4xl">
              EXPERIENCE THE RAJPUTANA HOSPITALITY
            </h3>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {/* Column 1: Travel Guidelines */}
            <div className="raj-hosp-card flex flex-col items-center rounded-2xl border border-[#C6923A]/35 bg-[#FFFDF8] p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex h-44 w-full items-center justify-center overflow-hidden rounded-xl bg-[#FAF4E8]">
                <img
                  src="/assets/heritage-travel.png"
                  alt="Vintage royal car and ceremonial procession for guest travel"
                  className="h-full w-full object-contain mix-blend-multiply"
                />
              </div>
              <h4 className="mt-4 font-[family-name:var(--font-royal-display)] text-lg font-bold text-[#5A1318]">
                Travel Guidelines
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-[#4A2E1B]/85">
                {raw.travelAirportNote ||
                  'Jaipur International Airport (JAI) is 25 minutes from the palace. Chauffeur-driven heritage cars will greet every arrival.'}
              </p>
            </div>

            {/* Column 2: Dress Code */}
            <div className="raj-hosp-card flex flex-col items-center rounded-2xl border border-[#C6923A]/35 bg-[#FFFDF8] p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex h-44 w-full items-center justify-center overflow-hidden rounded-xl bg-[#FAF4E8]">
                <img
                  src="/assets/heritage-dress.png"
                  alt="Bride and groom in royal Rajasthani ethnic wedding attire"
                  className="h-full w-full object-contain mix-blend-multiply"
                />
              </div>
              <h4 className="mt-4 font-[family-name:var(--font-royal-display)] text-lg font-bold text-[#5A1318]">
                Dress Code
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-[#4A2E1B]/85">
                Royal Traditional Attire — Bandhgala, Safa, embroidered Lehengas, Leheriya &amp;
                Bandhani weaves in golden, marigold, and crimson hues.
              </p>
            </div>

            {/* Column 3: Local Experiences */}
            <div className="raj-hosp-card flex flex-col items-center rounded-2xl border border-[#C6923A]/35 bg-[#FFFDF8] p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="flex h-44 w-full items-center justify-center overflow-hidden rounded-xl bg-[#FAF4E8]">
                <img
                  src="/assets/heritage-local.png"
                  alt="Sunlit Jaipur haveli and welcoming Rajasthani folk musicians"
                  className="h-full w-full object-contain mix-blend-multiply"
                />
              </div>
              <h4 className="mt-4 font-[family-name:var(--font-royal-display)] text-lg font-bold text-[#5A1318]">
                Local Experiences
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-[#4A2E1B]/85">
                {raw.travelStayNote ||
                  'Heritage palace suites reserved with traditional tilak welcome, folk manganiyar music, and curated Pink City haveli walks.'}
              </p>
            </div>
          </div>

          {/* Optional Couple / Admin-Uploaded Gallery */}
          {(heroPhotoUrl || storyPhotoUrl || galleryImages.length > 0) && (
            <div className="mt-12 rounded-2xl border border-[#C6923A]/35 bg-[#FFFDF8] p-6 shadow-sm">
              <p className="text-center text-xs font-bold uppercase tracking-[0.26em] text-[#5A1318]">
                {locale === 'hi' ? 'यादगार झलकियाँ' : 'COUPLE GALLERY & PORTRAITS'}
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {heroPhotoUrl && !heroPhotoUrl.endsWith('majestic-palace-venue.jpg') && (
                  <img
                    src={heroPhotoUrl}
                    alt={`${brideName} & ${groomName}`}
                    className="h-60 w-full rounded-xl border border-[#C6923A]/30 object-cover"
                  />
                )}
                {storyPhotoUrl && (
                  <img
                    src={storyPhotoUrl}
                    alt={`${brideName} & ${groomName} story`}
                    className="h-60 w-full rounded-xl border border-[#C6923A]/30 object-cover"
                  />
                )}
                {galleryImages.map((imgUrl, idx) => (
                  <img
                    key={`gallery-${idx}`}
                    src={imgUrl}
                    alt={`Gallery memory ${idx + 1}`}
                    className="h-60 w-full rounded-xl border border-[#C6923A]/30 object-cover"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 7. SECTION 7: RSVP & CELEBRATION FINALE                               */}
      {/* ===================================================================== */}
      <section
        id="raj-rsvp"
        className="relative overflow-hidden bg-[#5A1318] px-4 py-16 text-[#F5E9D3] sm:px-8 sm:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-95"
          style={{ backgroundImage: "url('/assets/rsvp-border.png')" }}
        />

        <div className="raj-cinematic-reveal relative z-10 mx-auto max-w-xl rounded-2xl border-2 border-[#C6923A] bg-[#FAF2E3] p-6 text-center text-[#4A2E1B] shadow-[0_24px_60px_rgba(0,0,0,0.5)] sm:p-9">
          <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#5A1318]">
            JOIN US IN CELEBRATION • KINDLY RSVP
          </p>
          <h3 className="mt-2 font-[family-name:var(--font-royal-display)] text-2xl font-bold text-[#4A2E1B] sm:text-3xl">
            {locale === 'hi' ? `${rsvpDeadline} तक सूचित करें` : `Reply by ${rsvpDeadline}`}
          </h3>
          <p className="mt-1 text-xs font-semibold text-[#8A5A2B]">
            Warmly Hosted by {rsvpHosts}
          </p>

          {rsvpToast && (
            <div
              role="status"
              className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-emerald-700/30 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900 shadow-sm"
            >
              <Check className="h-4 w-4 shrink-0 text-emerald-700" />
              <span>{rsvpToast}</span>
            </div>
          )}

          <form onSubmit={handleRsvpSubmit} className="mt-6 space-y-3.5 text-left">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAttendance('accept')}
                className={`rounded-lg border px-3 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                  attendance === 'accept'
                    ? 'border-[#5A1318] bg-[#5A1318] text-[#F5E9D3]'
                    : 'border-[#C6923A]/50 bg-white text-[#4A2E1B]'
                }`}
              >
                Joyfully Accepts
              </button>
              <button
                type="button"
                onClick={() => setAttendance('decline')}
                className={`rounded-lg border px-3 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                  attendance === 'decline'
                    ? 'border-[#5A1318] bg-[#5A1318] text-[#F5E9D3]'
                    : 'border-[#C6923A]/50 bg-white text-[#4A2E1B]'
                }`}
              >
                Regretfully Declines
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Full Name"
                className="w-full rounded-lg border border-[#C6923A]/55 bg-white px-3.5 py-2.5 text-sm text-[#4A2E1B] focus:border-[#5A1318] focus:outline-none"
              />
              <input
                type="text"
                value={guestContact}
                onChange={(e) => setGuestContact(e.target.value)}
                placeholder="Email / Phone Number"
                className="w-full rounded-lg border border-[#C6923A]/55 bg-white px-3.5 py-2.5 text-sm text-[#4A2E1B] focus:border-[#5A1318] focus:outline-none"
              />
            </div>

            <textarea
              rows={3}
              value={guestMessage}
              onChange={(e) => setGuestMessage(e.target.value)}
              placeholder="Guest Message, arrival time, or warm wishes…"
              className="w-full rounded-lg border border-[#C6923A]/55 bg-white px-3.5 py-2.5 text-sm text-[#4A2E1B] focus:border-[#5A1318] focus:outline-none"
            />

            <button
              type="submit"
              className="w-full rounded-lg bg-[#C6923A] px-5 py-3 font-[family-name:var(--font-royal-display)] text-sm font-bold uppercase tracking-[0.2em] text-[#2D1408] shadow-md transition hover:bg-[#B27E2A]"
            >
              SEND RSVP
            </button>
          </form>
        </div>
      </section>

      {/* Dark Maroon Royal Footer */}
      <footer className="border-t border-[#C6923A]/35 bg-[#3B090D] px-4 py-6 text-center text-xs text-[#F5E9D3]/85">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-5 font-semibold uppercase tracking-[0.16em]">
          <a href="#raj-entrance" className="hover:text-[#C6923A]">
            Home
          </a>
          <a href="#raj-story-sky" className="hover:text-[#C6923A]">
            Our Story
          </a>
          <a href="#raj-corridor" className="hover:text-[#C6923A]">
            Events
          </a>
          <a href="#raj-venue" className="hover:text-[#C6923A]">
            Venue
          </a>
          <a href="#raj-hospitality" className="hover:text-[#C6923A]">
            Gallery
          </a>
          <a href="#raj-rsvp" className="hover:text-[#C6923A]">
            RSVP
          </a>
        </div>
        <p className="mt-3 text-[11px] uppercase tracking-[0.24em] text-[#C6923A]">
          ॥ पधारो म्हारे देश ॥ • RoyalRiwaaz Rajasthani Heritage
        </p>
      </footer>
    </div>
  );
}
