# QR Studio — Premium UI/UX Design Spec

> **Version 1.0** · Design direction: **"Obsidian & Gold"** · Platforms: iOS · Android · Web (Expo / React Native)
>
> Derived with the `ui-ux-pro-max` design-intelligence skill (design-system, color, typography, react-native stack, and the native pre-delivery checklist), then synthesized into a single opinionated direction for this app. Where a value came from the skill it is marked _(skill)_.

---

## 1. Why this design is different (competitor analysis)

The QR / scanner category on both stores looks the same, and looks cheap. A quick survey of the popular free scanner apps shows a repeating pattern:

| What competitors do | Why it feels cheap | What QR Studio does instead |
|---|---|---|
| Bright **blue / teal / green** chrome, stock gradients | Interchangeable, "template" feel | **Near-black canvas + a single warm gold accent** — calm, premium, unmistakable |
| **Banner + interstitial ads** on the result screen | Breaks trust at the exact moment a link needs scrutiny | **Zero ads, zero network** — the result screen is sacred |
| **Full-screen splash, "Generate" buttons, modal upsells** | Friction; the app feels like a funnel | **Zero-latency**: the code is the live output of the form; scanner opens straight to the viewfinder |
| Emoji icons, mismatched stroke weights | Inconsistent, unprofessional _(skill: pro-rules §Icons)_ | **One vector icon family**, 1.75px stroke, tokenised sizes |
| Cluttered result: raw string dumped, no parsing | User does the work | **Payload is classified**, the safe action is offered first, raw text is secondary |

**Positioning line:** _"The calm, private QR tool."_ The entire visual language is built to signal **trust and restraint** — the plan's own risk table (§9) says the way to win this crowded category is to *differentiate on trust*. Design is how that promise is felt before a word is read.

---

## 2. Design principles

1. **Restraint is the brand.** One accent colour, generous negative space, no decoration that isn't doing a job. _(skill style: Minimalism / Liquid Glass)_
2. **The output is always visible.** In the generator the preview never leaves the screen; in the scanner the viewfinder is full-bleed. Never hide the thing the user is working on.
3. **Slow the user down only where it protects them.** Everything is instant — except opening a scanned link, which is deliberately a two-step, well-lit decision.
4. **Dark-first, but truly dual-theme.** The scanner lives in the dark; the generator is beautiful in both. Every token is defined for light *and* dark and verified independently _(skill: pro-rules §Light/Dark)_.
5. **Accessible by construction.** 4.5:1 text contrast, 44/48pt targets, labels on every control, reduced-motion honoured. Not a pass at the end — a constraint from the start.

---

## 3. Colour system

**Direction:** _Premium black + warm gold_, dark-first. Neutrals are **warm stone** (not blue-gray) so the near-black feels expensive rather than clinical. _(skill color: "Premium black + gold", warm stone ramp)_

### 3.1 Dark theme (default / signature)

| Role | Hex | Notes |
|---|---|---|
| `background` | `#0C0A09` | Warm near-black (OLED-friendly) |
| `surface` | `#17130F` | Raised panels |
| `card` | `#211C18` | Cards, sheets, inputs |
| `border` | `#2A2521` | Hairlines, dividers (visible on dark) |
| `foreground` | `#FAFAF9` | Primary text (~19:1) |
| `muted` (fg) | `#A8A29E` | Secondary text (≥7:1) |
| `accent` | `#E3B341` | **Signature gold** — CTAs, active states, focus ring |
| `on-accent` | `#1C1917` | Dark text on gold fills |
| `success` | `#22C55E` | Scan lock, valid contrast |
| `warning` | `#F5B301` | Contrast/capacity notices |
| `danger` | `#F87171` | Errors, unsafe-link flags |

### 3.2 Light theme

