'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, FileText, Film, Globe, Pause, Play, Sparkles } from 'lucide-react';
import { LanguageCode, TemplateFormat, type PublicWebInvitationDto } from '@wedding/shared-types';
import { Badge, Button } from '@wedding/ui';
import { WebInvitationRenderer } from '@/features/invitations/WebInvitationRenderer';

export interface TemplateVisualPreviewProps {
  format: TemplateFormat;
  titleEn: string;
  titleHi: string;
  templateSlug?: string;
  supportedLanguage?: LanguageCode;
  isAnimated?: boolean;
  webThemeKey?: string | null;
  animationConfig?: Record<string, unknown> | null;
  layoutConfig?: Record<string, unknown> | null;
  themeConfig?: Record<string, unknown> | null;
  compact?: boolean;
  standalone?: boolean;
}

const VIDEO_SCENES = [
  {
    tagEn: 'Scene 1 • Save the Date',
    tagHi: 'दृश्य 1 • शुभ आमंत्रण',
    headline: 'Ananya & Aarav',
    subtext: '18 December 2026 • Udaipur',
    bgClass: 'from-brand-maroon via-[#5a141b] to-[#2a0a0e]',
  },
  {
    tagEn: 'Scene 2 • Family Blessings',
    tagHi: 'दृश्य 2 • स्नेहिल परिवार',
    headline: 'Sharma & Verma Families',
    subtext: 'Haldi • Mehendi • Sangeet • Shubh Vivah',
    bgClass: 'from-[#6f1d24] via-brand-maroon to-[#3a1116]',
  },
  {
    tagEn: 'Scene 3 • Royal Venue',
    tagHi: 'दृश्य 3 • विवाह स्थल',
    headline: 'The Oberoi Udaivilas',
    subtext: '7:30 PM Onwards • R.S.V.P. Requested',
    bgClass: 'from-[#4f151b] via-[#7c1d26] to-[#23090c]',
  },
] as const;

