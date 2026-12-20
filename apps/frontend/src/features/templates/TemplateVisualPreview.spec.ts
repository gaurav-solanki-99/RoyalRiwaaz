import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LanguageCode, TemplateFormat } from '@wedding/shared-types';
import { TemplateVisualPreview } from './TemplateVisualPreview';

describe('TemplateVisualPreview (Public WEB, VIDEO & PDF Showcase)', () => {
  it('renders interactive WEB preview without requiring auth or payment', () => {
    const html = renderToStaticMarkup(
      createElement(TemplateVisualPreview, {
        format: TemplateFormat.WEB,
        titleEn: 'Royal Udaipur Palace Invite',
        titleHi: 'शाही उदयपुर पैलेस निमंत्रण',
        supportedLanguage: LanguageCode.BOTH,
        isAnimated: true,
        webThemeKey: 'royal-udaipur-v1',
      }),
    );

    expect(html).toContain('Interactive Web Template Sample');
    expect(html).toContain('Ananya Sharma');
    expect(html).toContain('Aarav Verma');
  });

  it('renders VIDEO reel storyboard preview cleanly', () => {
    const html = renderToStaticMarkup(
      createElement(TemplateVisualPreview, {
        format: TemplateFormat.VIDEO,
        titleEn: 'Marigold Floral Animated Reel',
        titleHi: 'गेंदा पुष्प एनिमेटेड वीडियो निमंत्रण',
      }),
    );

    expect(html).toContain('Video Reel Template Sample');
    expect(html).toContain('Marigold Floral Animated Reel');
  });

  it('renders PDF multi-page wedding card preview cleanly', () => {
    const html = renderToStaticMarkup(
      createElement(TemplateVisualPreview, {
        format: TemplateFormat.PDF,
        titleEn: 'Royal Heritage Digital Wedding Card',
        titleHi: 'शाही डिजिटल विवाह पत्रिका',
      }),
    );

    expect(html).toContain('PDF Digital Card Sample');
    expect(html).toContain('Royal Heritage Digital Wedding Card');
  });
});
