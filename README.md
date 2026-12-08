# Vignify Monorepo

Vignify is a premium digital customization marketplace for Android — wallpapers, themes, icon packs, ringtones, and more.

---

## Architecture

```
Vignify/
├── apps/
│   ├── admin/     — Platform administration (Next.js, port 3001)
│   ├── web/       — Public website & creator marketplace (Next.js, port 3000)
│   └── mobile/    — Android app (Vite + Capacitor)
├── packages/
│   ├── shared/    — Shared TypeScript types, constants, utilities
│   ├── supabase/  — Supabase client factories (client / server / mobile)
│   └── ui/        — Shared UI primitives (reserved for future use)
├── supabase/      — Database migrations and Supabase config
├── scripts/       — Build and Android automation scripts
└── docs/          — Architecture, setup, deployment, migration docs
```

Each application is independently deployable and buildable.

## Project roadmap

See the [project phase tracker](docs/PROJECT_PHASES.md) for phase status, acceptance criteria, and completion evidence.
The [repository audit](docs/VIGNIFY_PROJECT_AUDIT.md), [feature matrix](docs/VIGNIFY_FEATURE_MATRIX.md), [technical roadmap](docs/VIGNIFY_TECHNICAL_ROADMAP.md), [release checklist](docs/VIGNIFY_RELEASE_CHECKLIST.md), and [known issues](docs/VIGNIFY_KNOWN_ISSUES.md) provide supporting project documentation.

---

## Prerequisites

- Node.js >= 20
- npm >= 10
- Java JDK 17 (for Android builds)
- Android SDK (for APK generation)
- Supabase project

---

## Installation

```bash
# From the monorepo root (Vignify/)
npm install
```

This installs dependencies for all workspaces via a single root `node_modules`.

---

## Environment Setup

Each application has its own `.env.example`. Copy and fill in values:

```bash
cp apps/admin/.env.example apps/admin/.env.local
cp apps/web/.env.example apps/web/.env.local
cp apps/mobile/.env.example apps/mobile/.env.local
```

Required variables for all apps:

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable (anon) key |

Mobile additionally uses:

| Variable | Description |
|---|---|
| `VITE_SUPABASE_URL` | Same as above, for Vite build |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Same as above, for Vite build |

**Never commit `.env.local` or any real credentials.**

---

## Development

```bash
# Start individual apps
npm run dev:admin    # http://localhost:3001
npm run dev:web      # http://localhost:3000
npm run dev:mobile   # Vite dev server (open in browser or cap run android)
```

---

## Building

```bash
npm run build:admin
npm run build:web
npm run build:mobile
```

There is no combined all-apps build script. Run the three commands above. The Android debug pipeline is `bash scripts/android/sync-and-build.sh` from the monorepo root.

---

## Type Checking & Linting

```bash
npm run typecheck    # TypeScript check across all apps
npm run lint         # ESLint across all apps
```

If the root Turbo commands fail on Windows with `spawn UNKNOWN`, run `lint` and `typecheck` with `--workspace` for `@vignify/web`, `@vignify/admin`, and `@vignify/mobile`. Direct app checks are the current validation path. See [known issues](docs/VIGNIFY_KNOWN_ISSUES.md).

---

## Android APK Generation

Prerequisites: Android Studio, Java 17, Android SDK.

```bash
# Full pipeline: Vite build → Capacitor sync → Gradle APK
npm run android:sync    # Sync Capacitor assets to Android project
npm run android:build   # Build debug APK

# Or use the convenience script
bash scripts/android/sync-and-build.sh
```

APK output: `apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk`

Android app identity: `com.vignify.app` — **never change this without approval**.

---

## Deployment

| App | Deployment target |
|---|---|
| Admin | Independent Vercel / server deployment |
| Web | Independent Vercel / server deployment |
| Mobile | Android APK (Google Play Store or direct distribution) |

Each app is deployed independently. They share the same Supabase project.

---

## Supabase

Migrations are under `supabase/migrations/`. To apply:

```bash
supabase db push
```

Supabase Row Level Security policies are the primary authorization boundary.
The admin app uses `app_metadata.role === "admin"` for server-side authorization.

---

## Project documentation

The repository root is the Vignify monorepo. The phase tracker and supporting audit, feature, roadmap, release, and known-issues documents are under `docs/`. Use version control and the deployment-specific rollback procedure for releases; this repository does not contain a separate untouched copy of the original application.

---

## Troubleshooting

**`@vignify/shared` not found**
Run `npm install` from the monorepo root. Workspace symlinks are created automatically.

**Capacitor sync fails**
Run `npm run build:mobile` first to produce the `capacitor-web/` directory, then `npm run android:sync`.

**`next-env.d.ts` missing**
Run `next dev` or `next build` once in the relevant app — Next.js generates this file automatically.
