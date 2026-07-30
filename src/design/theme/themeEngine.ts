/**
 * Core Theme Manager for Demagh Darsh Personal Operating System
 * Programmatically coordinates Light, Dark, and High-Contrast modes.
 */

export type AppThemeType = 'light' | 'dark' | 'high-contrast';

export const themeEngine = {
  getTheme(): AppThemeType {
    if (typeof window === 'undefined') return 'light';
    const saved = localStorage.getItem('demagh_darsh_theme') as AppThemeType;
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  },

  setTheme(theme: AppThemeType) {
    if (typeof window === 'undefined') return;
    const root = window.document.documentElement;
    
    // Clean old state classes
    root.classList.remove('light', 'dark', 'high-contrast');
    
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'high-contrast') {
      root.classList.add('dark', 'high-contrast'); // High contrast is usually a dark overlay variant
    } else {
      root.classList.add('light');
    }

    localStorage.setItem('demagh_darsh_theme', theme);
  }
};
export default themeEngine;
