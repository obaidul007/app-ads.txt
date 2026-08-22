/**
 * Contrast is a correctness issue, not a style issue (plan §4).
 *
 * Scanners need roughly a 3:1 luminance ratio between foreground and
 * background, and dark-on-light rather than the inverse. We compute the ratio
 * on every colour change and, below threshold, surface a non-blocking warning.
 * We warn, we do not prevent — some users composite deliberately.
 */

/** Minimum luminance ratio a scanner can rely on (plan §4). */
export const MIN_CONTRAST_RATIO = 3;

export interface ContrastResult {
  /** WCAG-style contrast ratio, 1–21. */
  ratio: number;
  /** True when foreground is darker than background (the scannable direction). */
  darkOnLight: boolean;
  /** True when the pair should scan reliably. */
  ok: boolean;
  /** Warning text to show beside the preview, or null when the pair is fine. */
  warning: string | null;
}

interface Rgb {
  r: number;
  g: number;
  b: number;
}

/**
 * Parse a #RGB, #RRGGBB or #RRGGBBAA hex string to RGB. Returns null for
 * anything unparseable so callers can decide how to treat a partial entry.
 */
export function parseHexColor(input: string): Rgb | null {
  const hex = input.trim().replace(/^#/, '');
  if (![3, 6, 8].includes(hex.length) || /[^0-9a-fA-F]/.test(hex)) {
    return null;
  }
  const full =
    hex.length === 3
      ? hex
          .split('')
          .map((c) => c + c)
          .join('')
      : hex.slice(0, 6);
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 0xff,
    g: (num >> 8) & 0xff,
    b: num & 0xff,
  };
}

/** Relative luminance per WCAG 2.1. */
function relativeLuminance({ r, g, b }: Rgb): number {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * Assess a foreground/background pair. When either colour cannot be parsed the
 * result is treated as "ok" (no warning) so a half-typed hex value does not
 * flash a scary message; the caller validates hex entry separately.
 */
export function checkContrast(foreground: string, background: string): ContrastResult {
  const fg = parseHexColor(foreground);
  const bg = parseHexColor(background);
  if (!fg || !bg) {
    return { ratio: NaN, darkOnLight: true, ok: true, warning: null };
  }

  const lfg = relativeLuminance(fg);
  const lbg = relativeLuminance(bg);
  const lighter = Math.max(lfg, lbg);
  const darker = Math.min(lfg, lbg);
  const ratio = (lighter + 0.05) / (darker + 0.05);
  const darkOnLight = lfg < lbg;

  const ok = ratio >= MIN_CONTRAST_RATIO && darkOnLight;
  let warning: string | null = null;
  if (!ok) {
    warning = 'This colour pair may not scan reliably.';
  }

  return { ratio, darkOnLight, ok, warning };
}
