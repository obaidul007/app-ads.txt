/**
 * Error-correction levels and the plain-language guidance the plan (§4) says
 * must accompany them. Error correction is the control users understand least,
 * so the interface explains it in outcomes rather than percentages alone.
 */

export type EccLevel = 'L' | 'M' | 'Q' | 'H';

export interface EccInfo {
  level: EccLevel;
  /** Approximate data-recovery capacity. */
  recovery: number;
  /** Short label shown on the segmented control. */
  label: string;
  /** One-line "when it is the right choice" guidance. */
  guidance: string;
}

export const ECC_LEVELS: readonly EccInfo[] = [
  {
    level: 'L',
    recovery: 0.07,
    label: 'Smallest code',
    guidance: 'Clean digital display, long URLs, screen-only use.',
  },
  {
    level: 'M',
    recovery: 0.15,
    label: 'Balanced (recommended)',
    guidance: 'The default for almost everything, including print.',
  },
  {
    level: 'Q',
    recovery: 0.25,
    label: 'Tolerates wear',
    guidance: 'Stickers, packaging, anything handled or outdoors.',
  },
  {
    level: 'H',
    recovery: 0.3,
    label: 'Most robust',
    guidance: 'Codes with a logo overlaid, or printed on rough surfaces.',
  },
] as const;

/** The plan's default error-correction level (§4). */
export const DEFAULT_ECC: EccLevel = 'M';

export function eccInfo(level: EccLevel): EccInfo {
  const info = ECC_LEVELS.find((e) => e.level === level);
  if (!info) {
    throw new Error(`Unknown ECC level: ${level}`);
  }
  return info;
}
