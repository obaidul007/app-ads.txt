# QR Studio

A QR code **generator** and **universal scanner**. It does one job well, works
fully offline, and asks for no account. One Expo (React Native + TypeScript)
codebase ships to **Android, iOS and Web**.

This repository is the scaffold for that app, built from the *QR Studio —
Product & Technical Plan* (v1.0). It also hosts the AdMob `app-ads.txt` used to
verify the shipped mobile app's ad inventory.

## What's in this first pass

Per the plan's recommended first slice — a demonstrable build — this scaffold
implements the **generator** and **scan-from-image**:

- **Generator (§4)** — live SVG preview that updates as you type (no "Generate"
  button), foreground/background colour pickers paired with hex fields, a size
  control (256–2048 px), an error-correction selector (L/M/Q/H) with
  plain-language guidance, a quiet-zone toggle, a **contrast warning** when a
  colour pair won't scan, a **capacity warning** as the payload nears the limit,
  and **PNG download on web**.
- **Live camera scan (§5)** — a full-bleed viewfinder with a reticle, a torch
  toggle, and a haptic tap the moment a code locks. Native uses `expo-camera`
  barcode scanning; web drives `getUserMedia` + jsQR frame decoding. The
  reticle animation is suppressed under reduce-motion.
- **Scan from image (§5)** — pick a photo or screenshot and decode it
  on-device (jsQR on web, `expo-camera` `scanFromURLAsync` on native).
- Both scan paths feed one pipeline: the result is **classified** (URL, Wi-Fi,
  contact, calendar, geo, phone/SMS, payment, text), the obvious action is
  offered first, and the raw text is always shown. Scanned links are **never
  auto-opened**: the domain is shown in full and punycode / lookalike
  characters are flagged.
- **History (§7)** — every generated and scanned code is stored in on-device
  SQLite, capped at 500 rows (oldest non-favourited pruned first). Nothing
  leaves the device.
- **Accessibility (§6)** — persistent labels (never placeholder-only), radio
  group for error correction, a polite live region on the preview, colour
  controls paired with hex entry, and 44×44 minimum targets throughout.

### Scaffolded but deferred

- Native save-to-gallery and share sheet (Phase 3).
- Multi-code-in-frame selection (a live-camera refinement) — the current
  scanner locks on the first code it reads.

## Architecture (plan §3)

```
/src
  /features/generate  — form, live preview, PNG export
  /features/scan      — image decode, payload result router
  /features/history   — SQLite list, favourite, delete, prune
  /lib/qr             — error-correction, capacity, contrast
  /lib/payload        — classify scanned content, link safety
  /ui                 — tokens, primitives, a11y helpers
  /navigation         — Generate / Scan / History tabs
  /persistence        — AsyncStorage preferences
```

Shared logic lives in platform-agnostic modules; only the rendering surface and
the export/scan paths differ per platform (`*.web.ts` vs `*.ts`, resolved by
Metro).

## Getting started

```bash
npm install
npm run web        # run in the browser (generator + scan-from-image)
npm run ios        # or android — requires a device/simulator
```

## Checks

```bash
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm test           # jest — unit tests for qr + payload logic
npm run export:web # build the static web bundle
```

## Running on your phone

Everything the app currently imports is Expo Go–compatible, so there are two
ways onto a device — no local Android SDK needed for either.

### Fastest: Expo Go (no build)

1. Install **Expo Go** from the Play Store / App Store.
2. On a machine with this repo: `npm install`, then `npx expo start --tunnel`.
3. Scan the QR code with Expo Go (Android) or the Camera app (iOS).

Good for instant testing. The generator and scan-from-image both work here.

### Installable APK: EAS Build (cloud)

Produces a real `.apk` you can sideload — built in Expo's cloud, so no Android
SDK is required on your machine.

```bash
npm install -g eas-cli      # or use: npx eas-cli@latest <cmd>
eas login                   # your free Expo account
eas init                    # links the project; for this dynamic app.config.ts
                            # it prints an extra.eas.projectId to paste in
eas build -p android --profile preview
```

When the build finishes, EAS shows a QR code and a download URL. Open it on the
phone, download the APK, and tap it to install (Android will ask you to allow
installing from this source). The `preview` profile in `eas.json` is configured
to output an APK rather than an app bundle for exactly this.

> A standalone APK is required because the app uses native modules
> (camera, SQLite); it cannot be delivered as a plain web download.

## Roadmap

- **v1.1** — logo embedding (forced level H), rounded modules, gradient fills.
- **v1.2** — bulk generation from CSV, batch ZIP export.
- **v1.3** — templates for Wi-Fi, vCard and payment payloads.
- **Under evaluation** — dynamic QR codes (needs a redirect service).
