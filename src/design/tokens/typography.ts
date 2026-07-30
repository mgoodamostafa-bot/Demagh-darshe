/**
 * Typography Design Tokens for Demagh Darsh Personal Operating System
 * Defines clear typography rules, font weights, and scales for dual-language layout (Arabic/English).
 */

export const typography = {
  fonts: {
    sans: "var(--font-sans, 'Readex Pro', 'Cairo', 'Plus Jakarta Sans', -apple-system, sans-serif)",
  },
  sizes: {
    displayXl: '2.5rem',  // 40px
    displayL: '2rem',     // 32px
    headingXl: '1.75rem', // 28px
    headingL: '1.5rem',   // 24px
    headingM: '1.25rem',  // 20px
    headingS: '1.125rem', // 18px
    bodyXl: '1.125rem',   // 18px
    bodyL: '1rem',        // 16px
    bodyM: '0.875rem',    // 14px
    bodyS: '0.75rem',     // 12px
    caption: '0.75rem',   // 12px
    label: '0.625rem',    // 10px
  },
  weights: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    black: '900',
  },
  lineHeights: {
    none: '1',
    tight: '1.2',
    snug: '1.35',
    normal: '1.5',
    relaxed: '1.625',
    loose: '2',
  }
};
