import jsQR from 'jsqr';

/**
 * Decode a QR code from an image on web (plan §3, §5).
 *
 * The picked image is drawn to an offscreen canvas and its pixels handed to
 * jsQR. `inversionAttempts: 'attemptBoth'` lets us read inverted (light-on-dark)
 * codes as well as standard ones, covering the symbology range the plan calls
 * out. Everything happens on-device; nothing is uploaded.
 */
export async function decodeImageFromUri(uri: string): Promise<string | null> {
  const img = await loadImage(uri);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0);
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const result = jsQR(data, width, height, { inversionAttempts: 'attemptBoth' });
  return result?.data ?? null;
}

function loadImage(uri: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load the selected image.'));
    img.src = uri;
  });
}
