import { EccLevel } from './ecc';

/**
 * QR capacity awareness (plan §4).
 *
 * Raising the error-correction level increases the module count, so the same
 * physical size holds fewer, denser modules. When the payload plus the chosen
 * level approaches the capacity limit, the app should surface an inline note
 * suggesting a shorter URL or a lower level rather than silently producing a
 * code that scanners struggle with.
 *
 * The numbers below are the maximum byte-mode (UTF-8) capacities for a QR
 * Model 2 version-40 symbol at each error-correction level. Byte mode is used
 * because it is the mode a free-text/URL payload encodes to, and it is the
 * conservative choice for mixed content such as UTF-8 / Bangla text.
 *
 * Source: ISO/IEC 18004 capacity tables.
 */
const MAX_BYTES_BY_ECC: Record<EccLevel, number> = {
  L: 2953,
  M: 2331,
  Q: 1663,
  H: 1273,
};

/**
 * Fraction of the maximum at which we start warning the user. Below this the
 * code encodes comfortably; at or above it we suggest trimming.
 */
const WARN_FRACTION = 0.9;

export interface CapacityStatus {
  /** UTF-8 byte length of the content. */
  bytes: number;
  /** Maximum byte capacity at this ECC level. */
  max: number;
  /** True when the content exceeds what this level can encode at all. */
  exceeds: boolean;
  /** True when the content is close to (or over) the limit — show a note. */
  nearLimit: boolean;
  /** A ready-to-render suggestion, or null when there is nothing to say. */
  message: string | null;
}

/** UTF-8 byte length without relying on a Node Buffer (works on RN/web). */
export function utf8ByteLength(text: string): number {
  // TextEncoder is available on web and modern React Native runtimes.
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text).length;
  }
  // Fallback: count bytes per code point.
  let bytes = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0;
    if (cp <= 0x7f) bytes += 1;
    else if (cp <= 0x7ff) bytes += 2;
    else if (cp <= 0xffff) bytes += 3;
    else bytes += 4;
  }
  return bytes;
}

export function checkCapacity(content: string, ecc: EccLevel): CapacityStatus {
  const bytes = utf8ByteLength(content);
  const max = MAX_BYTES_BY_ECC[ecc];
  const exceeds = bytes > max;
  const nearLimit = bytes >= max * WARN_FRACTION;

  let message: string | null = null;
  if (exceeds) {
    message = `This content is too long for level ${ecc}. Shorten it or choose a lower error-correction level.`;
  } else if (nearLimit) {
    message = `Nearing the capacity limit for level ${ecc}. A shorter URL or a lower level will scan more reliably.`;
  }

  return { bytes, max, exceeds, nearLimit, message };
}
