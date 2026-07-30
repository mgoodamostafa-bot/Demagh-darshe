/**
 * Z-Index Design Tokens for Demagh Darsh Personal Operating System
 * Establishes absolute layer depths for standard layouts, sidebars, and modals.
 */

export const zindex = {
  deep: -10,
  base: 0,
  flat: 1,
  widget: 2,
  nav: 10,
  topbar: 20,
  sticky: 30,
  popover: 40,
  modalBackdrop: 100,
  modal: 110,
  toast: 200,
  max: 9999,
};

export const zindexClasses = {
  deep: 'z-[-10]',
  base: 'z-0',
  flat: 'z-1',
  widget: 'z-2',
  nav: 'z-10',
  topbar: 'z-20',
  sticky: 'z-30',
  popover: 'z-40',
  backdrop: 'z-[100]',
  modal: 'z-[110]',
  toast: 'z-[200]',
  max: 'z-[9999]',
};
