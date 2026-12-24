import {
  LanguageCode,
  TemplateFormat,
  type TemplateCategoryItem,
  type TemplateDetail,
  type TemplateSummary,
} from '@wedding/shared-types';

export interface SandEventItem {
  eventName: string;
  eventDate: string;
  eventTime: string;
  venueAddress: string;
  dressCode?: string;
  mapsUrl?: string;
}

export interface EditableSandPayload {
  brideName: string;
  groomName: string;
  welcomeLineEn: string;
  welcomeLineHi: string;
  coupleQuote: string;
  storyNarrative: string;
  brideParents: string;
  groomParents: string;
  rsvpHosts: string;
  rsvpDeadline: string;
  weddingDateSummary: string;
  cityVenueSummary: string;
  venueMapsUrl: string;
  travelAirportNote: string;
  travelStayNote: string;
  heroPhotoUrl?: string;
  storyPhotoUrl?: string;
  galleryImages?: string[];
  events: SandEventItem[];
}

export const SAND_CATEGORY: TemplateCategoryItem = {
  id: 'cat-minimal',
  slug: 'minimal',
  nameEn: 'Minimal Editorial',
  nameHi: 'मिनिमल एडिटोरियल',
  descriptionEn: 'Refined warm stationery wedding websites with animated envelopes.',
  descriptionHi: 'एनिमेटेड लिफाफे और सुरुचिपूर्ण टाइपोग्राफी वाली वेडिंग वेबसाइट।',
  isActive: true,
  sortOrder: 1,
};

export const ACTIVE_TEMPLATE_SLUG = 'sand-editorial-stationery-web';
export const ROYAL_RAJASTHANI_TEMPLATE_SLUG = 'royal-rajasthani-heritage-web';
export const ROYAL_FARMAAN_TEMPLATE_SLUG = 'royal-farmaan-velvet-web';
export const ROYAL_VELVET_ARCH_TEMPLATE_SLUG = 'the-royal-velvet-arch-web';

export const VELVET_ARCH_CATEGORY: TemplateCategoryItem = {
  id: 'cat-velvet-arch',
  slug: 'velvet-arch',
  nameEn: 'Royal Velvet Arch',
  nameHi: 'रॉयल वेलवेट आर्च',
  descriptionEn: 'Pleated velvet theater curtains, jhumar lights-on reveal & grand crystal ballroom.',
  descriptionHi: 'रॉयल वेलवेट पर्दे, झूमर लाइट्स-ऑन अनुभव एवं शाही बॉलरूम।',
  isActive: true,
  sortOrder: 4,
};

export const FARMAAN_CATEGORY: TemplateCategoryItem = {
  id: 'cat-velvet-royal',
  slug: 'velvet-royal',
  nameEn: 'Royal Velvet Farmaan',
  nameHi: 'शाही वेलवेट फरमान',
  descriptionEn: 'Dark obsidian velvet, rolled crimson farmaan scroll, carved jharokha & gold dust.',
  descriptionHi: 'रॉयल ब्लैक वेलवेट, शाही फरमान स्क्रॉल, लाल झरोखा एवं गोल्ड स्पार्कल आमंत्रण।',
  isActive: true,
  sortOrder: 3,
};

export const RAJASTHANI_CATEGORY: TemplateCategoryItem = {
  id: 'cat-royal-heritage',
  slug: 'royal-heritage',
  nameEn: 'Royal Heritage',
  nameHi: 'शाही राजस्थानी हेरिटेज',
  descriptionEn: 'Palace doors, sacred sky blessings, scratch-heart date & scroll-driven royal road.',
  descriptionHi: 'महल के द्वार, शुभ आकाश, स्क्रैच-हार्ट दिनांक एवं शाही राजपथ अनुभव।',
  isActive: true,
  sortOrder: 2,
};

