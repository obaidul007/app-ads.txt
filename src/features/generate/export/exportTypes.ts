import { EccLevel } from '@/lib/qr/ecc';

/** Options for rendering the current form state to a PNG (plan §4, §3). */
export interface ExportOptions {
  content: string;
  foreground: string;
  /** A hex colour, or the literal 'transparent' for an alpha background. */
  background: string;
  /** Exported pixel dimension. */
  size: number;
  ecc: EccLevel;
  quietZone: boolean;
  /** Suggested file name without extension. */
  fileName?: string;
}

export interface ExportResult {
  ok: boolean;
  /** A user-facing message describing what happened. */
  message: string;
}

export const TRANSPARENT = 'transparent';
