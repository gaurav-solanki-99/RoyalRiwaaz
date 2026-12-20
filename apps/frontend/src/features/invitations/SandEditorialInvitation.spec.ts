import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LanguageCode, type PublicWebInvitationDto } from '@wedding/shared-types';
import { SandEditorialInvitation } from './SandEditorialInvitation';
import { WebInvitationRenderer } from './WebInvitationRenderer';

describe('SandEditorialInvitation ("Sand" Theme + Animated Envelope)', () => {
  const sandInvitation: PublicWebInvitationDto = {
    slug: 'sand-editorial-preview',
    language: LanguageCode.BOTH,
    templateSlug: 'sand-editorial-stationery-web',
    templateTitleEn: 'Warm Sand Editorial Stationery',
    templateTitleHi: 'वॉर्म सैंड एडिटोरियल वेब निमंत्रण',
    webThemeKey: 'sand-editorial-v1',
    isAnimated: false,
    animationConfig: null,
    layoutConfig: { navigationStyle: 'vertical-editorial' },
    themeConfig: {
      backgroundColor: '#F7F3EC',
      surface: '#EFE8DC',
      primaryColor: '#9C5A3C',
      accentColor: '#8A6D4B',
      inkColor: '#26221E',
    },
    webPayload: {
      brideName: 'Ananya Sharma',
      groomName: 'Aarav Verma',
      brideParents: 'Smt. Sunita & Shri Rajesh Sharma',
      groomParents: 'Smt. Kavita & Shri Suresh Verma',
      events: [
        {
          eventName: 'Mehendi',
          eventDate: 'Thursday, 17 Dec 2026',
          eventTime: '12:00 PM',
          venueAddress: 'Courtyard Lawns, Udaipur',
          dressCode: 'Earthy Greens & Mustard',
        },
        {
          eventName: 'Wedding (Shubh Vivah)',
          eventDate: 'Friday, 18 Dec 2026',
          eventTime: '6:00 PM',
          venueAddress: 'The Oberoi Udaivilas, Udaipur',
          dressCode: 'Traditional Indian Silk',
          mapsUrl: 'https://maps.google.com/?q=Udaipur',
        },
      ],
    },
    publishedAt: null,
  };

  it('initially displays the closed mandala envelope with wax seal flap and tap-to-open CTA', () => {
    const html = renderToStaticMarkup(
      createElement(WebInvitationRenderer, { invitation: sandInvitation, isPreviewMode: false }),
    );

    expect(html).toContain('/design-materials/sand/envelope-closed.png');
    expect(html).toContain('/design-materials/sand/envelope-flap.png');
    expect(html).toContain('/design-materials/sand/template-bg.avif');
    expect(html).toContain('Tap Seal to Open Invitation');
    expect(html).toContain('Ananya Sharma');
    expect(html).toContain('Aarav Verma');
  });

  it('renders all 5 editorial stationery sections after the envelope opens', () => {
    const html = renderToStaticMarkup(
      createElement(SandEditorialInvitation, {
        invitation: sandInvitation,
        isPreviewMode: false,
        initialOpened: true,
      }),
    );

    expect(html).toContain('#F7F3EC');
    expect(html).toContain('/design-materials/sand/wedding-theme.mp3');
    expect(html).toContain('/design-materials/sand/first-page-bg.mp4');
    expect(html).toContain('/design-materials/sand/scroll-sections-bg.mp4');
    expect(html).toContain('/design-materials/sand/turahi-right.png');
    expect(html).toContain('/design-materials/sand/turahi-left.png');
    expect(html).toContain('/design-materials/sand/dhol-player.png');
    expect(html).toContain('SAVE THE DATE');
    expect(html).toContain('Scroll to View Details');
    expect(html).toContain('Two Families, One Story');
    expect(html).toContain('Ceremonies &amp; Celebrations');
    expect(html).toContain('Earthy Greens &amp; Mustard');
    expect(html).toContain('Getting Here &amp; Stay');
    expect(html).toContain('https://maps.google.com/?q=Udaipur');
    expect(html).toContain('Confirm R.S.V.P.');
    expect(html).toContain('Envelope');
  });

  it('displays preview mode banner when isPreviewMode is true after opening', () => {
    const html = renderToStaticMarkup(
      createElement(SandEditorialInvitation, {
        invitation: sandInvitation,
        isPreviewMode: true,
        initialOpened: true,
      }),
    );
    expect(html).toContain('Preview Mode');
  });
});
