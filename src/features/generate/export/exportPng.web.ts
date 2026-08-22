import QRCode from 'qrcode';

import { ExportOptions, ExportResult, TRANSPARENT } from './exportTypes';

/**
 * Web PNG export (plan §3): render the code to a Canvas with the `qrcode`
 * library, then hand the data URL to an anchor download. No dependency beyond
 * the encoder, no server round-trip, works offline.
 *
 * Rasterising happens only at export time — the live preview stays SVG — so the
 * exported PNG is crisp at whatever size the user chose.
 */
export async function exportPng(options: ExportOptions): Promise<ExportResult> {
  const { content, foreground, background, size, ecc, quietZone } = options;
  if (!content.trim()) {
    return { ok: false, message: 'Enter some text or a URL first.' };
  }

  try {
    const canvas = document.createElement('canvas');
    await QRCode.toCanvas(canvas, content, {
      width: size,
      margin: quietZone ? 4 : 0,
      errorCorrectionLevel: ecc,
      color: {
        dark: foreground,
        // qrcode accepts 8-digit hex; '#00000000' is a transparent light module.
        light: background === TRANSPARENT ? '#00000000' : background,
      },
    });

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${options.fileName ?? 'qr-studio'}-${size}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return { ok: true, message: `Downloaded a ${size}×${size} PNG.` };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Could not export the image.',
    };
  }
}