export function TemplateVisualPreview({
  format,
  titleEn,
  titleHi,
  templateSlug = 'sample-template',
  supportedLanguage = LanguageCode.BOTH,
  isAnimated = true,
  webThemeKey = 'royal-udaipur-v1',
  animationConfig = null,
  layoutConfig = { navigationStyle: 'top-tabs' },
  themeConfig = null,
  compact = false,
  standalone = false,
}: TemplateVisualPreviewProps) {
  const [videoSceneIndex, setVideoSceneIndex] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [pdfPage, setPdfPage] = useState<1 | 2>(1);

  useEffect(() => {
    if (format !== TemplateFormat.VIDEO || !videoPlaying) return;
    const timer = setInterval(() => {
      setVideoSceneIndex((prev) => (prev + 1) % VIDEO_SCENES.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [format, videoPlaying]);

  if (format === TemplateFormat.WEB) {
    const sampleWebInvitation: PublicWebInvitationDto = {
      slug: 'sample-preview',
      language: supportedLanguage,
      templateSlug,
      templateTitleEn: titleEn,
      templateTitleHi: titleHi,
      webThemeKey: webThemeKey || 'royal-udaipur-v1',
      isAnimated,
      animationConfig,
      layoutConfig: layoutConfig ?? { navigationStyle: 'top-tabs' },
      themeConfig,
      webPayload:
        webThemeKey === 'royal-velvet-arch-v1'
          ? {
              brideName: 'Vanshika Kapoor',
              groomName: 'Aarav Mehta',
              welcomeLineEn: 'Welcome to the Celebration',
              brideParents: 'A vision of grace, beauty, and joyful laughter.',
              groomParents: 'A man of charm, warmth, and enduring love.',
              rsvpHosts: 'The Mehta & Kapoor Families',
              rsvpDeadline: 'December 20',
              weddingDateSummary: '01.25.2027',
              cityVenueSummary: 'The Grand Ballroom • 250 Palace Drive',
              events: [
                {
                  eventName: 'Sangeet & Music Night',
                  eventDate: 'Jan 24, 2027',
                  eventTime: '7:00 PM',
                  venueAddress: 'Grand Ballroom',
                  dressCode: 'Music, Dance & Celebration',
                },
                {
                  eventName: 'Haldi & Mehendi',
                  eventDate: 'Jan 25, 2027',
                  eventTime: '10:00 AM',
                  venueAddress: 'Palace Courtyard',
                  dressCode: 'Henna & Yellow Rituals',
                },
                {
                  eventName: 'The Wedding Ceremony',
                  eventDate: 'Jan 25, 2027',
                  eventTime: '4:00 PM',
                  venueAddress: 'Sacred Mandap',
                  dressCode: 'Eternal Vows under the Golden Arch',
                  mapsUrl: 'https://maps.google.com/?q=250+Palace+Drive+Udaipur',
                },
                {
                  eventName: 'Grand Reception',
                  eventDate: 'Jan 25, 2027',
                  eventTime: '8:00 PM',
                  venueAddress: 'Royal Banquet Hall',
                  dressCode: 'A Night of Feasting & Dancing',
                },
              ],
            }
          : webThemeKey === 'royal-farmaan-v1'
          ? {
              brideName: 'Ananya Verma',
              groomName: 'Rahul Sharma',
              welcomeLineEn: 'We cordially invite you to the wedding of',
              coupleQuote: 'Two hearts, one timeless royal journey.',
              brideParents: 'Smt. Sunita & Shri Rajesh Verma',
              groomParents: 'Smt. Kavita & Shri Suresh Sharma',
              rsvpHosts: 'The Sharma & Verma Families',
              weddingDateSummary: '21 October 2027',
              cityVenueSummary: 'Hotel Radisson Blu, Mumbai',
              heroPhotoUrl: '/assets/farmaan/couple-hero.png',
              events: [
                {
                  eventName: 'Mehendi Ceremony',
                  eventDate: '20 October 2027',
                  eventTime: '4:00 PM onwards',
                  venueAddress: 'Radisson Hotel, Mumbai',
                  dressCode: 'Shades of Green & Yellow',
                },
                {
                  eventName: 'Haldi Ceremony',
                  eventDate: '21 October 2027',
                  eventTime: '11:00 AM onwards',
                  venueAddress: 'Poolside Courtyard, Radisson Hotel',
                  dressCode: 'Marigold Yellow & Ivory',
                },
                {
                  eventName: 'Wedding Ceremony',
                  eventDate: '21 October 2027',
                  eventTime: '7:00 PM onwards',
                  venueAddress: 'Hotel Radisson Blu, Mumbai',
                  dressCode: 'Royal Crimson, Ivory & Gold',
                  mapsUrl: 'https://maps.google.com/?q=Radisson+Blu+Mumbai',
                },
              ],
            }
          : {
        brideName: 'Ananya Sharma',
        groomName: webThemeKey === 'royal-rajasthani-v1' ? 'Aarav Rathore' : 'Aarav Verma',
        coupleQuote:
          webThemeKey === 'royal-rajasthani-v1'
            ? 'Two noble hearts uniting beneath the golden skies of Rajasthan — come celebrate our timeless Rajputana wedding.'
            : 'Two souls, one timeless journey — sample layout preview.',
        brideParents: 'Smt. Sunita & Shri Rajesh Sharma',
        groomParents:
          webThemeKey === 'royal-rajasthani-v1'
            ? 'Smt. Gayatri & Thakur Vikram Rathore'
            : 'Smt. Kavita & Shri Suresh Verma',
        rsvpHosts:
          webThemeKey === 'royal-rajasthani-v1'
            ? 'The Rathore & Sharma Families'
            : 'Sharma & Verma Parivar',
        weddingDateSummary:
          webThemeKey === 'royal-rajasthani-v1' ? '25 November 2027' : '17 – 19 December 2026',
        cityVenueSummary:
          webThemeKey === 'royal-rajasthani-v1'
            ? 'The Palace of Jaipur • Jaipur, Rajasthan'
            : 'The Oberoi Udaivilas • Udaipur, Rajasthan',
        heroPhotoUrl:
          webThemeKey === 'royal-rajasthani-v1'
            ? '/assets/venue-palace.png'
            : '/design-materials/hero-couple.jpg',
        events:
          webThemeKey === 'sand-editorial-v1'
            ? [
                {
                  eventName: 'Mehendi',
                  eventDate: 'Thursday, 17 Dec 2026',
                  eventTime: '12:00 PM',
                  venueAddress: 'Courtyard Lawns, The Oberoi Udaivilas',
                  dressCode: 'Earthy Greens & Mustard',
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
                  eventTime: '6:00 PM',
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
              ]
            : webThemeKey === 'royal-rajasthani-v1'
              ? [
                  {
                    eventName: 'Mehendi & Sangeet',
                    eventDate: 'Tuesday, 23 Nov 2027',
                    eventTime: '4:00 PM',
                    venueAddress: 'Palace Courtyard, The Palace of Jaipur',
                    dressCode: 'Marigold & Heritage Bandhani',
                    mapsUrl: 'https://maps.google.com/?q=City+Palace+Jaipur+Rajasthan',
                  },
                  {
                    eventName: 'Haldi Ceremony',
                    eventDate: 'Wednesday, 24 Nov 2027',
                    eventTime: '10:30 AM',
                    venueAddress: 'Lotus Pool Pavilion, Jaipur',
                    dressCode: 'Saffron Yellow & Ivory Linen',
                  },
                  {
                    eventName: 'The Royal Wedding (Shubh Vivah)',
                    eventDate: 'Thursday, 25 Nov 2027',
                    eventTime: '6:30 PM • Baraat Welcome',
                    venueAddress: 'The Heritage Darbar Hall, Palace of Jaipur, Rajasthan',
                    dressCode: 'Royal Rajputana Silk & Safa',
                    mapsUrl: 'https://maps.google.com/?q=City+Palace+Jaipur+Rajasthan',
                  },
                ]
              : [
                  {
                    eventName: 'Haldi & Mehendi',
                    eventDate: '2026-12-17',
                    eventTime: '11:00 AM',
                    venueAddress: 'Courtyard Lawns, Udaipur',
                  },
                  {
                    eventName: 'Shubh Vivah & Reception',
                    eventDate: '2026-12-18',
                    eventTime: '07:30 PM',
                    venueAddress: 'The Oberoi Udaivilas, Udaipur',
                    mapsUrl: 'https://maps.google.com/?q=Udaipur',
                  },
                ],
      },
      publishedAt: null,
    };

    if (standalone) {
      return <WebInvitationRenderer invitation={sampleWebInvitation} isPreviewMode={false} />;
    }

    return (
      <div className="overflow-hidden rounded-xl border border-brand-gold/30 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-gold/20 bg-brand-sand/50 px-4 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-brand-maroon">
            <Globe className="h-3.5 w-3.5" /> Interactive Web Template Sample
          </span>
          <Badge tone="gold">{isAnimated ? 'Animated Theme' : 'Editorial Static Theme'}</Badge>
        </div>
        <div className={compact ? 'max-h-[420px] overflow-y-auto' : ''}>
          <WebInvitationRenderer invitation={sampleWebInvitation} isPreviewMode={false} />
        </div>
      </div>
    );
  }

  if (format === TemplateFormat.VIDEO) {
    const scene = VIDEO_SCENES[videoSceneIndex] ?? VIDEO_SCENES[0];
    return (
      <div className="overflow-hidden rounded-xl border border-brand-gold/30 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-brand-maroon">
            <Film className="h-3.5 w-3.5" /> Video Reel Template Sample (9:16 WhatsApp Format)
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setVideoPlaying((p) => !p)}
              className="gap-1 text-xs"
            >
              {videoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {videoPlaying ? 'Pause' : 'Play'}
            </Button>
          </div>
        </div>

        <div className="mx-auto flex max-w-xs flex-col items-center">
          <div
            className={`relative flex aspect-[9/14] w-full flex-col items-center justify-between rounded-2xl border-2 border-brand-gold/50 bg-gradient-to-b ${scene.bgClass} p-6 text-center text-white shadow-lg transition-all duration-500`}
          >
            <div className="w-full space-y-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-0.5 text-[10px] uppercase tracking-widest text-brand-goldLight">
                <Sparkles className="h-3 w-3" /> {scene.tagEn}
              </span>
              <p className="text-[11px] text-brand-goldLight/80">{scene.tagHi}</p>
            </div>

            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.25em] text-brand-goldLight">
                {titleEn}
              </p>
              <h3 className="font-display text-3xl font-bold leading-tight text-white">
                {scene.headline}
              </h3>
              <p className="text-xs text-brand-sand/90">{scene.subtext}</p>
            </div>

            <div className="w-full space-y-2">
              <p className="text-[11px] text-white/75">{titleHi}</p>
              <div className="flex justify-center gap-1.5">
                {VIDEO_SCENES.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Scene ${idx + 1}`}
                    onClick={() => setVideoSceneIndex(idx)}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === videoSceneIndex ? 'w-6 bg-brand-gold' : 'w-2 bg-white/40'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <p className="mt-3 text-center text-[11px] text-brand-ink/65">
            Sample storyboard preview • Final high-definition MP4 includes synchronized wedding music.
          </p>
        </div>
      </div>
    );
  }

  // PDF E-Card Sample Viewer
  return (
    <div className="overflow-hidden rounded-xl border border-brand-gold/30 bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-brand-maroon">
          <FileText className="h-3.5 w-3.5" /> PDF Digital Card Sample (Page {pdfPage} of 2)
        </span>
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setPdfPage(1)}
            disabled={pdfPage === 1}
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Page 1
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setPdfPage(2)}
            disabled={pdfPage === 2}
          >
            Page 2 <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-md rounded-xl border-4 border-double border-brand-gold/60 bg-gradient-to-b from-brand-ivory via-white to-brand-sand/50 p-7 text-center shadow-sm">
        {pdfPage === 1 ? (
          <div className="space-y-4 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-brand-gold">
              ॥ श्री गणेशाय नमः ॥
            </p>
            <h3 className="font-display text-xl font-semibold text-brand-maroon">{titleEn}</h3>
            <p className="text-xs text-brand-ink/70">{titleHi}</p>
            <div className="border-y border-brand-gold/30 py-5">
              <p className="text-xs uppercase tracking-widest text-brand-ink/60">
                Cordially Invite You to the Wedding of
              </p>
              <p className="mt-2 font-display text-3xl font-bold text-brand-ink">
                Ananya &amp; Aarav
              </p>
              <p className="mt-2 text-xs text-brand-ink/75">
                Friday, 18th December 2026 • Udaipur
              </p>
            </div>
            <p className="text-[11px] text-brand-ink/65">
              With Warm Regards: Sharma &amp; Verma Families
            </p>
          </div>
        ) : (
          <div className="space-y-4 py-3 text-left">
            <h4 className="text-center font-display text-xl font-semibold text-brand-maroon">
              Ceremony Schedule &amp; Venue
            </h4>
            <div className="space-y-2.5 text-xs">
              <div className="rounded-lg border border-brand-gold/25 bg-white p-3">
                <p className="font-semibold text-brand-maroon">Mehendi &amp; Sangeet</p>
                <p className="text-brand-ink/75">17 Dec 2026 · 6:00 PM · Courtyard Lawns</p>
              </div>
              <div className="rounded-lg border border-brand-gold/25 bg-white p-3">
                <p className="font-semibold text-brand-maroon">Baraat &amp; Shubh Vivah</p>
                <p className="text-brand-ink/75">
                  18 Dec 2026 · 7:30 PM · The Oberoi Udaivilas, Udaipur
                </p>
              </div>
            </div>
            <p className="text-center text-[11px] text-brand-ink/65">
              Print-ready &amp; WhatsApp-optimized high-resolution PDF deliverable
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
