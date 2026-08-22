import { scanFromURLAsync } from 'expo-camera';

/**
 * Decode a QR code from an image on native (plan §3, §5).
 *
 * expo-camera can scan a saved image directly via `scanFromURLAsync`, which
 * runs the platform's hardware-accelerated detector over the picked file — no
 * pixel copying and no extra native module. Restricted to QR so unrelated
 * barcodes in frame are ignored.
 *
 * Metro resolves `decodeImage.web.ts` on web (jsQR) and this file on native.
 */
export async function decodeImageFromUri(uri: string): Promise<string | null> {
  try {
    const results = await scanFromURLAsync(uri, ['qr']);
    return results?.[0]?.data ?? null;
  } catch {
    return null;
  }
}
