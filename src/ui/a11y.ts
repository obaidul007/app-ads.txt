import { Platform } from 'react-native';

/**
 * Accessibility helpers (plan §6, WCAG 2.1 AA).
 *
 * These centralise the small cross-platform differences so screens do not
 * scatter `Platform.select` calls through their JSX.
 */

/**
 * Props that make a View announce itself as a labelled form field. On web
 * react-native-web maps `accessibilityLabel` to `aria-label`; on native it
 * sets the platform label. Placeholders are never used as the only label
 * (plan §6), so callers must always pass a real `label`.
 */
export function fieldA11y(label: string, hint?: string) {
  return {
    accessibilityLabel: label,
    accessibilityHint: hint,
  } as const;
}

/**
 * Props for a polite live region. Used by the preview to announce "QR code
 * updated" without stealing focus. `aria-live=polite` on web; native uses
 * `accessibilityLiveRegion`.
 */
export function politeLiveRegion() {
  return Platform.select({
    web: { role: 'status' as const, 'aria-live': 'polite' as const },
    default: { accessibilityLiveRegion: 'polite' as const },
  });
}

/**
 * Props marking a control as part of a radio group (the ECC selector, §6).
 */
export function radioA11y(label: string, selected: boolean) {
  return {
    accessibilityRole: 'radio' as const,
    accessibilityState: { selected },
    accessibilityLabel: label,
  } as const;
}
