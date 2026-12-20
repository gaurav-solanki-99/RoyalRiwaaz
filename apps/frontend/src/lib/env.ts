export const frontendEnv = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? 'RoyalRiwaaz',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  defaultLocale: (process.env.NEXT_PUBLIC_DEFAULT_LOCALE === 'hi' ? 'hi' : 'en') as 'en' | 'hi',
};
