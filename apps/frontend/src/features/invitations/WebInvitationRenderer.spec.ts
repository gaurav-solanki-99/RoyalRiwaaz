import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { LanguageCode, type PublicWebInvitationDto } from '@wedding/shared-types';
import { WebInvitationRenderer } from './WebInvitationRenderer';

describe('WebInvitationRenderer Integration', () => {
  const baseInvitation: PublicWebInvitationDto = {
    slug: 'ananya-aarav-2026',
    language: LanguageCode.BOTH,
    templateSlug: 'royal-udaipur-palace-web',
    templateTitleEn: 'Royal Udaipur Palace Invite',
    templateTitleHi: 'शाही उदयपुर पैलेस निमंत्रण',
    webThemeKey: 'royal-udaipur-v1',
    isAnimated: true,
    animationConfig: { preset: 'royal-petal-reveal' },
    layoutConfig: { navigationStyle: 'top-tabs' },
    themeConfig: { primaryColor: '#7C1D26', accentColor: '#C99B3B', surface: '#FFFDF8' },
    webPayload: {
      brideName: 'Ananya Sharma',
      groomName: 'Aarav Verma',
      coupleQuote: 'Two souls, one journey',
      brideParents: 'Smt. Sunita & Shri Rajesh Sharma',
      groomParents: 'Smt. Kavita & Shri Suresh Verma',
      rsvpHosts: 'Sharma & Verma Parivar',
      events: [
        {
          eventName: 'Shubh Vivah',
          eventDate: '2026-12-18',
          eventTime: '19:30',
          venueAddress: 'The Oberoi Udaivilas, Udaipur',
          mapsUrl: 'https://maps.google.com/?q=Udaipur',
        },
        {
          eventName: 'Bad Map Ceremony',
          eventDate: '2026-12-19',
          eventTime: '18:00',
          venueAddress: 'City Palace',
          mapsUrl: 'javascript:alert(1)',
        },
      ],
    },
    publishedAt: '2026-12-05T10:00:00.000Z',
  };

  it('renders couple, families, valid maps link, language toggle, and omits unsafe links', () => {
    const html = renderToStaticMarkup(
      createElement(WebInvitationRenderer, { invitation: baseInvitation, isPreviewMode: false }),
    );

    expect(html).toContain('Ananya Sharma');
    expect(html).toContain('Aarav Verma');
    expect(html).toContain('The Oberoi Udaivilas, Udaipur');
    expect(html).toContain('https://maps.google.com/?q=Udaipur');
    expect(html).not.toContain('javascript:alert');
    expect(html).toContain('हिन्दी');
    expect(html).toContain('motion-safe:transition-all');
    expect(html).not.toContain('PREVIEW MODE');
  });

  it('renders preview watermark banner in preview mode and disables animations when isAnimated=false', () => {
    const nonAnimated: PublicWebInvitationDto = {
      ...baseInvitation,
      language: LanguageCode.EN,
      isAnimated: false,
      webThemeKey: 'minimal-ivory-v1',
    };

    const html = renderToStaticMarkup(
      createElement(WebInvitationRenderer, { invitation: nonAnimated, isPreviewMode: true }),
    );

    expect(html).toContain('PREVIEW MODE');
    expect(html).not.toContain('motion-safe:transition-all');
    expect(html).not.toContain('हिन्दी');
  });
});