| Role | Hex | Notes |
|---|---|---|
| `background` | `#FAFAF9` | Warm off-white |
| `surface` | `#F5F5F4` | Sections |
| `card` | `#FFFFFF` | Cards, inputs |
| `border` | `#E7E5E4` | Hairlines |
| `foreground` | `#0C0A09` | Primary text (~19:1) |
| `muted` (fg) | `#57534E` | Secondary text (≥7:1) |
| `accent` | `#A16207` | **Gold, darkened for AA on white** |
| `on-accent` | `#FFFFFF` | Text on gold fills |
| `success` | `#15803D` · `danger` | `#B91C1C` · `warning` | `#B45309` |

### 3.3 Rules
- **Semantic tokens only** in components — never a raw hex in a screen _(skill: pro-rules §Token-driven theming)_. This maps directly onto the existing `src/ui/tokens.ts`.
- The gold accent is for **emphasis and fills**, not body text.
- **Colour is never the only signal**: the contrast warning, unsafe-link flag, and scan success all pair colour with an icon + text.

---

## 4. Typography

**Pairing:** **Space Grotesk** (display / headings) · **Inter** (body & UI) · **JetBrains Mono** (raw scanned/QR payload strings). Space Grotesk gives a distinctive, premium-technical character that sets the app apart; Inter keeps dense UI legible; mono makes raw codes unambiguous. _(skill typography + google-fonts: grotesk family, developer/Inter pairing, JetBrains Mono)_

```
Space Grotesk: 500, 600, 700   → screen titles, numbers, brand
Inter:         400, 500, 600    → labels, body, buttons
JetBrains Mono: 400, 500        → scanned content, hex values
```

### Type scale (dp)

| Token | Size / Line | Weight | Use |
|---|---|---|---|
| `display` | 32 / 38 | Space Grotesk 700 | Screen hero (History empty, onboarding) |
| `title` | 24 / 30 | Space Grotesk 600 | Screen titles |
| `heading` | 18 / 24 | Space Grotesk 600 | Card headings |
| `body` | 16 / 24 | Inter 400 | Default text (base 16, LH 1.5 _(skill)_) |
| `label` | 14 / 20 | Inter 600 | Field labels, buttons |
| `caption` | 13 / 18 | Inter 400 | Hints, meta |
| `mono` | 14 / 20 | JetBrains Mono 400 | Raw payload / hex |

> Support **Dynamic Type / largest system size** without breakage — cap growth on numeric-heavy rows, let text wrap, never clip _(skill: pre-delivery)_.

---

## 5. Spacing, radius, elevation, motion

**Spacing (4/8 rhythm)** _(skill: pro-rules §Layout)_: `4 · 8 · 12 · 16 · 24 · 32 · 48`. Section tiers 16 / 24 / 32.

**Radius:** `sm 10 · md 14 · lg 20 · pill 999`. Slightly larger than default = softer, more premium.

**Elevation (dark):** depth by **surface lightness + hairline border**, not heavy shadows. One soft ambient shadow for sheets/FAB only. On light: 1 subtle shadow token for cards.

