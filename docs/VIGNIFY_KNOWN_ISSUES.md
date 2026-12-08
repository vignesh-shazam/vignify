# Vignify Known Issues and Blockers

**Audit snapshot:** 2026-12-08  
This register is based on the [repository audit](VIGNIFY_PROJECT_AUDIT.md). Items are source/build findings unless explicitly noted; live production behavior has not been verified. No credential values are reproduced here.

| ID | Priority | Status | Issue and impact | Next action | Tracker |
|---|---|---|---|---|---|
| AUD-01 | P0 | `RESOLVED` | Admin login and admin-setup scripts contained hard-coded account fallbacks. | Removed on 2026-12-08. Both scripts now require arguments and exit when they are missing. Rotate the previously embedded password in Supabase if that account is real; it may still exist in git history. | P13-A01 |
| AUD-02 | P1 | `RESOLVED` | Admin guard redirects to paths not present in the Admin route inventory. | Resolved on 2026-12-08. Stripped `/admin` prefix, aligned routes to `/`, and added `/unauthorized`. | P10-A01 |
| AUD-03 | P1 | `BLOCKED` | Local `.env.local` files are configured; 3 new SQL migrations in `supabase/migrations/` await execution in Supabase Cloud. | Apply `202612080001`–`202612080003` in Supabase SQL Editor and verify live RLS/storage matrix. | P02-B01 |
| AUD-04 | P1 | `RESOLVED` | Admin wallpaper Details links point to a missing detail route. | Resolved on 2026-12-08. Added `apps/admin/src/app/(panel)/wallpapers/[id]/page.tsx` and image proxy route. | P10-A01 |
| AUD-05 | P1 | `RESOLVED` | Deleted moderation tab/count does not query/filter soft-deleted records correctly. | Resolved on 2026-12-08. Aligned `deleted_at` filtering, counts, and pagination (`PAGE_SIZE = 24`). | P10-A01 |
| AUD-06 | P1 | `RESOLVED` | Admin-role migration is informational/no-op; trusted onboarding remains manual, and privileged function grants require review. | Resolved on 2026-12-08. `scripts/setup-admin.js` sets `app_metadata.role = 'admin'`; Phase 1 hardening migration tightens RPC grants. | P03-B01, P10-A01 |
| AUD-07 | P1 | `RESOLVED` | Mobile upload is local-only and mobile catalog uses hard-coded samples. | Resolved on 2026-12-08. Wired `apps/mobile` to live Supabase `wallpapers`, `favorites`, Storage uploads, and `VignifyWallpaperPlugin.java`. | P06-A01, P09-A01 |
| AUD-08 | P1 | `RESOLVED` | `/search` and `/explore/wallpapers` now query published wallpaper titles; remaining explore/detail pages used mock data. | Resolved on 2026-12-08. Unified `/explore`, `/explore/[category]`, `/categories`, `/wallpapers/[id]`, and `/profile` against Supabase on the `#030817` design system. | P04-A01, P04-B01 |
| AUD-09 | P1 | `OPEN` | Most Admin modules and non-wallpaper dashboard metrics are placeholders. | Identify launch-critical modules, implement authorized backend flows, and label deferred modules clearly. | P10-B01, P12-A01 |
| AUD-10 | P1 | `RESOLVED` | Database model does not cover payments, subscriptions, favorites, download history, notifications, categories, or other content types. | Resolved on 2026-12-08 (`202612080002_phase2_core_schema.sql` adds `favorites`, `collections`, `categories`, `tags`, `download_history`, `view_events`, `reports`, `notifications`; payments remain deferred). | P02-B01 |
| AUD-11 | P2 | `RESOLVED` | Supabase config points at a missing `seed.sql`; storage bucket provisioning was not found in migrations/config. | Resolved on 2026-12-08. Added `supabase/seed.sql` and storage bucket/RLS setup in migrations. | P02-B01 |
| AUD-12 | P2 | `RESOLVED` | Admin registration diagnostics log Supabase URL and publishable-key prefix unnecessarily. | Resolved on 2026-12-08. Removed credential/config logging from diagnostics. | P13-A01 |
| AUD-13 | P2 | `RESOLVED` | Wiki and README previously referenced missing `baseline-schema.sql`, `scripts/build/build.ps1`, and `scripts/build/build-all.sh`, plus a machine-specific checkout path. | Corrected on 2026-12-08. Setup and Android commands now use the monorepo root and `scripts/android/sync-and-build.sh`. Rollback remains a deployment procedure, not a nested copy of the app. | P00-A01 |
| AUD-14 | P2 | `RESOLVED` | Mobile lint has 13 warnings; Vite reports CSS/config warnings and a large main bundle. | Resolved on 2026-12-08. `apps/mobile` ESLint passes with 0 errors/0 warnings; lazy `ThreeDPhoneHero` + `manualChunks` reduced main JS chunk to `292.57 kB`. | P13-B01, P14-A01 |
| AUD-15 | P2 | `OPEN` | Root Turbo lint/typecheck fail with Windows `spawn UNKNOWN`; direct app commands pass. | Investigate root runner compatibility; continue direct workspace checks until resolved. | P14-A01 |
| AUD-16 | P2 | `OPEN` | Terms/privacy routes are placeholder copy; auth redirect allow-list/origins are unverified. | Approve legal copy and verify all auth origins/redirects against deployed environments. | P00-B01, P03-A01 |

## External prerequisites

- **Supabase configuration:** required to verify live backend behavior; do not share credentials in chat or commit them.
- **Android SDK:** absent from the inspected environment, so no native APK/device build was run. Configure SDK and local build properties before Android release validation.
- **Payment provider:** intentionally undecided. Monetization implementation remains deferred until the provider and business rules are approved.
- **Automated test infrastructure:** no application test framework/configuration or app-level test scripts were found. Establish tests before claiming broad end-to-end completion.

Issue status here is an audit disposition, not a phase-completion status. Update the tracker only after implementation and the task's acceptance tests pass.

