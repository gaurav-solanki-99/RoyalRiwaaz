/**
 * Shared design foundation tokens across Customer Frontend (royal Indian wedding palette)
 * and Admin Panel (clean SaaS operational palette).
 */
export const designTokens = {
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
    admin: {
      primary: '#4F46E5',
      primaryDark: '#3730A3',
      secondary: '#0F172A',
      surface: '#FFFFFF',
      canvas: '#F8FAFC',
      border: '#E2E8F0',
      muted: '#64748B',
    },
  },
  typography: {
    displayFont: '"Cormorant Garamond", "Noto Serif Devanagari", Georgia, serif',
    bodyFont: '"Plus Jakarta Sans", "Noto Sans Devanagari", system-ui, sans-serif',
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2.5rem',
    '2xl': '4rem',
  },
  radius: {
    sm: '0.375rem',
    md: '0.625rem',
    lg: '1rem',
    pill: '9999px',
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },
} as const;
