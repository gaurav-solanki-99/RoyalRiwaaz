import {
  ArrowDown,
  CalendarDays,
  Heart,
  Image as ImageIcon,
  Mail,
  MessageCircle,
  PenLine,
  Share2,
  Smartphone,
} from 'lucide-react';
import { Button } from '@wedding/ui';
import { VENDOR_WHATSAPP_DISPLAY, VENDOR_WHATSAPP_E164 } from '@/lib/whatsapp';

const HERO_FEATURES = [
  { icon: PenLine, label: 'BEAUTIFUL TEMPLATES' },
  { icon: ImageIcon, label: 'ADD PHOTOS, VIDEOS & STORY' },
  { icon: CalendarDays, label: 'EVENT DETAILS & TIMELINE' },
  { icon: Mail, label: 'RSVP MANAGEMENT' },
  { icon: Share2, label: 'SHARE WITH FAMILY & FRIENDS' },
  { icon: Smartphone, label: 'MOBILE FRIENDLY' },
] as const;

function BotanicalLeafFiligree({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 140"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8 130C22 92 48 56 96 20M34 92C20 82 14 68 18 52M54 66C38 56 34 40 42 24M74 42C88 46 102 42 112 30M52 72C70 78 86 74 98 60M28 104C48 112 68 108 82 94"
        stroke="#C9A65B"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
      <ellipse cx="18" cy="54" rx="7" ry="12" transform="rotate(-24 18 54)" stroke="#C9A65B" strokeOpacity="0.45" />
      <ellipse cx="42" cy="26" rx="6" ry="11" transform="rotate(-18 42 26)" stroke="#C9A65B" strokeOpacity="0.45" />
      <ellipse cx="94" cy="60" rx="6" ry="11" transform="rotate(42 94 60)" stroke="#C9A65B" strokeOpacity="0.45" />
      <ellipse cx="78" cy="96" rx="7" ry="11" transform="rotate(52 78 96)" stroke="#C9A65B" strokeOpacity="0.45" />
    </svg>
  );
}

