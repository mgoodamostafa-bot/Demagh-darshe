/**
 * Animations Design Tokens for Demagh Darsh Personal Operating System
 * Establishes consistent, comfortable transitions, and performance-first keyframe styles.
 */

export const animations = {
  durations: {
    fast: '150ms',
    normal: '250ms',
    slow: '400ms',
  },
  easings: {
    linear: 'linear',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    bounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  },
  classes: {
    fadeIn: 'animate-fadeIn',
    pulseSubtle: 'animate-pulse-subtle',
    scaleUp: 'animate-scaleUp',
    shimmer: 'animate-shimmer',
  }
};
