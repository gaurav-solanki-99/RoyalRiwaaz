import Link from 'next/link';
import { Film, FileText, Globe, Play, Sparkles } from 'lucide-react';
import { LanguageCode, TemplateFormat, type TemplateSummary } from '@wedding/shared-types';
import { formatInrFromPaise } from '@wedding/shared-utils';
import { buildTemplateOrderWhatsAppUrl } from '@/lib/whatsapp';

interface PhoneThemeVisual {
  screenClass: string;
  textClass: string;
  accentClass: string;
  motif: 'palace-peach' | 'palace-scarlet' | 'palace-navy' | 'ivory-arch' | 'floral-gold' | 'kundan-crimson';
  couplePrimary: string;
  coupleSecondary: string;
  venueLine: string;
  dateLine: string;
}

function getTemplateVisualTheme(template: TemplateSummary): PhoneThemeVisual {
  const slug = template.slug.toLowerCase();

  if (slug.includes('velvet-arch')) {
    return {
      screenClass: 'bg-gradient-to-b from-[#6B0D18] via-[#3B060C] to-[#1E0306]',
      textClass: 'text-[#F5D692]',
      accentClass: 'text-[#D4A857]',
      motif: 'kundan-crimson',
      couplePrimary: 'Aarav',
      coupleSecondary: 'Vanshika',
      venueLine: 'The Grand Ballroom',
      dateLine: '01.25.2027',
    };
  }

  if (slug.includes('farmaan')) {
    return {
      screenClass: 'bg-gradient-to-b from-[#070505] via-[#1B090C] to-[#0A0606]',
      textClass: 'text-[#F3D89A]',
      accentClass: 'text-[#D4A857]',
      motif: 'kundan-crimson',
      couplePrimary: 'Rahul',
      coupleSecondary: 'Ananya',
      venueLine: 'Hotel Radisson Blu, Mumbai',
      dateLine: '21st Oct 2027',
    };
  }

  if (slug.includes('rajasthani')) {
    return {
      screenClass: 'bg-gradient-to-b from-[#F9CA7A] via-[#D99B4E] to-[#7A1C24]',
      textClass: 'text-[#2B1610]',
      accentClass: 'text-[#7A1C24]',
      motif: 'palace-scarlet',
      couplePrimary: 'Ananya',
      coupleSecondary: 'Aarav',
      venueLine: 'The Palace of Jaipur, Rajasthan',
      dateLine: '25th Nov 2027',
    };
  }

  if (slug.includes('sand')) {
    return {
      screenClass: 'bg-gradient-to-b from-[#F7F3EC] via-[#EFE8DC] to-[#E6DDD0]',
      textClass: 'text-[#26221E]',
      accentClass: 'text-[#9C5A3C]',
      motif: 'ivory-arch',
      couplePrimary: 'Ananya',
      coupleSecondary: 'Aarav',
      venueLine: 'The Oberoi Udaivilas, Udaipur',
      dateLine: '17 – 19 Dec 2026',
    };
  }

  if (slug.includes('minimal') || slug.includes('ivory')) {
    return {
      screenClass: 'bg-gradient-to-b from-[#F5EFE4] via-[#FAF6EE] to-[#ECE2D0]',
      textClass: 'text-[#3A2E25]',
      accentClass: 'text-[#8C6D3F]',
      motif: 'ivory-arch',
      couplePrimary: 'Ananya',
      coupleSecondary: 'Aarav',
      venueLine: 'Taj Palace, New Delhi',
      dateLine: '18th Dec 2026',
    };
  }

  if (slug.includes('midnight') || slug.includes('destination') || slug.includes('jaipur')) {
    return {
      screenClass: 'bg-gradient-to-b from-[#0E1E3E] via-[#132952] to-[#0A1429]',
      textClass: 'text-[#F8EED8]',
      accentClass: 'text-[#E3B866]',
      motif: 'palace-navy',
      couplePrimary: 'ANANYA',
      coupleSecondary: 'AARAV',
      venueLine: 'Rambagh Palace, Jaipur',
      dateLine: '22nd Dec 2026',
    };
  }

  if (slug.includes('marigold') || slug.includes('floral')) {
    return {
      screenClass: 'bg-gradient-to-b from-[#F9DFC7] via-[#F4C4A8] to-[#E8A58C]',
      textClass: 'text-[#4F1D19]',
      accentClass: 'text-[#8D3B26]',
      motif: 'palace-peach',
      couplePrimary: 'Ananya',
      coupleSecondary: 'Aarav',
      venueLine: 'The Oberoi Udaivilas',
      dateLine: '17th Dec 2026',
    };
  }

  if (slug.includes('vedic') || slug.includes('kundan')) {
    return {
      screenClass: 'bg-gradient-to-b from-[#6B131D] via-[#4D0D14] to-[#2B060A]',
      textClass: 'text-[#FFF4DC]',
      accentClass: 'text-[#E5BD67]',
      motif: 'kundan-crimson',
      couplePrimary: 'अनन्या',
      coupleSecondary: 'आरव',
      venueLine: 'उदयपुर पैलेस लॉन्स',
      dateLine: '18 दिसम्बर 2026',
    };
  }

  return {
    screenClass: 'bg-gradient-to-b from-[#F7E5D0] via-[#E9C39F] to-[#C88E68]',
    textClass: 'text-[#4D1719]',
    accentClass: 'text-[#844F23]',
    motif: 'palace-scarlet',
    couplePrimary: 'Ananya',
    coupleSecondary: 'Aarav',
    venueLine: 'The Oberoi Udaivilas, Udaipur',
    dateLine: '18th Dec 2026',
  };
}

