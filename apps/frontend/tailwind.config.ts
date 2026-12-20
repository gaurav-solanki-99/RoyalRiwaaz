import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          maroon: '#7C1D26',
          maroonDark: '#5A1219',
          gold: '#C99B3B',
          goldLight: '#F3E5C3',
          ivory: '#FFFDF8',
          sand: '#F7EFE2',
          ink: '#241816',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', '"Noto Serif Devanagari"', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