**Motion** _(skill motion tier: Standard; pro-rules §Interaction)_:
- Tap feedback **80–150ms** (opacity/scale 0.98, never a layout shift).
- Transitions **180–260ms**, ease `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Exit slightly faster than enter.
- **Reduced-motion:** scan-line, stagger, and sheet spring collapse to instant final state.

---

## 6. Iconography

- **One family**: `@expo/vector-icons` (Lucide/Feather set). **No emoji as icons** _(skill: pro-rules §Icons — the current tab-bar glyphs and torch emoji must be replaced)_.
- Stroke **1.75px**, sizes tokenised `icon-sm 20 · icon-md 24 · icon-lg 28`.
- **Outline** for inactive, **filled** for active tab — one style per hierarchy level.
- Decorative icons beside text → hidden from the a11y tree; standalone icon controls → accessible name + state.

---

## 7. Component specifications

All controls ≥ **44pt (iOS) / 48dp (Android)**, ≥ **8dp** apart, with pressed feedback and disabled semantics _(skill: react-native stack + pro-rules)_. Use `hitSlop` when the visual is smaller _(skill: react-native "Set hitSlop for small targets")_.

| Component | Spec |
|---|---|
| **Button (primary)** | Gold fill, `on-accent` text, radius `md`, height 52, press → scale 0.98 + 92% opacity. Icon optional, leading, 24. |
| **Button (secondary)** | `card` fill, `border` hairline, `foreground` text. |
| **Text field** | `card` fill, 1px `border`, focus → 2px gold ring. Persistent label above (never placeholder-only). Mono font for hex/URL entry. |
| **Segmented control (ECC)** | Radio group; active segment = gold fill + `on-accent`; caption below explains the choice. |
| **Colour field** | Swatch (44²) + mono hex input, paired — usable without colour perception. |
| **Toggle** | Native `Switch`, gold track when on. |
| **Chip / tag** | Payload-type label on the result screen; `surface` fill, `muted` text, `nowrap`. |
| **Card / sheet** | `card` fill, radius `lg`, 16 padding, hairline border. Bottom sheets for results. |
| **Bottom tab bar** | 3 tabs, safe-area padded, active = filled gold icon + label; inactive = outline + `muted`. |
| **Warning banner** | Icon + text; `warning`/`danger` tint at 12% over surface; `role="alert"`. |
| **FAB (scanner)** | On Generate/History, a gold circular "Scan" FAB is the app's primary action. |

---

## 8. Screen-by-screen redesign

### 8.1 Generate
- **Wide (≥720px):** two columns — controls left (scrolling), **sticky preview** right on a subtly distinct `surface` panel.
- **Phone:** preview **pinned to top** in a rounded `card`, controls scroll beneath. The code is never out of view.
- Preview sits on a soft "stage": centered, generous padding, quiet-zone visible. Empty state = a dashed placeholder with *"Your code appears as you type"* — never a broken-code render.
- Order: **Content → Foreground/Background → Size → Error correction → Quiet zone**.
- **Contrast** + **capacity** notices appear inline beside the preview as calm banners (warn, never block).
- Primary action: **Download PNG** (web) / **Save & Share** (native) as a gold button beneath the preview.

### 8.2 Scan — home
- Two large, equal cards: **Scan with camera** (primary, gold button) and **Scan from image** (secondary). Both first-class _(plan §5)_.
- One short trust line: *"Read on your device. Nothing is uploaded."*

### 8.3 Scan — live camera (the hero screen)
- **Full-bleed viewfinder, opens immediately**, no intermediate screen _(plan §5)_.
- **Reticle**: rounded square, 72% width, thin gold frame + animated gold scan-line (suppressed under reduced-motion). Surround dimmed with a measured scrim.
- **Torch** toggle: 64² glass pill, bottom-centre, thumb-reachable; filled gold when on.
- **Close**: top-left, safe-area padded, on a 40% scrim.
- **Lock moment**: haptic tap + reticle flashes `success` green; camera freezes; result sheet rises. _(plan §5)_
- **Permission denied**: full explanation + "Open settings" deep link — never a dead end.

### 8.4 Scan — result (bottom sheet over frozen frame)
- Payload-type **chip** at top (Link / Wi-Fi / Contact / …).
- **Primary action first** as a gold button (Open, Add contact, Join network…).
- For **links**: show the **resolved host large**, full URL in mono beneath, punycode/lookalike flag as a `danger` banner, and the line *"QR Studio never opens links automatically."* Two-step, well-lit.
- For **payment**: parsed fields shown for review; **no** auto-action.
- **Raw content** always present, mono, in a muted card, selectable.
- Footer: **Scan another** (secondary).

### 8.5 History
- Newest-first list; each row: type chip + kind (Generated/Scanned) + date, content on one line (`numberOfLines={2}`), star + delete as `hitSlop`-expanded icon buttons.
- **Empty state**: centred display type + short line + a gold "Create your first code" button.
- Header: title + "Clear" (secondary). Privacy line: *"Stored only on this device."*

### 8.6 Settings (new, small)
- Default ECC, default size, transparent-background default.
- **Clear history** (destructive, confirm).
- About / privacy statement (plan §7): plainly states nothing leaves the device.

---

## 9. Accessibility commitments (WCAG 2.1 AA)

- Text contrast **≥ 4.5:1** in **both** themes, verified independently _(skill)_.
- Non-text/meaningful icons & control borders **≥ 3:1**.
- Every control: visible persistent label + `accessibilityLabel`; ECC is a real radio group; preview has a **polite live region** ("QR code updated").
- Targets **≥ 44/48**, spacing **≥ 8dp**, `hitSlop` on icon buttons.
- **Reduced motion** and **Dynamic Type** supported without layout break.
- Colour never the sole indicator (contrast/link/lock all pair colour + icon + text).
- Safe areas respected for header, tab bar, camera controls; scroll content inset past fixed bars.

---

## 10. Mapping to the codebase (actionable)

This spec drops onto the existing structure with **no architecture change** — only `src/ui/tokens.ts` and component styling:

1. **`src/ui/tokens.ts`** → replace the flat palette with the **dark + light semantic tokens** in §3; add `radius` (10/14/20), the §5 spacing tiers, and the §4 type scale. Wire a `useTheme()` hook off `useColorScheme()`.
2. **Fonts** → add Space Grotesk / Inter / JetBrains Mono via `expo-font` (or `@expo-google-fonts/*`); set `typography` families in tokens.
3. **Icons** → add `@expo/vector-icons`; replace tab glyphs (`◧ ⛶ ≡`) and the torch/star/✕ emoji with Lucide icons _(pro-rules §Icons)_.
4. **`primitives.tsx`** → apply button/field/card specs (§7), press feedback, gold focus ring.
5. **Generate / Scan / History screens** → apply §8 layouts; add the gold **Scan FAB** and a **Settings** screen.
6. **CameraScanner** → gold reticle + scan-line, glass torch pill, success-flash on lock (§8.3).

---

## 11. Pre-delivery checklist _(skill: pro-rules, canonical)_

**Visual**
- [ ] No emoji icons; one icon family, consistent stroke & sizing
- [ ] Pressed states never shift layout
- [ ] Semantic tokens only (no per-screen hex)

**Interaction**
- [ ] Tap feedback 80–150ms on every touchable
- [ ] Targets ≥ 44pt (iOS) / 48dp (Android); `hitSlop` where smaller
- [ ] Disabled states clear and inert
- [ ] Screen-reader focus order matches visual order

**Light / Dark**
- [ ] Text ≥ 4.5:1 in **both** themes (verified, not inferred)
- [ ] Borders & interaction states visible in both
- [ ] Camera scrim measured against real frame

**Layout**
- [ ] Safe areas for header, tab bar, camera controls
- [ ] Scroll content not hidden behind fixed bars
- [ ] Tested at 375px + landscape; 4/8dp rhythm intact

**Accessibility**
- [ ] Labels, hints, inline errors on all fields
- [ ] Colour never the only indicator
- [ ] Reduced motion + Dynamic Type without breakage
- [ ] Decorative icons hidden from a11y tree; icon controls named + stateful

---

## 12. Sources
Generated via the `ui-ux-pro-max` skill: `--design-system` (QR / scanner / premium), `--domain color` (premium dark / black+gold), `--domain typography` + `--domain google-fonts` (grotesk, Inter, JetBrains Mono), `--stack react-native` (touch, hitSlop, navigation), `--domain ux` (empty state, onboarding, permissions), and `references/pro-rules.md` (native pre-delivery checklist). Skill data snapshot: 88 styles · 192 palettes · 74 font pairings · 119 UX guidelines · 25 charts.
