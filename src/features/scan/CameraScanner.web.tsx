import jsQR from 'jsqr';
import React, { useCallback, useEffect, useRef, useState } from 'react';

import { CameraScannerProps } from './cameraScannerTypes';
import { colors } from '@/ui/tokens';

/**
 * Web live camera scanner (plan §5, Phase 4).
 *
 * expo-camera's live barcode scanning is not reliable on the web, so this
 * variant drives the browser directly: `getUserMedia` for the rear camera, a
 * `<video>` element for the viewfinder, and a periodic jsQR pass over sampled
 * frames (`attemptBoth` so inverted codes read too). Everything stays on the
 * device — no frame ever leaves the browser.
 *
 * This file is web-only; Metro resolves `CameraScanner.tsx` on native.
 */
export function CameraScanner({ onScanned, onCancel }: CameraScannerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const lockRef = useRef(false);

  const [error, setError] = useState<string | null>(null);
  const [torch, setTorch] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);

  const stop = useCallback(() => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const tick = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || lockRef.current) return;

    if (video.readyState >= video.HAVE_ENOUGH_DATA) {
      const w = video.videoWidth;
      const h = video.videoHeight;
      if (w && h) {
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(video, 0, 0, w, h);
          const { data } = ctx.getImageData(0, 0, w, h);
          const found = jsQR(data, w, h, { inversionAttempts: 'attemptBoth' });
          if (found?.data) {
            lockRef.current = true;
            onScanned(found.data);
            return;
          }
        }
      }
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [onScanned]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const track = stream.getVideoTracks()[0];
        const caps = (track.getCapabilities?.() ?? {}) as MediaTrackCapabilities & {
          torch?: boolean;
        };
        setTorchSupported(!!caps.torch);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }
        rafRef.current = requestAnimationFrame(tick);
      } catch (e) {
        setError(
          e instanceof DOMException && e.name === 'NotAllowedError'
            ? 'Camera access was blocked. Allow it in your browser, or scan from a saved image.'
            : 'No camera is available. Try scanning from a saved image instead.',
        );
      }
    })();

    return () => {
      cancelled = true;
      stop();
    };
  }, [tick, stop]);

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    const next = !torch;
    try {
      await track.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] });
      setTorch(next);
    } catch {
      setTorchSupported(false);
    }
  };

  if (error) {
    return (
      <div style={styles.centered}>
        <p style={styles.errorText}>{error}</p>
        <button style={styles.secondaryBtn} onClick={onCancel}>
          Back
        </button>
      </div>
    );
  }

  return (
    <div style={styles.root}>
      <video ref={videoRef} style={styles.video} playsInline muted autoPlay />
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <div style={styles.overlay}>
        <div style={styles.reticle} />
      </div>

      <button
        style={styles.closeBtn}
        onClick={() => {
          stop();
          onCancel();
        }}
        aria-label="Close the camera"
      >
        ✕
      </button>

      <div style={styles.bottomBar}>
        {torchSupported ? (
          <button
            style={{ ...styles.torchBtn, ...(torch ? styles.torchOn : {}) }}
            onClick={toggleTorch}
            aria-label={torch ? 'Turn torch off' : 'Turn torch on'}
          >
            🔦
          </button>
        ) : null}
        <span style={styles.hint}>Point the camera at a QR code</span>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: { position: 'relative', width: '100%', height: '100%', background: '#000', overflow: 'hidden' },
  video: { width: '100%', height: '100%', objectFit: 'cover' },
  overlay: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  reticle: {
    width: 260,
    height: 260,
    borderRadius: 16,
    border: '3px solid rgba(255,255,255,0.9)',
    background: 'rgba(255,255,255,0.04)',
  },
  closeBtn: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 44,
    height: 44,
    borderRadius: 999,
    border: 'none',
    background: 'rgba(0,0,0,0.45)',
    color: '#fff',
    fontSize: 18,
    cursor: 'pointer',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
  },
  torchBtn: {
    width: 64,
    height: 64,
    borderRadius: 999,
    border: '1px solid rgba(255,255,255,0.4)',
    background: 'rgba(0,0,0,0.45)',
    fontSize: 22,
    cursor: 'pointer',
  },
  torchOn: { background: 'rgba(255,255,255,0.9)' },
  hint: {
    color: '#fff',
    fontSize: 13,
    background: 'rgba(0,0,0,0.4)',
    padding: '4px 12px',
    borderRadius: 999,
  },
  centered: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    background: '#111',
    color: colors.textInverse,
    gap: 16,
    padding: 24,
    textAlign: 'center',
  },
  errorText: { color: '#fff', maxWidth: 320 },
  secondaryBtn: {
    minHeight: 44,
    padding: '0 16px',
    borderRadius: 10,
    border: '1px solid rgba(255,255,255,0.4)',
    background: 'transparent',
    color: '#fff',
    cursor: 'pointer',
  },
};
