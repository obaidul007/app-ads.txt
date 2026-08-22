# openGym — Product & Technical Plan

**Version:** 1.0
**Status:** Draft for build
**Type:** From-scratch clone plan, modelled on the reference project
[`arvids-unavailable/openGym`](https://github.com/arvids-unavailable/openGym)
(upstream: `DuarteSantos8/openGym`).

> A self-hosted gym & body-weight tracker you actually own. Plan your week, run
> guided workouts, track every set and your body weight over time — on your
> phone, synced across devices, behind your own passkey login. No accounts on
> someone else's server, no subscription.

This document is the blueprint a team (or an agent) can build from without
further design decisions. It states the product scope, the principles that
settle trade-offs, the architecture, the data model, the API surface, the
security model, and a phased delivery plan with a demonstrable first slice.

---

## 1. Product

### 1.1 The one-line pitch

Own your training data. openGym is a self-hosted web app (installable as a PWA,
plus a standalone Android build) that plans workouts, guides you through them
set by set, and charts your progress — all stored as plain JSON files on a box
you control, gated by passkeys.

### 1.2 Who it's for

- People who want a serious workout logger without an account, a subscription,
  or their body data sitting in someone else's cloud.
- Self-hosters who already run a home server / NAS and add services via Docker
  Compose.
- Lifters who follow structured progression (linear progression, double
  progression, 5/3/1) and want the app to do the bookkeeping.

### 1.3 What it is *not*

- Not a social network. No feed, no followers, no leaderboards.
- Not a coaching marketplace. No paid programs, no in-app purchases.
- Not a nutrition tracker (out of scope for v1; see §12 roadmap).

### 1.4 Guiding principles (these settle every trade-off)

1. **You own the data.** Storage is plain JSON on disk. Export and import are
   first-class, one tap, no lock-in. Anything the app can show, the user can
   take with them.
2. **Single-origin, passkey-first.** The web UI and API are served from one
   origin so WebAuthn works cleanly. No passwords to leak.
3. **Offline is normal, not a fallback.** The app is a PWA that runs a full
   workout with no network. Sync reconciles when a connection returns.
4. **Small and legible.** Framework-less backend, a single auth dependency,
   JSON files instead of a database server. A new self-hoster should grasp the
   whole system in an afternoon.
5. **Free forever.** AGPL v3.0. The project will not become proprietary or
   subscription-based; the license enforces that for downstream forks too.

---

## 2. Success criteria (v1 "done")

- A self-hoster can go from `git clone` to a working login in under five
  minutes on a single `docker compose up`.
- A user can build a weekly routine, run a guided session end to end (with rest
  timers and per-set logging), and see the session reflected in their history,
  1RM estimates, weight chart, and muscle-group map.
- Full JSON export produces a file that re-imports into a clean instance with no
  loss.
- The app scores as installable (PWA) and completes a full workout with the
  network disabled.
- Passkey registration and login work on iOS Safari, Android Chrome, and a
  desktop browser against the same instance.

---

## 3. Architecture

Three components, one origin.

```
                         ┌──────────────────────────────┐
                         │           nginx               │
   browser / PWA ──────► │  serves static SPA at  /      │
   (single origin)       │  proxies API at        /api   │ ──► API (Node.js)
                         └──────────────────────────────┘          │
                                                                     ▼
                                                            ./data (JSON files
                                                             + session keys)
```

- **Frontend** — React 19 + Vite SPA, built to static files, served by nginx.
- **API** — Node.js, no web framework. HTTP handled with the standard `http`
  module and a tiny router. One production dependency: `@simplewebauthn/server`
  for passkeys.
- **nginx** — serves the built SPA and reverse-proxies `/api/*` to the Node
  process so the browser sees a **single origin** (required for passkeys and for
  the PWA service worker scope).
- **Storage** — plain JSON files under `./data`, one file per user plus shared
  reference data (the exercise catalogue). Session signing keys also live under
  `./data`.
- **Packaging** — Docker Compose brings up nginx + API together. `./data` is a
  bind-mounted volume so upgrades never touch user data.

Rationale for "no database": the working set is tiny (one user's training
history is kilobytes to low megabytes), writes are low-frequency and
single-writer per user, and JSON files make export/import and backups trivial
(`cp -r ./data`). This directly serves principles 1 and 4.

### 3.1 Repository layout

```
/opengym
  /web                    — React 19 + Vite SPA
    /src
      /app                — routing, providers, PWA registration
      /features
        /auth             — passkey register/login, session
        /routine          — weekly plan builder
        /session          — guided workout runner (timers, logging)
        /exercises        — catalogue browse/filter, custom exercises
        /progress         — weight chart, heatmap, muscle map, 1RM
        /data             — export / import / share / print
        /admin            — optional instance dashboard
      /lib
        /progression      — Greyskull LP, double progression, 5/3/1
        /1rm              — Epley/Brzycki estimators
        /store            — Zustand stores + offline queue
        /api              — typed client for the backend
      /ui                 — tokens, primitives, theme (8 accents), i18n
  /api                    — Node.js backend (no framework)
    /src
      /http               — router, request parsing, static-safe helpers
      /auth               — WebAuthn ceremonies, sessions
      /store              — JSON file repositories (per-user, atomic writes)
      /routes             — /api/* handlers
    /data-schema          — versioned JSON shapes + migrations
  /data                   — runtime volume (gitignored): users, keys, catalogue
  /exercises              — source exercise catalogue + media references
  /nginx                  — nginx.conf (SPA + /api proxy, single origin)
  /android                — Capacitor/TWA wrapper for the standalone APK
  docker-compose.yml
  .env.example
```

Shared *types* live in a small package (or a shared `/types` folder) imported by
both `web` and `api` so the client and server never drift on the data model.

---

## 4. Tech stack (and why)

| Layer         | Choice                                   | Why |
|---------------|------------------------------------------|-----|
| UI framework  | React 19 + Vite                          | Fast dev server, small static build, matches reference. |
| Routing       | React Router                             | Standard SPA routing; nested routes map to features. |
| State         | Zustand                                  | Minimal boilerplate; easy to persist + wrap with an offline queue. |
| Backend       | Node.js, no framework                    | Legibility (principle 4); the surface is small enough. |
| Auth          | `@simplewebauthn/server` + browser API   | Passkeys done right; single dependency. |
| Web server    | nginx                                    | Static serving + single-origin proxy. |
| Storage       | JSON files on disk                       | Ownership, trivial backup/export (principle 1). |
| Container     | Docker Compose                           | One-command self-host. |
| Charts        | Lightweight SVG charting (e.g. custom or a small lib) | Offline, no heavy deps, themeable. |
| Testing       | Vitest (unit) + Playwright (e2e, later)  | Fast unit loop; e2e for the auth + session flows. |
| Mobile        | PWA (primary) + Capacitor/TWA APK        | Install from browser; sideloadable Android build. |

---

## 5. Feature breakdown

Each subsection is a buildable unit with its own acceptance criteria.

### 5.1 Passkey authentication (auth)

- Register a passkey (WebAuthn) — Face ID / Touch ID / fingerprint / platform
  authenticator. Store the credential public key per user in `./data`.
- Login with the passkey. Issue a signed session (HTTP-only cookie, key from
  `./data`).
- Optional **invite-only** mode: signup requires a valid invitation code.
- Config via `RP_ID`, `ORIGIN`, `RP_NAME` (see §9).
- **Acceptance:** register + login works on iOS Safari, Android Chrome, and a
  desktop browser against the same origin; sessions survive a page reload and
  expire cleanly.

### 5.2 Exercise catalogue (exercises)

- Ship a catalogue of **1,300+ exercises** with animated demonstrations and
  metadata: primary/secondary muscle groups, equipment, movement pattern,
  per-side flag, timed flag, cardio flag.
- Filter by **available equipment** and by muscle group / search.
- **Custom exercises** — user-created entries stored per user, merged into the
  browse view.
- Support for exercises logged **per side** (lunges, single-arm rows), **timed**
  exercises (planks, hangs, wall sits), and **cardio** (time + speed/distance).
- **Acceptance:** filtering by equipment narrows the list correctly; a custom
  exercise appears in the routine builder and logs like a built-in one.

### 5.3 Weekly routine builder (routine)

- Build a weekly plan: days → exercises → target sets/reps/weight (or
  time/reps for timed/bodyweight).
- **Supersets** — group exercises that run back to back.
- Assign a **progression model** per exercise (see §6): Greyskull LP, double
  progression, bodyweight rep progression, or none.
- Starter plans provided (full-body, upper/lower — see roadmap for more).
- **Print to PDF** and **share a plan** as a small file (plan only, no history).
- **Acceptance:** a plan built in the builder drives the guided session runner
  exactly; sharing a plan file and importing it on another instance reproduces
  the plan with no history leakage.

### 5.4 Guided workout session (session)

- Start a session from a routine day. Walk through each exercise and set.
- **Rest timers** between sets; **screen-wake** kept on during the session.
- **Pre-fill weight** from the previous session for the same exercise.
- Log each set: weight × reps (or time, or per-side, or cardio params).
- **Progress recognition** — when logged performance meets the progression
  rule, surface the next target (e.g. "add 2.5 kg next time").
- Superset handling and timed-exercise countdowns.
- Runs **fully offline**; writes queue and sync when back online.
- **Acceptance:** a full session can be completed with the network disabled;
  on reconnect it appears in history and updates 1RM/heatmap/muscle-map.

### 5.5 Progress & body tracking (progress)

- **Body-weight chart** — interactive, with a goal line.
- **Activity heatmap** — training frequency over the trailing year.
- **Muscle-group map** — weekly / monthly / all-time work distribution across
  muscle groups (from logged sets).
- **Estimated 1RM** per exercise, plotted over time.
- **Acceptance:** logging sessions and body-weight entries updates all four
  views; the 1RM estimate matches the chosen formula (§6.4) to within rounding.

### 5.6 Data ownership (data)

- **One-tap JSON export** of everything (workouts, body weight, custom
  exercises, plans, preferences).
- **JSON import** into a clean instance with schema-version migration.
- **Imports from** FitNotes, Strong, Hevy, and Apple Health (CSV/export
  formats), mapping their exercises onto the catalogue where possible and
  creating custom exercises where not.
- **Plan sharing** (small file, no history) and **PDF printing** of routines.
- **Acceptance:** export → wipe → import reproduces the account exactly; each
  third-party import maps a sample export without dropping sets.

### 5.7 Experience (ui)

- **Light/dark themes** with **8 accent colours**.
- **12 UI language translations** (i18n); exercise-instruction translation is a
  roadmap item.
- PWA install prompt; offline shell; screen-wake during workouts.
- **Acceptance:** theme + accent + language persist per user; the app installs
  and launches offline.

### 5.8 Admin (admin, optional)

- Instance dashboard for administrators (`ADMIN_UIDS`).
- User activity overview, account management, **invitation-code** system for
  invite-only instances.
- **Acceptance:** a non-admin user cannot reach admin routes (enforced server
  side); an admin can mint and revoke invite codes.

---

## 6. Progression & math (lib)

Pure, unit-tested modules with no I/O — the highest-leverage code to get right.

### 6.1 Greyskull LP
Linear progression with an AMRAP last set and a reset rule (deload by ~10% after
consecutive failures). Encodes the increment (upper vs lower body) per exercise.

### 6.2 Double progression
Work up the rep range at a fixed weight; when the top of the range is hit across
all sets, increase weight and drop back to the bottom of the range.

### 6.3 Bodyweight rep progression
For bodyweight movements, progress by reps (and later by tempo/added load).

### 6.4 Estimated 1RM
Provide Epley and Brzycki estimators; pick one as default and expose the choice.
`epley(w, r) = w * (1 + r/30)`. Unit tests pin known values.

### 6.5 5/3/1 (roadmap, §12)
Percentage-based programming built on a training max. Structured now so the
routine model already carries a `progression` descriptor that 5/3/1 slots into.

**Acceptance for §6:** each model is a pure function
`(history, target) -> nextTarget` with a table of test cases covering success,
failure, and reset paths.

---

## 7. Data model

All persisted as JSON under `./data`. Every top-level file carries a
`schemaVersion` for migrations (§7.4).

### 7.1 Per-user file (`./data/users/<uid>.json`)

```jsonc
{
  "schemaVersion": 1,
  "uid": "u_ab12",
  "profile": { "displayName": "…", "createdAt": "…", "unit": "kg" },
  "credentials": [ { "id": "…", "publicKey": "…", "counter": 0, "transports": [] } ],
  "preferences": { "theme": "dark", "accent": "teal", "lang": "en", "restDefault": 120 },
  "customExercises": [ /* Exercise shape, see 7.2 */ ],
  "routines": [ /* Routine shape, see 7.3 */ ],
  "sessions": [ /* completed workout sessions */ ],
  "bodyWeight": [ { "date": "2026-01-01", "value": 82.4 } ],
  "goals": { "bodyWeight": { "target": 78, "date": "2026-06-01" } }
}
```

### 7.2 Exercise (catalogue entry or custom)

```jsonc
{
  "id": "barbell-back-squat",
  "name": "Barbell Back Squat",
  "primaryMuscles": ["quads", "glutes"],
  "secondaryMuscles": ["hamstrings", "core"],
  "equipment": ["barbell", "rack"],
  "pattern": "squat",
  "perSide": false,
  "timed": false,
  "cardio": false,
  "media": "squat.webp",
  "instructions": { "en": "…" }
}
```

### 7.3 Routine → day → slot

```jsonc
{
  "id": "r_5x5",
  "name": "Full Body A/B",
  "days": [
    {
      "name": "Day A",
      "slots": [
        {
          "exerciseId": "barbell-back-squat",
          "supersetGroup": null,
          "target": { "sets": 5, "reps": 5, "weight": 60 },
          "progression": { "model": "greyskull-lp", "increment": 2.5 }
        }
      ]
    }
  ]
}
```

### 7.4 Migrations

A `data-schema` module maps `schemaVersion N → N+1`. On API start (and on
import), each user file is migrated forward before use. Migrations are pure and
tested; the catalogue is versioned separately.

### 7.5 Concurrency & durability

- **Single writer per user** — serialise writes per `uid` in the API.
- **Atomic writes** — write to a temp file then `rename()` so a crash never
  leaves a half-written user file.
- Optional periodic snapshot of `./data` for backups (documented, not enforced).

---

## 8. API surface (`/api/*`)

Small, REST-ish, session-cookie authenticated. All bodies JSON.

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/auth/register/options` | Begin WebAuthn registration |
| POST | `/api/auth/register/verify`  | Finish registration, create user |
| POST | `/api/auth/login/options`    | Begin WebAuthn assertion |
| POST | `/api/auth/login/verify`     | Finish login, set session cookie |
| POST | `/api/auth/logout`           | Clear session |
| GET  | `/api/me`                    | Current user profile + preferences |
| GET  | `/api/exercises`             | Catalogue (cacheable, static-ish) |
| GET/PUT | `/api/routines`           | Read / replace user routines |
| GET/POST | `/api/sessions`          | List / append completed sessions |
| GET/POST | `/api/bodyweight`        | Read / append body-weight entries |
| GET/PUT | `/api/preferences`        | Theme, accent, language, defaults |
| GET  | `/api/export`                | Full JSON export |
| POST | `/api/import`                | Full JSON import (migrated) |
| GET  | `/api/admin/users`           | Admin only |
| POST | `/api/admin/invites`         | Admin only: mint/revoke invite codes |

Offline writes are queued client-side (Zustand + persisted queue) and replayed
against the append endpoints; appends are idempotent by client-generated id.

---

## 9. Configuration (`.env`)

| Var | Default | Meaning |
|-----|---------|---------|
| `RP_ID` | `localhost` | Passkey hostname binding (the domain). |
| `ORIGIN` | `http://localhost:8080` | Full app URL used in WebAuthn ceremonies. |
| `WEB_PORT` | `8080` | Port nginx serves the UI on. |
| `RP_NAME` | `openGym` | Label shown in the passkey prompt. |
| `ADMIN_UIDS` | *(empty)* | Comma-separated admin user ids. |
| `INVITE_ONLY` | `false` | Require an invite code to sign up. |

`RP_ID` / `ORIGIN` **must** match the real domain in production or passkeys will
be rejected by the browser — the single most common self-host mistake, so the
README and `.env.example` call it out explicitly.

---

## 10. Security model

- **Passkeys only** — no passwords stored, so none to leak. Credential public
  keys and a signature counter are stored per user; counter regression is
  rejected (clone detection).
- **Sessions** — HTTP-only, `SameSite=Lax`, `Secure` in production; signed with
  a key generated on first run and stored under `./data`.
- **Single origin** — nginx serves UI and proxies API from one origin so cookie
  scope and WebAuthn `rpId`/`origin` line up.
- **Authorization** — every `/api` handler resolves the session to a `uid` and
  only ever touches that user's file; admin routes additionally check
  `ADMIN_UIDS`.
- **Input** — validate every request body against the schema before it touches
  disk; reject unknown fields on import except during migration.
- **No third-party calls** at runtime — the app makes no outbound requests, so
  body data never leaves the instance (principle 1).

---

## 11. Deployment

### 11.1 Quick start (self-host)

```bash
git clone <your-fork>/opengym
cd opengym
cp .env.example .env      # set RP_ID + ORIGIN to your domain
docker compose pull
docker compose up -d
# open http://localhost:8080  (or your ORIGIN)
```

`./data` is a bind-mounted volume; upgrades (`docker compose pull && up -d`)
never touch it. Back up by copying `./data`.

### 11.2 Mobile

- **iPhone** — install the PWA from Safari (Add to Home Screen). A native build
  is possible via Xcode for those who want it.
- **Android** — a standalone APK (Capacitor/TWA wrapper) for sideloading, with
  no server dependency for the offline-capable UI, pointing at the user's
  instance for sync.

---

## 12. Roadmap (post-v1)

- **Percentage-based programming** (5/3/1 style) — training max + week cycles.
- **More starter plans** — upper/lower, full-body splits, PPL.
- **Body measurements** — waist, arms, etc., alongside body weight.
- **Per-exercise notes** and a **plate calculator**.
- **Exercise-instruction translations** beyond the 12 UI languages.
- **Under evaluation** — optional nutrition/macro logging (kept out of v1 to
  stay focused).

---

## 13. Testing & quality gates

- **Unit (Vitest)** — progression models (§6), 1RM math, schema migrations,
  import mappers, contrast/validation helpers. These are pure and cheap; aim for
  full branch coverage on the progression and migration code.
- **Component** — routine builder and session runner interaction.
- **E2E (Playwright, from Phase 3)** — the two flows that must never break:
  passkey register→login, and build-routine→run-session→see-progress.
- **Checks** — `typecheck`, `lint`, `test` run in CI and locally before every
  push; `docker compose build` must succeed as a release gate.

---

## 14. Delivery plan (phased)

Each phase ends with something demonstrable and shippable.

### Phase 0 — Scaffold & first slice *(demonstrable build)*
- Monorepo layout (§3.1), Vite SPA shell, framework-less API skeleton, nginx
  single-origin config, Docker Compose, `.env.example`.
- **Auth end to end** (§5.1) — passkey register + login against a real origin.
- Ship the **exercise catalogue browse + filter** (§5.2, read-only) so the app
  is visibly useful on day one.
- Gate: `docker compose up` → register a passkey → browse exercises. CI green.

### Phase 1 — Plan & log
- Routine builder (§5.3) incl. supersets and progression assignment.
- Guided session runner (§5.4) with rest timers, per-set logging, weight
  pre-fill, screen-wake — **online only** at this phase.
- Progression models + 1RM math (§6) wired into the runner.
- Gate: build a routine, run a session, see it in raw history.

### Phase 2 — Progress & ownership
- Body-weight chart, activity heatmap, muscle-group map, 1RM trends (§5.5).
- Full JSON export/import with migrations (§5.6, §7.4).
- Custom exercises, per-side/timed/cardio logging (§5.2).
- Gate: export → wipe → import round-trips cleanly; all progress views populate.

### Phase 3 — Offline, PWA & polish
- Service worker, offline session runner, write queue + sync (§5.4).
- Themes + 8 accents, i18n (12 languages), PWA install (§5.7).
- Plan sharing + PDF print (§5.3/§5.6).
- Third-party imports: FitNotes, Strong, Hevy, Apple Health (§5.6).
- E2E tests for the two critical flows (§13).
- Gate: complete a full workout with the network disabled; installable PWA.

### Phase 4 — Admin & mobile
- Admin dashboard, invite-code system, invite-only mode (§5.8).
- Android APK wrapper (§11.2).
- Gate: invite-only signup works; APK installs and syncs to an instance.

### Recommended first commit
Following the reference project's own approach — ship a **demonstrable build**
first. The smallest slice that proves the architecture is **Phase 0**: passkey
auth working against a single origin under Docker, plus the read-only exercise
catalogue. It exercises the hardest integration risk (WebAuthn + single-origin +
container) before any feature depth is added.

---

## 15. Licensing

**GNU AGPL v3.0**, matching upstream. The AGPL keeps the app free and
open-source even for hosted forks — a downstream host must offer its users the
source. This encodes principle 5 in law, not just intent.

---

## Appendix A — Open questions to confirm before Phase 1

1. **Charting** — hand-rolled SVG vs a small dependency? (Leaning hand-rolled
   for offline + theming; revisit if the muscle map gets complex.)
2. **Shared types** — a workspace package vs a copied `/types` folder? (Prefer a
   workspace package to prevent client/server drift.)
3. **Catalogue source** — which open exercise dataset + media, and its license
   compatibility with AGPL redistribution.
4. **APK strategy** — Capacitor vs TWA. (TWA is lighter if the PWA is strong;
   Capacitor if native camera/health imports are wanted later.)