export const DEFAULT_SAND_CUSTOMIZATION: EditableSandPayload = {
  brideName: 'Ananya Sharma',
  groomName: 'Aarav Verma',
  welcomeLineEn:
    'With grateful hearts and the blessings of our families, we invite you to celebrate the union of',
  welcomeLineHi:
    'ईश्वर की असीम अनुकंपा एवं बड़ों के आशीर्वाद से, सपरिवार पधारने का स्नेहभरा आमंत्रण।',
  coupleQuote:
    'Two souls, one timeless journey — join us as we begin our forever surrounded by family and friends.',
  storyNarrative:
    'What began as an unhurried conversation over filter coffee in Jaipur grew into four years of shared journeys, quiet Sunday mornings, and a deep love for family traditions. Surrounded by those who shaped our lives, we look forward to welcoming you by the tranquil lakes of Udaipur.',
  brideParents: 'Smt. Sunita & Shri Rajesh Sharma',
  groomParents: 'Smt. Kavita & Shri Suresh Verma',
  rsvpHosts: 'The Sharma & Verma Families',
  rsvpDeadline: '30 November 2026',
  weddingDateSummary: '17 – 19 December 2026',
  cityVenueSummary: 'The Oberoi Udaivilas • Udaipur, Rajasthan',
  venueMapsUrl: 'https://maps.google.com/?q=The+Oberoi+Udaivilas+Udaipur',
  travelAirportNote:
    'Maharana Pratap Airport (UDR) is 40 minutes from the venue; Udaipur City Railway Station is 15 minutes away. Dedicated chauffeur cars await confirmed arrivals.',
  travelStayNote:
    'Guest rooms are reserved from 17th Dec noon check-in through 19th Dec afternoon. Early winter mornings are crisp — please carry a light shawl for lakeside evenings.',
  heroPhotoUrl: '/design-materials/hero-couple.jpg',
  storyPhotoUrl: '',
  galleryImages: [],
  events: [
    {
      eventName: 'Mehendi',
      eventDate: 'Thursday, 17 Dec 2026',
      eventTime: '12:00 PM',
      venueAddress: 'Courtyard Lawns, The Oberoi Udaivilas',
      dressCode: 'Earthy Greens & Mustard',
      mapsUrl: 'https://maps.google.com/?q=The+Oberoi+Udaivilas+Udaipur',
    },
    {
      eventName: 'Haldi',
      eventDate: 'Thursday, 17 Dec 2026',
      eventTime: '3:30 PM',
      venueAddress: 'Surya Pavilion Terrace',
      dressCode: 'Marigold Yellow & Raw Ivory',
      mapsUrl: '',
    },
    {
      eventName: 'Sangeet',
      eventDate: 'Thursday, 17 Dec 2026',
      eventTime: '7:30 PM',
      venueAddress: 'Grand Durbar Courtyard',
      dressCode: 'Warm Terracotta & Antique Gold',
      mapsUrl: '',
    },
    {
      eventName: 'Wedding (Shubh Vivah)',
      eventDate: 'Friday, 18 Dec 2026',
      eventTime: '6:00 PM • Baraat Welcome',
      venueAddress: 'Lakefront Mandap, The Oberoi Udaivilas, Udaipur',
      dressCode: 'Heritage Indian Silk & Pastel Chanderi',
      mapsUrl: 'https://maps.google.com/?q=The+Oberoi+Udaivilas+Udaipur',
    },
    {
      eventName: 'Reception',
      eventDate: 'Saturday, 19 Dec 2026',
      eventTime: '7:30 PM',
      venueAddress: 'Amber Terrace Dining Hall',
      dressCode: 'Evening Formal & Warm Bronze',
      mapsUrl: '',
    },
  ],
};