function FormatSmallIcon({ format }: { format: TemplateFormat }) {
  if (format === TemplateFormat.WEB) return <Globe className="h-3 w-3" />;
  if (format === TemplateFormat.VIDEO) return <Film className="h-3 w-3" />;
  return <FileText className="h-3 w-3" />;
}

function PhoneMotifArtwork({
  motif,
  slug,
}: {
  motif: PhoneThemeVisual['motif'];
  slug: string;
}) {
  if (slug.toLowerCase().includes('sand')) {
    return (
      <div className="relative mx-auto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/design-materials/sand/envelope-closed.png"
          alt="Mandala wedding invitation envelope"
          className="mx-auto h-28 w-24 rounded border border-[#8A6D4B]/30 object-cover shadow-md"
        />
      </div>
    );
  }

  if (motif === 'ivory-arch') {
    return (
      <svg viewBox="0 0 200 130" className="mx-auto h-28 w-40 opacity-90" aria-hidden="true">
        <rect x="35" y="102" width="130" height="12" rx="2" fill="#D9CEBC" />
        <path
          d="M52 102 V54 C52 24 148 24 148 54 V102 Z"
          fill="#EFE7D8"
          stroke="#B59B72"
          strokeWidth="2.5"
        />
        <path
          d="M66 102 V58 C66 36 134 36 134 58 V102 Z"
          fill="#DFCDAE"
          opacity="0.7"
        />
        <circle cx="88" cy="68" r="7" fill="#A68251" />
        <path d="M77 102 C77 83 99 83 99 102 Z" fill="#A68251" />
        <circle cx="112" cy="66" r="7" fill="#8C673A" />
        <path d="M101 102 C101 81 123 81 123 102 Z" fill="#8C673A" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 220 130" className="mx-auto h-28 w-44 opacity-90" aria-hidden="true">
      {/* Royal Palace Domes Silhouette */}
      <path
        d="M25 112 V72 H45 V56 C45 45 58 45 58 56 V72 H72 V44 C72 20 148 20 148 44 V72 H162 V56 C162 45 175 45 175 56 V72 H195 V112 Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <path
        d="M90 112 V82 C90 66 130 66 130 82 V112 Z"
        fill="currentColor"
        fillOpacity="0.28"
      />
      <circle cx="110" cy="18" r="3" fill="currentColor" fillOpacity="0.65" />
      <circle cx="51" cy="40" r="2.2" fill="currentColor" fillOpacity="0.55" />
      <circle cx="169" cy="40" r="2.2" fill="currentColor" fillOpacity="0.55" />
    </svg>
  );
}

export function TemplateCard({ template }: { template: TemplateSummary }) {
  const visual = getTemplateVisualTheme(template);
  const previewHref = `/templates/${template.slug}/preview`;
  const whatsappOrderHref = buildTemplateOrderWhatsAppUrl({
    titleEn: template.titleEn,
    slug: template.slug,
    format: template.format,
    supportedLanguage: template.supportedLanguage,
    priceInr: template.priceInr,
  });

  return (
    <div className="group flex flex-col items-center text-center">
      {/* Sleek iPhone Mockup Frame */}
      <div className="relative w-full max-w-[265px] rounded-[2.4rem] border-[7px] border-[#1f242d] bg-[#1f242d] p-[2px] shadow-xl transition-transform duration-300 group-hover:-translate-y-1.5">
        {/* Top Dynamic Island Notch */}
        <div className="pointer-events-none absolute left-1/2 top-2.5 z-20 flex h-4 w-20 -translate-x-1/2 items-center justify-end rounded-full bg-black px-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#1d2d44]" />
        </div>

        {/* Phone Screen */}
        <div
          className={`relative flex aspect-[9/17] w-full flex-col justify-between overflow-hidden rounded-[1.9rem] px-4 pb-5 pt-10 ${visual.screenClass} ${visual.textClass}`}
        >
          {/* Subtle Repeated Diagonal Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex -rotate-12 select-none flex-col items-center justify-center gap-6 opacity-[0.06]"
          >
            <span className="text-lg font-bold tracking-[0.35em]">ROYALRIWAAZ</span>
            <span className="text-lg font-bold tracking-[0.35em]">ROYALRIWAAZ</span>
          </div>

          {/* Couple Headline + Event Info */}
          <div className="relative z-10 space-y-1">
            <p className={`text-[9px] font-semibold uppercase tracking-[0.25em] ${visual.accentClass}`}>
              {template.format} INVITATION
            </p>
            <h3 className="font-display text-2xl italic leading-tight">
              {visual.couplePrimary}
              <span className={`block text-xs not-italic ${visual.accentClass}`}>weds</span>
              {visual.coupleSecondary}
            </h3>
            <p className="pt-1 text-[10px] font-medium opacity-85">{visual.dateLine}</p>
            <p className="text-[9px] opacity-75">{visual.venueLine}</p>
          </div>

          {/* Center Architectural Motif or Video Play Cue */}
          <div className="relative z-10 my-auto flex flex-col items-center justify-center py-2">
            <PhoneMotifArtwork motif={visual.motif} slug={template.slug} />
            {template.format === TemplateFormat.VIDEO && (
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-black/35 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                <Play className="h-2.5 w-2.5 fill-current" /> Video Reel
              </span>
            )}
          </div>

          {/* Countdown Strip & Action CTA Buttons */}
          <div className="relative z-10 space-y-2.5">
            <div className="grid grid-cols-4 gap-1 text-[8px] uppercase tracking-wider opacity-75">
              <div>
                <span className="block text-[11px] font-semibold">06</span>Days
              </div>
              <div>
                <span className="block text-[11px] font-semibold">07</span>Hrs
              </div>
              <div>
                <span className="block text-[11px] font-semibold">44</span>Min
              </div>
              <div>
                <span className="block text-[11px] font-semibold">19</span>Sec
              </div>
            </div>

            {/* Always accessible on touch + highlighted on hover, matching reference phone #2 */}
            <div className="space-y-1.5 pt-1 opacity-95 transition-opacity duration-200 sm:opacity-90 sm:group-hover:opacity-100">
              <Link
                href={previewHref}
                className="block w-full rounded border border-current/60 bg-black/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm transition hover:bg-black/45"
              >
                LIVE PREVIEW
              </Link>
              <a
                href={whatsappOrderHref}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full rounded bg-emerald-700 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white shadow transition hover:bg-emerald-800"
              >
                ORDER ON WHATSAPP
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Badges & Typography matching reference screenshot */}
      <div className="mt-3.5 w-full max-w-[265px] space-y-1.5">
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {template.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded bg-[#7C2D12] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              <Sparkles className="h-2.5 w-2.5" /> FEATURED
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded bg-[#0F4C5C] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            <FormatSmallIcon format={template.format} /> {template.format}
          </span>
          <span className="rounded bg-[#2B2D42] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
            {template.supportedLanguage === LanguageCode.BOTH
              ? 'EN + HI'
              : template.supportedLanguage}
          </span>
        </div>

        <Link
          href={`/templates/${template.slug}`}
          className="block font-display text-lg font-medium italic text-brand-ink hover:text-brand-maroon"
        >
          {template.titleEn}
        </Link>

        {template.descriptionEn && (
          <p className="line-clamp-2 text-xs text-brand-ink/70">{template.descriptionEn}</p>
        )}

        <div className="flex items-center justify-center gap-2 pt-0.5 text-sm">
          <span className="font-semibold text-brand-maroon">
            {formatInrFromPaise(template.priceInr)}
          </span>
          {template.mrpInr && template.mrpInr > template.priceInr && (
            <span className="text-xs text-brand-ink/45 line-through">
              {formatInrFromPaise(template.mrpInr)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