export function HeroSection() {
  const whatsappOrderUrl = `https://wa.me/${VENDOR_WHATSAPP_E164}?text=${encodeURIComponent(
    'Namaste! I want to order a custom Wedding Website.',
  )}`;

  return (
    <section
      id="wedding-websites"
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#FBF7EE] px-4 py-8 sm:px-6 lg:px-10 lg:py-10"
    >
      {/* Soft Sunlit Background Texture */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url('/design-materials/sand/template-bg.avif')" }}
        />
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#E9D7B4]/45 blur-3xl" />
        <div className="absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-[#DFD2B8]/35 blur-3xl" />
      </div>

      {/* Main Split Content */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-12 lg:gap-8">
        {/* LEFT COLUMN: Editorial Title & 6 Feature Icons */}
        <div className="flex flex-col items-center text-center lg:col-span-5 lg:items-start lg:text-left">
          <p className="mb-4 font-display text-4xl font-bold tracking-[0.08em] text-[#183123] sm:text-5xl">
            Royal<span className="text-[#9A7A3A]">Riwaaz</span>
          </p>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#3A3027]">
            CREATE YOUR OWN
          </p>

          <div className="my-2 flex w-48 items-center gap-2 text-[#9A7A3A]">
            <span className="h-px flex-1 bg-[#9A7A3A]/50" />
            <Heart className="h-3 w-3 fill-[#9A7A3A]" />
            <span className="h-px flex-1 bg-[#9A7A3A]/50" />
          </div>

          <h1 className="font-display leading-[0.95] tracking-tight">
            <span className="block text-5xl font-semibold italic text-[#183123] sm:text-6xl xl:text-[4.15rem]">
              Wedding
            </span>
            <span className="mt-1 block text-5xl font-medium text-[#9A7A3A] sm:text-6xl xl:text-[4rem]">
              Website
            </span>
          </h1>

          <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4C4136]">
            YOUR LOVE STORY, BEAUTIFULLY ONLINE
          </p>

          <div className="mb-5 mt-2 flex w-48 items-center gap-2 text-[#9A7A3A]">
            <span className="h-px flex-1 bg-[#9A7A3A]/50" />
            <Heart className="h-3 w-3 fill-[#9A7A3A]" />
            <span className="h-px flex-1 bg-[#9A7A3A]/50" />
          </div>

          {/* 6 Feature Icon Rows */}
          <ul className="w-full max-w-sm space-y-2.5 text-left">
            {HERO_FEATURES.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#183123] text-[#E3C173] shadow-sm ring-1 ring-[#9A7A3A]/35">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#26201B] sm:text-xs">
                  {label}
                </span>
              </li>
            ))}
          </ul>

          {/* Action Buttons */}
          <div className="mt-7 flex w-full max-w-sm flex-col gap-2.5 sm:flex-row">
            <a href="#templates" className="flex-1">
              <Button
                variant="primary"
                size="md"
                className="w-full gap-2 bg-[#183123] text-[#FBF7EE] hover:bg-[#102318]"
              >
                Explore Templates <ArrowDown className="h-4 w-4" />
              </Button>
            </a>
            <a
              href={whatsappOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1"
            >
              <Button
                variant="outline"
                size="md"
                className="w-full gap-1.5 border-[#183123]/40 text-[#183123] hover:bg-[#183123]/5"
              >
                <MessageCircle className="h-4 w-4 text-emerald-700" />
                WhatsApp Order
              </Button>
            </a>
          </div>
        </div>

        {/* RIGHT COLUMN: Laptop + Overlapping Phone Responsive Wedding Website Showcase */}
        <div className="relative mx-auto w-full max-w-[600px] pb-8 pt-2 lg:col-span-7">
          {/* Laptop Chassis */}
          <div className="relative mx-auto w-[94%] sm:w-[92%]">
            <div className="overflow-hidden rounded-t-2xl border-[7px] border-[#1A1D1F] bg-[#162E21] shadow-[0_26px_65px_rgba(24,49,35,0.26)]">
              {/* Mini Laptop Screen Content */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#173223] via-[#13291D] to-[#0D1E15] text-[#F6EFE1]">
                <BotanicalLeafFiligree className="pointer-events-none absolute -left-3 -top-2 h-32 w-28 opacity-75" />
                <BotanicalLeafFiligree className="pointer-events-none absolute -bottom-3 -left-2 h-32 w-28 rotate-180 opacity-65" />

                {/* Website Top Navigation inside Laptop */}
                <div className="relative z-10 flex items-center justify-between border-b border-[#C9A65B]/20 px-4 py-2 text-[9px] sm:px-6 sm:py-2.5">
                  <span className="font-display tracking-[0.18em] text-[#E6C987]">
                    ANANYA &amp; AARAV
                  </span>
                  <div className="hidden items-center gap-3 text-[8px] uppercase tracking-[0.16em] text-[#F6EFE1]/75 sm:flex">
                    <span>Home</span>
                    <span>Story</span>
                    <span>Gallery</span>
                    <span>Timeline</span>
                    <span>RSVP</span>
                  </div>
                  <span className="rounded-full border border-[#C9A65B]/45 px-2 py-0.5 text-[8px] text-[#E6C987]">
                    EN / हिं
                  </span>
                </div>

                {/* Laptop Screen Two-Column Couple Invitation Hero */}
                <div className="relative z-10 grid h-[calc(100%-34px)] grid-cols-12 items-center gap-2 px-5 pb-3 pt-2 sm:px-7">
                  <div className="col-span-6 flex flex-col items-center justify-center text-center">
                    <p className="font-display text-2xl italic leading-tight text-[#FBF7EE] sm:text-3xl">
                      Ananya
                    </p>
                    <div className="my-1 flex items-center gap-1.5 text-[#E3C173]">
                      <Heart className="h-3.5 w-3.5 fill-[#FBF7EE] text-[#FBF7EE]" />
                      <Heart className="h-2.5 w-2.5 text-[#E3C173]" />
                    </div>
                    <p className="font-display text-2xl italic leading-tight text-[#FBF7EE] sm:text-3xl">
                      Aarav
                    </p>

                    <p className="mt-2.5 text-[7px] font-medium uppercase tracking-[0.2em] text-[#E6C987]/90 sm:text-[8px]">
                      7:00 PM ONWARDS
                      <br />
                      THE OBEROI UDAIVILAS
                    </p>
                    <p className="mt-1.5 font-display text-xs tracking-[0.18em] text-[#FBF7EE] sm:text-sm">
                      17 . 12 . 2026
                    </p>

                    <span className="mt-2.5 inline-block rounded-full bg-[#6E8664] px-4 py-1 text-[8px] font-semibold uppercase tracking-[0.22em] text-white shadow">
                      RSVP
                    </span>
                  </div>

                  {/* Couple Portrait with Sunlit Brush Glow */}
                  <div className="col-span-6 flex h-full items-center justify-center py-2">
                    <div className="relative h-full max-h-[210px] w-full overflow-hidden rounded-[44%_56%_48%_52%/46%_44%_56%_54%] ring-2 ring-[#C9A65B]/45 shadow-[0_0_40px_rgba(227,193,115,0.28)]">
                      <div
                        role="img"
                        aria-label="Indian bride and groom portrait in golden hour sunlight"
                        className="h-full w-full bg-cover bg-center"
                        style={{ backgroundImage: "url('/design-materials/hero-couple.jpg')" }}
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#13291D]/45 via-transparent to-transparent" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Laptop Aluminum Base Lip */}
            <div className="mx-auto h-3.5 w-[106%] -translate-x-[3%] rounded-b-xl bg-gradient-to-b from-[#DDD8CF] via-[#C6C0B6] to-[#989288] shadow-lg">
              <div className="mx-auto h-1 w-16 rounded-b-md bg-[#857F75]" />
            </div>
          </div>

          {/* Overlapping Mobile Phone Mockup */}
          <div className="absolute -bottom-1 right-0 z-20 w-[124px] sm:right-2 sm:w-[150px]">
            <div className="overflow-hidden rounded-[1.5rem] border-[4px] border-[#1A1D1F] bg-[#162E21] shadow-[0_18px_40px_rgba(18,30,22,0.42)]">
              {/* Top Phone Notch */}
              <div className="flex items-center justify-between bg-[#102218] px-3 py-1.5">
                <span className="font-display text-[7px] tracking-[0.14em] text-[#E6C987]">
                  ANANYA &amp; AARAV
                </span>
                <span className="h-1 w-3 rounded-full bg-[#E6C987]/60" />
              </div>

              <div className="flex flex-col items-center px-2.5 pb-3 pt-2 text-center text-[#FBF7EE]">
                <div
                  role="img"
                  aria-label="Mobile view of couple wedding portrait"
                  className="h-24 w-full rounded-xl bg-cover bg-center ring-1 ring-[#C9A65B]/45 sm:h-28"
                  style={{ backgroundImage: "url('/design-materials/hero-couple.jpg')" }}
                />
                <p className="mt-2 font-display text-base italic leading-tight">
                  Ananya <span className="text-xs not-italic text-[#E3C173]">♥</span> Aarav
                </p>
                <p className="mt-1 text-[7px] tracking-[0.18em] text-[#E6C987]">17 . 12 . 2026</p>
                <span className="mt-2 rounded-full bg-[#6E8664] px-3.5 py-0.5 text-[7px] font-semibold uppercase tracking-[0.2em] text-white">
                  RSVP
                </span>
              </div>
            </div>
          </div>

          {/* Subtle Golden Rings & WhatsApp Note under Mockup */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-[#6E6050] lg:justify-start lg:pl-4">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#C99B3B]/60 text-[10px] text-[#9A7A3A]">
              ∞
            </span>
            <span>
              Desktop &amp; Mobile responsive • Order directly on{' '}
              <strong className="text-[#183123]">{VENDOR_WHATSAPP_DISPLAY}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Anchor to Templates */}
      <div className="relative z-10 pt-4 text-center">
        <a
          href="#templates"
          className="animate-sand-float inline-flex flex-col items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#183123]/75 transition hover:text-[#183123]"
        >
          <span>Scroll to Templates</span>
          <ArrowDown className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