export const AVAILABLE_TEMPLATE_DETAIL: TemplateDetail = {
  id: 'tpl-sand-editorial',
  slug: ACTIVE_TEMPLATE_SLUG,
  categoryId: SAND_CATEGORY.id,
  categorySlug: SAND_CATEGORY.slug,
  categoryNameEn: SAND_CATEGORY.nameEn,
  categoryNameHi: SAND_CATEGORY.nameHi,
  titleEn: 'Warm Sand Editorial Stationery',
  titleHi: 'वॉर्म सैंड एडिटोरियल वेब निमंत्रण',
  descriptionEn:
    'Warm sand, ivory, and oat editorial wedding website with an animated mandala envelope reveal, couple & family story, ceremony itinerary, travel guide, and interactive RSVP.',
  descriptionHi:
    'एनिमेटेड लिफाफा, सैंड एवं टेराकोटा रंगों में सुरुचिपूर्ण वेडिंग वेबसाइट, समारोह समय-सारणी और आरएसवीपी।',
  format: TemplateFormat.WEB,
  isAnimated: true,
  isFeatured: true,
  supportedLanguage: LanguageCode.BOTH,
  priceInr: 189900,
  mrpInr: 249900,
  thumbnailUrl: '/design-materials/sand/envelope-closed.png',
  samplePreviewUrl: `/templates/${ACTIVE_TEMPLATE_SLUG}/preview`,
  webThemeKey: 'sand-editorial-v1',
  isPublished: true,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-20T00:00:00.000Z',
  animationConfig: { preset: 'mandala-envelope-reveal', durationMs: 1350 },
  layoutConfig: { navigationStyle: 'vertical-editorial', maxWidth: '768px' },
  themeConfig: {
    backgroundColor: '#F7F3EC',
    surface: '#EFE8DC',
    primaryColor: '#9C5A3C',
    accentColor: '#8A6D4B',
    inkColor: '#26221E',
  },
  category: SAND_CATEGORY,
  pages: [
    {
      id: 'page-save-date',
      templateId: 'tpl-sand-editorial',
      pageKey: 'save_the_date',
      titleEn: 'Save the Date & Story',
      titleHi: 'शुभ आमंत्रण एवं परिवार परिचय',
      sortOrder: 1,
      isEnabled: true,
      sections: [
        {
          id: 'sec-couple',
          pageId: 'page-save-date',
          sectionKey: 'couple_details',
          sectionType: 'COUPLE_DETAILS',
          titleEn: 'Couple & Parents',
          titleHi: 'वर-वधू एवं माता-पिता',
          isRepeatable: false,
          maxItems: null,
          sortOrder: 1,
          fieldsSchema: [],
          defaultContent: null,
        },
      ],
    },
    {
      id: 'page-events',
      templateId: 'tpl-sand-editorial',
      pageKey: 'events',
      titleEn: 'Ceremony Schedule & Travel',
      titleHi: 'समारोह कार्यक्रम एवं यात्रा विवरण',
      sortOrder: 2,
      isEnabled: true,
      sections: [
        {
          id: 'sec-ceremonies',
          pageId: 'page-events',
          sectionKey: 'ceremonies',
          sectionType: 'EVENT_LIST',
          titleEn: 'Ceremonies',
          titleHi: 'मांगलिक कार्यक्रम',
          isRepeatable: true,
          maxItems: 8,
          sortOrder: 1,
          fieldsSchema: [],
          defaultContent: null,
        },
      ],
    },
  ],
};

