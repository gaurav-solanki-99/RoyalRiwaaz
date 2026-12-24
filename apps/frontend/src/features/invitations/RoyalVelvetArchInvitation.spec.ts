import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LanguageCode, type PublicWebInvitationDto } from '@wedding/shared-types';
import { RoyalVelvetArchInvitation } from './RoyalVelvetArchInvitation';
import { WebInvitationRenderer } from './WebInvitationRenderer';

describe('RoyalVelvetArchInvitation ("The Royal Velvet Arch" Theme)', () => {
  const velvetInvitation: PublicWebInvitationDto = {
    slug: 'aarav-vanshika-jan-2027',
    language: LanguageCode.BOTH,
    templateSlug: 'the-royal-velvet-arch-web',
    templateTitleEn: 'The Royal Velvet Arch',
    templateTitleHi: 'द रॉयल वेलवेट आर्च वेब निमंत्रण',
    webThemeKey: 'royal-velvet-arch-v1',
    isAnimated: true,
    animationConfig: { preset: 'velvet-curtain-chandelier-reveal' },
    layoutConfig: { navigationStyle: 'top-bar-editorial' },
    themeConfig: {
      backgroundColor: '#3A060C',
      surface: '#F8F1E4',
      primaryColor: '#6B0D18',
      accentColor: '#D4A857',
      inkColor: '#3D1216',
    },
    webPayload: {
      brideName: 'Vanshika Kapoor',
      groomName: 'Aarav Mehta',
      weddingDateSummary: '01.25.2027',
      cityVenueSummary: 'The Grand Ballroom • 250 Palace Drive',
      events: [
        {
          eventName: 'Sangeet & Music Night',
          eventDate: 'Jan 24, 2027',
          eventTime: '7:00 PM',
          venueAddress: 'Grand Ballroom',
        },
        {
          eventName: 'The Wedding Ceremony',
          eventDate: 'Jan 25, 2027',
          eventTime: '4:00 PM',
          venueAddress: 'Sacred Mandap',
        },
      ],
    },
    publishedAt: '2026-12-23T00:00:00.000Z',
  };

  it('initially displays dimmed jhumar palace stage behind closed crimson velvet curtains', () => {
    const html = renderToStaticMarkup(
      createElement(WebInvitationRenderer, { invitation: velvetInvitation, isPreviewMode: false }),
    );

    expect(html).toContain('/assets/velvet/curtain-left.jpg');
    expect(html).toContain('/assets/velvet/curtain-right.jpg');
    expect(html).toContain('/assets/velvet/palace-arch-hall.jpg');
    expect(html).toContain('/assets/velvet/curtain-open.mp4');
    expect(html).toContain('OPEN CURTAINS TO ENTER');
    expect(html).toContain('Aarav');
    expect(html).toContain('Vanshika');
    expect(html).toContain('01.25.2027');
  });

  it('renders full illuminated hall, Meet the Couple, countdown, events, grand ballroom & RSVP when opened', () => {
    const html = renderToStaticMarkup(
      createElement(RoyalVelvetArchInvitation, {
        invitation: velvetInvitation,
        isPreviewMode: false,
        initialOpened: true,
      }),
    );

    expect(html).toContain('ENTER CELEBRATION');
    expect(html).toContain('/assets/velvet/maroon-rose-bg.jpg');
    expect(html).toContain('/assets/velvet/couple-gold-frame.png');
    expect(html).toContain('/assets/velvet/groom-portrait.jpg');
    expect(html).toContain('/assets/velvet/bride-portrait.jpg');
    expect(html).toContain('/assets/velvet/event-sangeet.jpg');
    expect(html).toContain('/assets/velvet/event-haldi.jpg');
    expect(html).toContain('/assets/velvet/velvet-arch-floral-bg.jpg');
    expect(html).toContain('Meet the Couple');
    expect(html).toContain('The Countdown to Forever');
    expect(html).toContain('Our Celebration Events');
    expect(html).toContain('Sangeet &amp; Music Night');
    expect(html).toContain('/assets/velvet/grand-ballroom.jpg');
    expect(html).toContain('Venue &amp; Reception');
    expect(html).toContain('SEND RSVP');
    expect(html).toContain('Curtains');
  });
});
