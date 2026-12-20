import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LanguageCode, TemplateFormat, type TemplateSummary } from '@wedding/shared-types';
import { TemplateCard } from './TemplateCard';

describe('TemplateCard Phone Mockup Showcase', () => {
  const sampleTemplate: TemplateSummary = {
    id: 'tpl-1',
    slug: 'royal-udaipur-palace-web',
    categoryId: 'cat-1',
    categorySlug: 'royal',
    categoryNameEn: 'Royal',
    categoryNameHi: 'शाही',
    titleEn: 'Royal Udaipur Palace Invite',
    titleHi: 'शाही उदयपुर पैलेस निमंत्रण',
    descriptionEn: 'Animated royal palace web invitation.',
    format: TemplateFormat.WEB,
    isAnimated: true,
    isFeatured: true,
    supportedLanguage: LanguageCode.BOTH,
    priceInr: 249900,
    mrpInr: 349900,
    thumbnailUrl: 'https://cdn.example.invalid/thumb.jpg',
    isPublished: true,
  };

  it('renders phone mockup with LIVE PREVIEW linking to /templates/[slug]/preview and ORDER ON WHATSAPP linking to 918224080146', () => {
    const html = renderToStaticMarkup(createElement(TemplateCard, { template: sampleTemplate }));

    expect(html).toContain('LIVE PREVIEW');
    expect(html).toContain('href="/templates/royal-udaipur-palace-web/preview"');
    expect(html).toContain('ORDER ON WHATSAPP');
    expect(html).toContain('https://wa.me/918224080146?text=');
    expect(html).toContain('FEATURED');
    expect(html).toContain('Royal Udaipur Palace Invite');
  });
});
