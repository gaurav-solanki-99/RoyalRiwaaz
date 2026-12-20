import { formatInrFromPaise } from '@wedding/shared-utils';

export const VENDOR_WHATSAPP_NUMBER = '8224080146';
export const VENDOR_WHATSAPP_E164 = '918224080146';
export const VENDOR_WHATSAPP_DISPLAY = '+91 8224080146';

export interface WhatsAppOrderTemplateInput {
  titleEn: string;
  slug: string;
  format: string;
  supportedLanguage?: string;
  priceInr?: number;
}

/**
 * Generates a wa.me deep link to the vendor's WhatsApp number (8224080146)
 * pre-filled with the selected template name, format, language, price, and preview URL.
 */
export function buildTemplateOrderWhatsAppUrl(template: WhatsAppOrderTemplateInput): string {
  const configuredOrigin =
    typeof process !== 'undefined' && process.env.NEXT_PUBLIC_SITE_URL
      ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
      : '';
  const browserOrigin =
    typeof window !== 'undefined' && window.location?.origin ? window.location.origin : '';
  const origin = browserOrigin || configuredOrigin;
  const previewPath = `/templates/${template.slug}/preview`;
  const previewUrl = origin ? `${origin}${previewPath}` : previewPath;

  const lines = [
    'Namaste! I would like to order this wedding invitation template:',
    `• Template: ${template.titleEn}`,
    `• Format: ${template.format}`,
    ...(template.supportedLanguage ? [`• Language: ${template.supportedLanguage}`] : []),
    ...(typeof template.priceInr === 'number'
      ? [`• Price: ${formatInrFromPaise(template.priceInr)}`]
      : []),
    `• Live Preview: ${previewUrl}`,
    '',
    'Please share the next steps so I can provide our wedding details.',
  ];

  return `https://wa.me/${VENDOR_WHATSAPP_E164}?text=${encodeURIComponent(lines.join('\n'))}`;
}