export const DEFAULT_RAJASTHANI_CUSTOMIZATION: EditableSandPayload = {
  brideName: 'Ananya Sharma',
  groomName: 'Aarav Rathore',
  welcomeLineEn:
    'With the divine blessings of Lord Ganesha & our elders, we joyfully invite you to celebrate the royal union of',
  welcomeLineHi:
    'श्री गणेश जी की असीम अनुकंपा एवं बड़ों के आशीर्वाद से, सपरिवार पधारने का शाही आमंत्रण।',
  coupleQuote:
    'Two noble hearts uniting beneath the golden skies of Rajasthan — come celebrate our timeless Rajputana wedding.',
  storyNarrative:
    'From courtyard conversations in the Pink City to watching golden sunsets over Amber Fort, our journey led us back to the sandstone palaces of Jaipur. Surrounded by dhol beats, marigold garlands, and cherished elders, we await your blessings as we step onto this sacred path together.',
  brideParents: 'Smt. Sunita & Shri Rajesh Sharma',
  groomParents: 'Smt. Gayatri & Thakur Vikram Rathore',
  rsvpHosts: 'The Rathore & Sharma Families',
  rsvpDeadline: '30 October 2027',
  weddingDateSummary: '25 November 2027',
  cityVenueSummary: 'The Palace of Jaipur • Jaipur, Rajasthan',
  venueMapsUrl: 'https://maps.google.com/?q=City+Palace+Jaipur+Rajasthan',
  travelAirportNote:
    'Jaipur International Airport (JAI) is 25 minutes from the palace estate; Jaipur Junction is 18 minutes away with dedicated heritage transfers.',
  travelStayNote:
    'Heritage suites are reserved across the palace courtyard from 23rd to 26th Nov 2027. November evenings in Jaipur are pleasantly crisp.',
  heroPhotoUrl: '/design-materials/rajasthani/majestic-palace-venue.jpg',
  storyPhotoUrl: '',
  galleryImages: [],
  events: [
    {
      eventName: 'Mehendi & Sangeet',
      eventDate: 'Tuesday, 23 Nov 2027',
      eventTime: '4:00 PM',
      venueAddress: 'Palace Courtyard, The Palace of Jaipur',
      dressCode: 'Marigold & Heritage Bandhani',
      mapsUrl: 'https://maps.google.com/?q=City+Palace+Jaipur+Rajasthan',
    },
    {
      eventName: 'Haldi Ceremony',
      eventDate: 'Wednesday, 24 Nov 2027',
      eventTime: '10:30 AM',
      venueAddress: 'Lotus Pool Pavilion, Jaipur',
      dressCode: 'Saffron Yellow & Ivory Linen',
      mapsUrl: '',
    },
    {
      eventName: 'The Royal Wedding (Shubh Vivah)',
      eventDate: 'Thursday, 25 Nov 2027',
      eventTime: '6:30 PM • Baraat Welcome',
      venueAddress: 'The Heritage Darbar Hall, Palace of Jaipur, Rajasthan',
      dressCode: 'Royal Rajputana Silk & Safa',
      mapsUrl: 'https://maps.google.com/?q=City+Palace+Jaipur+Rajasthan',
    },
  ],
};

export const ROYAL_RAJASTHANI_TEMPLATE_DETAIL: TemplateDetail = {
  id: 'tpl-royal-rajasthani',
  slug: ROYAL_RAJASTHANI_TEMPLATE_SLUG,
  categoryId: RAJASTHANI_CATEGORY.id,
  categorySlug: RAJASTHANI_CATEGORY.slug,
  categoryNameEn: RAJASTHANI_CATEGORY.nameEn,
  categoryNameHi: RAJASTHANI_CATEGORY.nameHi,
  titleEn: 'The Royal Rajasthani Heritage',
  titleHi: 'रॉयल राजस्थानी हेरिटेज वेबसाइट',
  descriptionEn:
    'Outward-opening carved palace doors, Shree Ganesha golden sky, interactive gold-foil scratch heart date reveal, live countdown timer, and scroll-driven Royal Road journey.',
  descriptionHi:
    'खुलते राजस्थानी महल द्वार, श्री गणेशाय नमः स्वर्णिम आकाश, स्क्रैच-हार्ट दिनांक, लाइव काउंटडाउन एवं शाही राजपथ स्क्रॉल यात्रा।',
  format: TemplateFormat.WEB,
  isAnimated: true,
  isFeatured: true,
  supportedLanguage: LanguageCode.BOTH,
  priceInr: 249900,
  mrpInr: 329900,
  thumbnailUrl: '/assets/venue-palace.png',
  samplePreviewUrl: `/templates/${ROYAL_RAJASTHANI_TEMPLATE_SLUG}/preview`,
  webThemeKey: 'royal-rajasthani-v1',
  isPublished: true,
  createdAt: '2026-12-21T00:00:00.000Z',
  updatedAt: '2026-12-21T00:00:00.000Z',
  animationConfig: { preset: 'palace-doors-royal-road', durationMs: 1200 },
  layoutConfig: { navigationStyle: 'vertical-palace-journey', maxWidth: '100%' },
  themeConfig: {
    backgroundColor: '#F6E8CC',
    surface: '#FFF8EB',
    primaryColor: '#7A1C24',
    accentColor: '#B87A1F',
    inkColor: '#2B1610',
  },
  category: RAJASTHANI_CATEGORY,
  pages: AVAILABLE_TEMPLATE_DETAIL.pages,
};

