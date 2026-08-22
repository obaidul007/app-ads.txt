/**
 * Design tokens for QR Studio.
 *
 * A single source of truth for colour, spacing, radius and type so every
 * primitive and screen reads from the same scale. Deliberately small — the
 * app is one product with a narrow surface.
 */

export const colors = {
  // Surfaces
  background: '#ffffff',
  surface: '#f7f7f8',
  surfaceAlt: '#eeeef1',
  border: '#d8d8de',

  // Text
  text: '#141416',
  textMuted: '#5c5c66',
  textInverse: '#ffffff',

  // Brand / accent
  accent: '#2f6df6',
  accentPressed: '#2457cf',

  // Feedback
  warning: '#b3541e',
  warningSurface: '#fff3e9',
  danger: '#c0341d',
  success: '#1f8a48',

  // QR defaults (plan §4)
  qrForeground: '#000000',
  qrBackground: '#ffffff',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  pill: 999,
} as const;

export const typography = {
  title: { fontSize: 24, fontWeight: '700' as const, lineHeight: 30 },
  heading: { fontSize: 18, fontWeight: '600' as const, lineHeight: 24 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  label: { fontSize: 14, fontWeight: '600' as const, lineHeight: 20 },
  caption: { fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
  mono: { fontSize: 13, fontFamily: 'Courier', lineHeight: 18 },
} as const;

/**
 * Minimum interactive target size (plan §6, WCAG 2.1 AA).
 * Every touchable control should be at least this on each axis.
 */
export const MIN_TARGET = 44;
