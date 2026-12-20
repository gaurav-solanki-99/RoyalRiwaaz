import { LanguageCode } from '@wedding/shared-types';
import { verifyFrontendAdminLogin } from './frontend-admin-auth';
import {
  decodeShareToken,
  deleteInvitationBySlug,
  encodeShareToken,
  generateUniqueCandidateSlug,
  getRenderableInvitationBySlug,
  isValidCustomerSlug,
  sanitizeSandPayload,
  upsertInvitation,
} from './invitation-store';
import { ACTIVE_TEMPLATE_SLUG, AVAILABLE_TEMPLATES } from './template-catalog';

describe('Pure Frontend Admin Auth, Invitation Store & Share Token', () => {
  const createdSlugs: string[] = [];

  afterAll(() => {
    for (const slug of createdSlugs) {
      deleteInvitationBySlug(slug);
    }
  });

  it('authenticates Gaurav / Gaurav@99 cleanly purely on frontend', () => {
    expect(verifyFrontendAdminLogin('Gaurav', 'Gaurav@99')).toBe('Gaurav');
    expect(verifyFrontendAdminLogin('gaurav', 'Gaurav@99')).toBe('Gaurav');
    expect(verifyFrontendAdminLogin('Gaurav', 'wrong')).toBeNull();
    expect(verifyFrontendAdminLogin('other', 'Gaurav@99')).toBeNull();
  });

  it('exposes only the single Warm Sand Editorial Stationery template', () => {
    expect(AVAILABLE_TEMPLATES).toHaveLength(1);
    expect(AVAILABLE_TEMPLATES[0]?.slug).toBe(ACTIVE_TEMPLATE_SLUG);
  });

  it('sanitizes XSS/unsafe URLs, validates slugs, and manages browser store drafts/published links', () => {
    expect(isValidCustomerSlug('priya-rohan-dec-2026')).toBe(true);
    expect(isValidCustomerSlug('admin')).toBe(false);

    const sanitized = sanitizeSandPayload({
      brideName: 'Priya <script>alert(1)</script>',
      venueMapsUrl: 'javascript:alert(99)',
      heroPhotoUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
    });

    expect(sanitized.brideName).not.toContain('<script');
    expect(sanitized.venueMapsUrl).toBe('https://maps.google.com/?q=The+Oberoi+Udaivilas+Udaipur');
    expect(sanitized.heroPhotoUrl).toBe('data:image/jpeg;base64,/9j/4AAQSkZJRg==');

    const autoSlug = generateUniqueCandidateSlug('Riya', 'Kabir', new Set(['riya-kabir-wedding']));
    expect(autoSlug).toBe('riya-kabir-wedding-2');

    const draft = upsertInvitation({
      slug: `client-draft-${Date.now().toString(36)}`,
      status: 'DRAFT',
      language: LanguageCode.BOTH,
      payload: {
        brideName: 'Riya Mehra',
        groomName: 'Kabir Malhotra',
      },
    });
    createdSlugs.push(draft.slug);

    expect(getRenderableInvitationBySlug(draft.slug, false)).toBeNull();
    expect(getRenderableInvitationBySlug(draft.slug, true)).not.toBeNull();

    const published = upsertInvitation({
      id: draft.id,
      slug: draft.slug,
      status: 'PUBLISHED',
      language: LanguageCode.EN,
      payload: {
        brideName: 'Riya Mehra',
        groomName: 'Kabir Malhotra',
        weddingDateSummary: '21 – 22 Feb 2027',
      },
    });
    expect(published.status).toBe('PUBLISHED');

    const token = encodeShareToken(published);
    const decoded = decodeShareToken(published.slug, token);
    expect(decoded?.payload.brideName).toBe('Riya Mehra');
    expect(decoded?.payload.weddingDateSummary).toBe('21 – 22 Feb 2027');
  });
});