export const DEFAULT_FARMAAN_CUSTOMIZATION: EditableSandPayload = {
  brideName: 'Ananya Verma',
  groomName: 'Rahul Sharma',
  welcomeLineEn: 'We cordially invite you to the wedding of',
  welcomeLineHi: 'हम आपको विवाह के इस शुभ अवसर पर सादर आमंत्रित करते हैं',
  coupleQuote: 'Two hearts, one timeless royal journey.',
  storyNarrative:
    'Surrounded by the warmth of family, golden lights, and timeless Indian traditions, we invite you to join us in celebrating the beginning of our forever.',
  brideParents: 'Smt. Sunita & Shri Rajesh Verma',
  groomParents: 'Smt. Kavita & Shri Suresh Sharma',
  rsvpHosts: 'The Sharma & Verma Families',
  rsvpDeadline: '30 September 2027',
  weddingDateSummary: '21 October 2027',
  cityVenueSummary: 'Hotel Radisson Blu, Mumbai',
  venueMapsUrl: 'https://maps.google.com/?q=Radisson+Blu+Mumbai',
  travelAirportNote:
    'Chhatrapati Shivaji Maharaj International Airport is 20 minutes from Hotel Radisson Blu, Mumbai.',
  travelStayNote:
    'Suites are reserved for our outstation guests from 20th to 22nd October 2027.',
  heroPhotoUrl: '/assets/farmaan/couple-hero.png',
  storyPhotoUrl: '',
  galleryImages: [],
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
      dressCode: 'Marigold Yellow & Ivory',
    },
    {
      eventName: 'Wedding Ceremony',
      eventDate: '21 October 2027',
      eventTime: '7:00 PM onwards',
      venueAddress: 'Hotel Radisson Blu, Mumbai',
      dressCode: 'Royal Crimson, Ivory & Gold',
      mapsUrl: 'https://maps.google.com/?q=Radisson+Blu+Mumbai',
    },
  ],
};

