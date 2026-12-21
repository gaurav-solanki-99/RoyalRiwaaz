import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LanguageCode, type PublicWebInvitationDto } from '@wedding/shared-types';
import { RajasthaniRoyalInvitation } from './RajasthaniRoyalInvitation';
import { WebInvitationRenderer } from './WebInvitationRenderer';

describe('RajasthaniRoyalInvitation ("The Royal Rajasthani Heritage" Theme — GSAP + HD Assets)', () => {
  const royalInvitation: PublicWebInvitationDto = {
    slug: 'aarav-ananya-jaipur-2027',
    language: LanguageCode.BOTH,
    templateSlug: 'royal-rajasthani-heritage-web',
    templateTitleEn: 'The Royal Rajasthani Heritage',
    templateTitleHi: 'रॉयल राजस्थानी हेरिटेज वेबसाइट',
    webThemeKey: 'royal-rajasthani-v1',
    isAnimated: true,
    animationConfig: { preset: 'palace-doors-royal-road' },
    layoutConfig: { navigationStyle: 'vertical-palace-journey' },
    themeConfig: {
      backgroundColor: '#F5E9D3',
      surface: '#FAF2E3',
      primaryColor: '#5A1318',
      accentColor: '#C6923A',
      inkColor: '#4A2E1B',
    },
    webPayload: {
      brideName: 'Ananya Sharma',
      groomName: 'Aarav Rathore',
      brideParents: 'Smt. Sunita & Shri Rajesh Sharma',
      groomParents: 'Smt. Gayatri & Thakur Vikram Rathore',
      weddingDateSummary: 'NOVEMBER 25, 2027',
      cityVenueSummary: 'JAIPUR, RAJASTHAN',
      events: [
        {
          eventName: 'Mehendi & Sangeet',
          eventDate: 'Nov 23, 2027',
          eventTime: '4:00 PM Onwards',
          venueAddress: 'Palace Courtyard, The Palace of Jaipur',
          dressCode: 'Marigold & Heritage Bandhani',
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
          eventTime: '6:30 PM',
          venueAddress: 'The Heritage Durbar Hall, Palace of Jaipur',
          dressCode: 'Royal Rajputana Silk & Safa',
          mapsUrl: 'https://maps.google.com/?q=City+Palace+Jaipur+Rajasthan',
        },
      ],
    },
    publishedAt: '2026-12-21T00:00:00.000Z',
  };

  it('renders translucent nav, carved HD entrance doors, sacred sky, GSAP road corridor, venue, hospitality, and RSVP', () => {
    const html = renderToStaticMarkup(
      createElement(WebInvitationRenderer, { invitation: royalInvitation, isPreviewMode: false }),
    );

    // Top Navigation Bar
    expect(html).toContain('THE ROYAL RAJASTHANI WEDDING');
    expect(html).toContain('Our Story');
    expect(html).toContain('Events');
    expect(html).toContain('Venue');
    expect(html).toContain('RSVP');

    // Section 1: Stationary Haveli Arch + Hinged 3D Carved Wood Doors + Scroll/Tap Trigger
    expect(html).toContain('/assets/haveli-frame-open.png');
    expect(html).toContain('/assets/wooden-door-left.png');
    expect(html).toContain('/assets/wooden-door-right.png');
    expect(html).toContain('WELCOME TO THE ROYAL UNION');
    expect(html).toContain('Scroll or Tap to Open Doors');

    // Section 2: Sacred Sky & Announcement + Scratch Heart + Live Countdown
    expect(html).toContain('/assets/sky-fort.png');
    expect(html).toContain('/assets/ganeshji.png');
    expect(html).toContain('JAI SHREE GANESH');
    expect(html).toContain('Aarav Rathore');
    expect(html).toContain('Ananya Sharma');
    expect(html).toContain('NOVEMBER 25, 2027');
    expect(html).toContain('JAIPUR, RAJASTHAN');
    expect(html).toContain('Days');
    expect(html).toContain('Hours');
    expect(html).toContain('Mins');
    expect(html).toContain('Secs');

    // Section 3 & 4: Royal Road Corridor + Staggered Itinerary
    expect(html).toContain('/assets/royal-corridor.png');
    expect(html).toContain('STEP INTO THE ROYAL ROAD');
    expect(html).toContain('THE ROYAL ITINERARY &amp; EVENTS');
    expect(html).toContain('Mehendi &amp; Sangeet');
    expect(html).toContain('Haldi Ceremony');
    expect(html).toContain('The Royal Wedding');

    // Section 5: Majestic Venue
    expect(html).toContain('/assets/venue-palace.png');
    expect(html).toContain('THE PALACE OF JAIPUR');
    expect(html).toContain('View on Map');
    expect(html).toContain('https://maps.google.com/?q=City+Palace+Jaipur+Rajasthan');

    // Section 6: Heritage & Hospitality
    expect(html).toContain('EXPERIENCE THE RAJPUTANA HOSPITALITY');
    expect(html).toContain('/assets/heritage-travel.png');
    expect(html).toContain('/assets/heritage-dress.png');
    expect(html).toContain('/assets/heritage-local.png');

    // Section 7: RSVP Finale
    expect(html).toContain('/assets/rsvp-border.png');
    expect(html).toContain('JOIN US IN CELEBRATION');
    expect(html).toContain('SEND RSVP');
    expect(html).toContain('/design-materials/sand/wedding-theme.mp3');
  });

  it('displays Preview Mode badge when isPreviewMode is true', () => {
    const html = renderToStaticMarkup(
      createElement(RajasthaniRoyalInvitation, {
        invitation: royalInvitation,
        isPreviewMode: true,
      }),
    );

    expect(html).toContain('Preview Mode');
  });
});
