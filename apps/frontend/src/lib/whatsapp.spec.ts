import { TemplateFormat } from '@wedding/shared-types';
import {
  buildTemplateOrderWhatsAppUrl,
  VENDOR_WHATSAPP_DISPLAY,
  VENDOR_WHATSAPP_E164,
  VENDOR_WHATSAPP_NUMBER,
} from './whatsapp';

describe('Vendor WhatsApp Order Link Helper', () => {
  it('targets 8224080146 with E.164 country prefix and pre-filled template details', () => {
    expect(VENDOR_WHATSAPP_NUMBER).toBe('8224080146');
    expect(VENDOR_WHATSAPP_E164).toBe('918224080146');
    expect(VENDOR_WHATSAPP_DISPLAY).toBe('+91 8224080146');

    const url = buildTemplateOrderWhatsAppUrl({
      titleEn: 'Sand Editorial Stationery',
      slug: 'sand-editorial-stationery-web',
      format: TemplateFormat.WEB,
      supportedLanguage: 'EN',
      priceInr: 249900,
    });

    expect(url.startsWith('https://wa.me/918224080146?text=')).toBe(true);
    const decoded = decodeURIComponent(url.split('?text=')[1] ?? '');
    expect(decoded).toContain('Sand Editorial Stationery');
    expect(decoded).toContain('WEB');
    expect(decoded).toContain('/templates/sand-editorial-stationery-web/preview');
  });
});