export const ROYAL_FARMAAN_TEMPLATE_DETAIL: TemplateDetail = {
  id: 'tpl-royal-farmaan',
  slug: ROYAL_FARMAAN_TEMPLATE_SLUG,
  categoryId: FARMAAN_CATEGORY.id,
  categorySlug: FARMAAN_CATEGORY.slug,
  categoryNameEn: FARMAAN_CATEGORY.nameEn,
  categoryNameHi: FARMAAN_CATEGORY.nameHi,
  titleEn: 'Royal Farmaan Velvet Scroll',
  titleHi: 'शाही फरमान वेलवेट स्क्रॉल निमंत्रण',
  descriptionEn:
    'Midnight velvet welcome cover with rolled crimson farmaan scroll, carved wooden jharokha archway, couple portrait, golden sparkle streaks, vinyl music player, and wax-seal RSVP.',
  descriptionHi:
    'डार्क वेलवेट वेलकम पेज, शाही लाल फरमान स्क्रॉल, कार्व्ड झरोखा, युगल चित्र, गोल्डन स्पार्कल, लाइव काउंटडाउन एवं आरएसवीपी।',
  format: TemplateFormat.WEB,
  isAnimated: true,
  isFeatured: true,
  supportedLanguage: LanguageCode.BOTH,
  priceInr: 229900,
  mrpInr: 299900,
  thumbnailUrl: '/assets/farmaan/couple-hero.png',
  samplePreviewUrl: `/templates/${ROYAL_FARMAAN_TEMPLATE_SLUG}/preview`,
  webThemeKey: 'royal-farmaan-v1',
  isPublished: true,
  createdAt: '2026-12-22T00:00:00.000Z',
  updatedAt: '2026-12-22T00:00:00.000Z',
  animationConfig: { preset: 'farmaan-scroll-reveal', durationMs: 650 },
  layoutConfig: { navigationStyle: 'vertical-editorial', maxWidth: '640px' },
  themeConfig: {
    backgroundColor: '#060404',
    surface: '#140D0E',
    primaryColor: '#7B161E',
    accentColor: '#D4A857',
    inkColor: '#F4E6C8',
  },
  category: FARMAAN_CATEGORY,
  pages: AVAILABLE_TEMPLATE_DETAIL.pages,
};

export const DEFAULT_VELVET_ARCH_CUSTOMIZATION: EditableSandPayload = {
  brideName: 'Vanshika Kapoor',
  groomName: 'Aarav Mehta',
  welcomeLineEn: 'Welcome to the Celebration',
  welcomeLineHi: 'शाही वैवाहिक उत्सव में आपका हार्दिक स्वागत है',
  coupleQuote: 'Two souls united under the golden chandeliers of a timeless palace.',
  storyNarrative:
    'Surrounded by loved ones, golden chandelier light, and timeless royal grace, we invite you to celebrate the beginning of our forever.',
  brideParents: 'A vision of grace, beauty, and joyful laughter.',
  groomParents: 'A man of charm, warmth, and enduring love.',
  rsvpHosts: 'The Mehta & Kapoor Families',
  rsvpDeadline: 'December 20',
  weddingDateSummary: '01.25.2027',
  cityVenueSummary: 'The Grand Ballroom • 250 Palace Drive',
  venueMapsUrl: 'https://maps.google.com/?q=250+Palace+Drive+Udaipur',
  travelAirportNote:
    'Complimentary valet parking and royal chauffeur transfers are arranged for all guests.',
  travelStayNote:
    'Luxury palace suites are reserved for outstation guests attending the wedding celebrations.',
  heroPhotoUrl: '',
  storyPhotoUrl: '',
  galleryImages: [],
  events: [
    {
      eventName: 'Sangeet & Music Night',
      eventDate: 'Jan 24, 2027',
      eventTime: '7:00 PM',
      venueAddress: 'Grand Ballroom',
      dressCode: 'Music, Dance & Celebration',
    },
    {
      eventName: 'Haldi & Mehendi',
      eventDate: 'Jan 25, 2027',
      eventTime: '10:00 AM',
      venueAddress: 'Palace Courtyard',
      dressCode: 'Henna & Yellow Rituals',
    },
    {
      eventName: 'The Wedding Ceremony',
      eventDate: 'Jan 25, 2027',
      eventTime: '4:00 PM',
      venueAddress: 'Sacred Mandap',
      dressCode: 'Eternal Vows under the Golden Arch',
      mapsUrl: 'https://maps.google.com/?q=250+Palace+Drive+Udaipur',
    },
    {
      eventName: 'Grand Reception',
      eventDate: 'Jan 25, 2027',
      eventTime: '8:00 PM',
      venueAddress: 'Royal Banquet Hall',
      dressCode: 'A Night of Feasting & Dancing',
    },
  ],
};

