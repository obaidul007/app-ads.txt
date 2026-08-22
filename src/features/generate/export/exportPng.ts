import { ExportOptions, ExportResult } from './exportTypes';

/**
 * Native PNG export (plan §3, Phase 3).
 *
 * The native path saves to the photo library and hands off to the system share
 * sheet via `react-native-view-shot` + `expo-media-library`. That wiring — which
 * also needs the media-library permission flow and off-main-thread rasterising
 * for large sizes (plan §9) — is scheduled for Phase 3.
 *
 * This scaffold keeps the same signature as the web implementation so the
 * generator screen is platform-agnostic, and reports honestly that saving is
 * not wired yet rather than silently doing nothing.
 *
 * Metro resolves `exportPng.web.ts` on web and this file on native.
 */
export async function exportPng(_options: ExportOptions): Promise<ExportResult> {
  return {
    ok: false,
    message: 'Saving to your photo library arrives in the next build. For now, export from the web app.',
  };
}
