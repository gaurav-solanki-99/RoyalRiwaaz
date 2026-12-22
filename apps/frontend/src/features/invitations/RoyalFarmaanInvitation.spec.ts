import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LanguageCode, type PublicWebInvitationDto } from '@wedding/shared-types';
import { RoyalFarmaanInvitation } from './RoyalFarmaanInvitation';
import { WebInvitationRenderer } from './WebInvitationRenderer';

describe('RoyalFarmaanInvitation ("Royal Farmaan Velvet Scroll" Theme)', () => {
  const farmaanInvitation: PublicWebInvitationDto = {
    slug: 'rahul-ananya-oct-2027',
    language: LanguageCode.BOTH,
    templateSlug: 'royal-farmaan-velvet-web',
    templateTitleEn: 'Royal Farmaan Velvet Scroll',
    templateTitleHi: 'शाही फरमान वेलवेट स्क्रॉल निमंत्रण',
    webThemeKey: 'royal-farmaan-v1',
    isAnimated: true,
    animationConfig: { preset: 'farmaan-scroll-reveal' },
    layoutConfig: { navigationStyle: 'vertical-editorial' },
    themeConfig: {
      backgroundColor: '#060404',
      surface: '#140D0E',
      primaryColor: '#7B161E',
      accentColor: '#D4A857',
      inkColor: '#F4E6C8',
    },
    webPayload: {
      brideName: 'Ananya Verma',
      groomName: 'Rahul Sharma',
      weddingDateSummary: '21 October 2027',
      cityVenueSummary: 'Hotel Radisson Blu, Mumbai',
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
          dressCode: 'Shades of Yellow',
        },
        {
          eventName: 'Wedding Ceremony',
          eventDate: '21 October 2027',
          eventTime: '7:00 PM onwards',
          venueAddress: 'Hotel Radisson Blu, Mumbai',
          mapsUrl: 'https://maps.google.com/?q=Radisson+Blu+Mumbai',
        },
      ],
    },
    publishedAt: '2026-12-22T00:00:00.000Z',
  };

  it('initially displays the dark velvet Page 1 welcome cover with scroll bar, crimson arch, and uploaded couple', () => {
    const html = renderToStaticMarkup(
      createElement(WebInvitationRenderer, { invitation: farmaanInvitation, isPreviewMode: false }),
    );

    expect(html).toContain('/assets/farmaan/page1-bg.mp4');
    expect(html).toContain("YOU&#x27;RE INVITED");
    expect(html).toContain('/assets/farmaan/farmaan-scroll.png');
    expect(html).toContain('/assets/farmaan/crimson-arch.png');
    expect(html).toContain('/assets/farmaan/couple-hero.png');
    expect(html).toContain('CLICK TO OPEN');
  });

  it('renders the full unrolled dark velvet invitation view after opening', () => {
    const html = renderToStaticMarkup(
      createElement(RoyalFarmaanInvitation, {
        invitation: farmaanInvitation,
        isPreviewMode: false,
        initialOpened: true,
      }),
    );

    expect(html).toContain('/assets/farmaan/page1-bg.mp4');
    expect(html).toContain('We cordially invite you to the wedding of');
    expect(html).toContain('Rahul');
    expect(html).toContain('Ananya');
    expect(html).toContain('/assets/farmaan/vinyl-floral.png');
    expect(html).toContain('/assets/farmaan/shehnai-player.png');
    expect(html).toContain('For Wedding Details');
    expect(html).toContain('CLICK HERE');
    expect(html).toContain('21');
    expect(html).toContain('October');
    expect(html).toContain('Hotel Radisson Blu, Mumbai');
    expect(html).toContain('Mehendi');
    expect(html).toContain('/assets/farmaan/mehendi-hands.jpg');
    expect(html).toContain('/assets/farmaan/mehendi-couple.png');
    expect(html).toContain('4:00 PM onwards');
    expect(html).toContain('Shades of Green &amp; Yellow');
    expect(html).toContain('Haldi');
    expect(html).toContain('/assets/farmaan/haldi-couple.png');
    expect(html).toContain('Shades of Yellow');
    expect(html).toContain('Wedding');
    expect(html).toContain('Ceremony');
    expect(html).toContain('DAYS');
    expect(html).toContain('Kindly RSVP here');
    expect(html).toContain('Back to Invitation');
  });
});