export const ROYAL_VELVET_ARCH_TEMPLATE_DETAIL: TemplateDetail = {
  id: 'tpl-royal-velvet-arch',
  slug: ROYAL_VELVET_ARCH_TEMPLATE_SLUG,
  categoryId: VELVET_ARCH_CATEGORY.id,
  categorySlug: VELVET_ARCH_CATEGORY.slug,
  categoryNameEn: VELVET_ARCH_CATEGORY.nameEn,
  categoryNameHi: VELVET_ARCH_CATEGORY.nameHi,
  titleEn: 'The Royal Velvet Arch',
  titleHi: 'द रॉयल वेलवेट आर्च वेब निमंत्रण',
  descriptionEn:
    'Real pleated crimson velvet curtains with a dramatic jhumar chandelier lights-off to lights-on reveal, maroon rose Meet the Couple, countdown plaques, arched celebration events, grand ballroom venue, and gold-framed RSVP.',
  descriptionHi:
    'रियल वेलवेट पर्दे, झूमर लाइट्स-ऑन एनिमेशन, मीट द कपल, लाइव काउंटडाउन, शाही इवेंट्स एवं ग्रैंड बॉलरूम वेन्यू।',
  format: TemplateFormat.WEB,
  isAnimated: true,
  isFeatured: true,
  supportedLanguage: LanguageCode.BOTH,
  priceInr: 269900,
  mrpInr: 349900,
  thumbnailUrl: '/og/royal-velvet-arch.jpg',
  samplePreviewUrl: `/templates/${ROYAL_VELVET_ARCH_TEMPLATE_SLUG}/preview`,
  webThemeKey: 'royal-velvet-arch-v1',
  isPublished: true,
  createdAt: '2026-12-23T00:00:00.000Z',
  updatedAt: '2026-12-23T00:00:00.000Z',
  animationConfig: { preset: 'velvet-curtain-chandelier-reveal', durationMs: 2200 },
  layoutConfig: { navigationStyle: 'top-bar-editorial', maxWidth: '100%' },
  themeConfig: {
    backgroundColor: '#3A060C',
    surface: '#F8F1E4',
    primaryColor: '#6B0D18',
    accentColor: '#D4A857',
    inkColor: '#3D1216',
  },
  category: VELVET_ARCH_CATEGORY,
  pages: AVAILABLE_TEMPLATE_DETAIL.pages,
};

export const AVAILABLE_TEMPLATE_DETAILS: TemplateDetail[] = [
  AVAILABLE_TEMPLATE_DETAIL,
  ROYAL_RAJASTHANI_TEMPLATE_DETAIL,
  ROYAL_FARMAAN_TEMPLATE_DETAIL,
  ROYAL_VELVET_ARCH_TEMPLATE_DETAIL,
];

export const AVAILABLE_TEMPLATES: TemplateSummary[] = AVAILABLE_TEMPLATE_DETAILS;

export function getPublicTemplateBySlug(slug: string): TemplateDetail | null {
  return AVAILABLE_TEMPLATE_DETAILS.find((tpl) => tpl.slug === slug) ?? null;
}

export function getDefaultCustomizationForTemplate(templateSlug: string): EditableSandPayload {
  const source =
    templateSlug === ROYAL_RAJASTHANI_TEMPLATE_SLUG
      ? DEFAULT_RAJASTHANI_CUSTOMIZATION
      : templateSlug === ROYAL_FARMAAN_TEMPLATE_SLUG
        ? DEFAULT_FARMAAN_CUSTOMIZATION
        : templateSlug === ROYAL_VELVET_ARCH_TEMPLATE_SLUG
          ? DEFAULT_VELVET_ARCH_CUSTOMIZATION
          : DEFAULT_SAND_CUSTOMIZATION;
  return {
    ...source,
    galleryImages: [...(source.galleryImages ?? [])],
    events: source.events.map((e) => ({ ...e })),
  };
}
