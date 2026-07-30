/**
 * Design System Utility Helpers for Demagh Darsh Personal Operating System
 * Enforces geometric precision and accessibility standards.
 */

export const designUtils = {
  /**
   * Calculates the inner corner radius based on outer radius and distance (padding).
   * Inner Radius = Outer Radius - Padding
   */
  calculateNestedRadius(outerRadiusPx: number, paddingPx: number): number {
    return Math.max(0, outerRadiusPx - paddingPx);
  },

  /**
   * Enforces standard paragraph character width constraints (65-75 ch)
   * to guarantee pristine editorial readability.
   */
  getReadableWidthClass(): string {
    return 'max-w-[65ch]';
  },

  /**
   * Standardizes visual borders to prevent stacking shadows and borders.
   * If border is prominent, removes shadow, and vice versa.
   */
  getAccentBorderClass(isActive: boolean): string {
    return isActive
      ? 'border-2 border-indigo-500 shadow-none'
      : 'border border-slate-200/50 dark:border-slate-800/60 shadow-xs';
  }
};
export default designUtils;
