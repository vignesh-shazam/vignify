# Vignify Repository Audit

**Reviewed:** 2026-12-08  
**Scope:** Existing Web, Admin, Android, shared-package, Supabase, test, deployment, and documentation implementation. This is a source/build audit; live Supabase and Android-device behavior could not be verified in the inspected environment.

## Executive summary

Vignify is an npm-workspace monorepo with separate Next.js Web and Admin applications, a Vite/React/Capacitor Android application, shared TypeScript/Supabase packages, and Supabase migrations. A public wallpaper submission and moderation path exists in source. The broader marketplace remains a mixture of implemented wallpaper workflows, UI prototypes, and mock content.

The project is **not end-to-end complete**. Only the wallpaper data model is represented in the migrations. Several marketplace categories, account features, analytics, notifications, earnings, and most admin operations have no live backend workflows. Mobile authentication is connected to Supabase client APIs, but mobile uploads and the home catalog are local/demo state. There is no configured local Supabase environment, no Android SDK configured, and no automated test suite or CI workflow available in the repository.

## Architecture observed

| Area | Existing implementation | Audit notes |
|---|---|---|
| Web | Next.js 16 App Router, React 19, Tailwind CSS v4 | Public landing, auth modals, profile, creator upload, explore/category pages, static item route, and wallpaper API routes. |
| Admin | Separate Next.js 16 application on port 3001 | Auth-protected wallpaper moderation is connected to Supabase; most other navigation modules render placeholders. |
| Android | Vite, React 19, Capacitor 8 | UI prototype includes onboarding, auth/recovery, themes, and upload flow. Native SDK/device workflows were not verified. |
| Shared | `packages/shared`, `packages/supabase`, `packages/ui` | Shared Supabase client factories and UI/types exist; shared database-generated types are not present. |
| Backend | Supabase Auth, Postgres, Storage, RLS, RPC | Web API routes handle login/register, wallpaper upload, and image delivery. Admin has logout and wallpaper review routes. |
| Database | Three migrations under `supabase/migrations/` | Wallpaper table, moderation fields, audit log, and policies exist. No product schema for purchases, subscriptions, favorites, notifications, categories, creator payouts, or analytics events was found. |
| Deployment | Build scripts and deployment guidance in docs | No `.github` workflow or `vercel.json` was found. Deployments are not verified/configured in this repository. |

## Feature implementation matrix

| Capability | Status | Evidence and gap |
|---|---|---|
| Public landing and guest access | IN_PROGRESS | Landing page is public and the wallpaper gallery queries published rows. Live data is not verified without Supabase configuration. |
| Auth modals and password recovery | UNDER_REVIEW | Web login, signup, forgot, and reset modals exist. Supabase-backed behavior has not been exercised in this environment. |
| Public wallpaper browsing | IN_PROGRESS | Landing gallery, public detail route, and image API exist. `/explore`, category pages, search, and legacy item details still use mock/static data or placeholder results. |
| Wallpaper creator upload | UNDER_REVIEW | Web upload API validates image MIME/signature, stores files, and creates pending rows. No live upload/review/publication run was possible. |
| Other content categories | NOT_STARTED | Themes, icon packs, ringtones, widgets, live wallpapers, and control-center customizations have UI/mock data only; no corresponding content schemas or end-to-end APIs were found. |
| Creator profile and insights | IN_PROGRESS | Profile lists wallpaper submissions. Creator analytics and some profile tabs are explicit placeholders. |
| Admin wallpaper moderation | UNDER_REVIEW | Admin list, status filters, and RPC actions exist. Live role/RLS/RPC behavior was not verified. |
| Other Admin modules | NOT_STARTED | Users, reports, analytics, revenue, subscriptions, categories, collections, featured content, notifications, SEO, and support are mostly `ModulePage` placeholders. |
| Favorites and download history | NOT_STARTED | Web profile labels these features as not connected. Mobile saved IDs are local state; no server persistence was found. |
| Earnings and payment processing | DEFERRED | Earnings UI explicitly says payout setup is not connected. No provider, payment APIs, financial ledger, or payout schema was found. Provider selection is intentionally deferred. |
| Android marketplace and native integrations | IN_PROGRESS | Capacitor app and Vite bundle build. Home content is hard-coded; no native wallpaper apply, download manager, push, or deep-link workflow was verified. |
| Notifications | NOT_STARTED | No event-driven email, in-app, or push notification system was found. |
| Analytics and exports | IN_PROGRESS | Admin dashboard has wallpaper counts, but user/creator/view/like metrics are marked unconnected. Export is disabled in the moderation UI. |
| Terms and privacy | NOT_STARTED | Web pages are placeholder copy and are not publishable legal documents. |
| Automated QA | NOT_STARTED | No unit, integration, or browser-test framework/configuration or app-level `test` scripts were found. |
| Production release | NOT_STARTED | No production deployment or signed Android release was verified. |

## Audit findings

| ID | Priority | Finding | Impact / recommended action |
|---|---|---|---|
| AUD-01 | P0 | `scripts/test-admin-login.js` and `scripts/setup-admin.js` contained hard-coded account fallbacks. | Remediated 2026-12-08. Both scripts require explicit arguments and exit when those arguments are missing. The credential value is not recorded here. Rotate that password if the account is real, because it may remain in git history. |
| AUD-02 | P1 | Admin authorization redirects to `/admin/login` and `/home`, but the Admin app exposes `/login` and has no `/home` route. | Anonymous/non-admin navigation can land on missing routes. Align redirects with actual Admin routes and an explicit forbidden page. |
| AUD-03 | P1 | The inspected root and app directories contain only `.env.example` files; the local landing page reports Supabase as unconfigured. | Live authentication, gallery, storage, and moderation behavior cannot be validated until environment values are configured locally. Do not put credentials in docs or chat. |
| AUD-04 | P1 | Admin moderation cards link to `/admin/wallpapers/[id]`, but no wallpaper detail route exists. | The Details action is a dead route and needs either a real detail page or a corrected destination. |
| AUD-05 | P1 | The Admin wallpaper screen exposes a Deleted tab/count, while its query/filter does not select or filter `deleted_at`; the count is hard-coded to zero. | Soft-delete and recovery cannot be accurately represented in this screen despite moderation RPC support. |
| AUD-06 | P1 | `supabase/migrations/202610270001_set_admin_role.sql` is an informational no-op; it does not set `app_metadata.role`. | Admin onboarding still requires a trusted manual operation. Review the `SECURITY DEFINER` function's execution grants and remove or safely constrain the placeholder. |
| AUD-07 | P1 | Mobile upload submission only updates local state/localStorage and displays a local-preview disclaimer. The mobile home catalog uses hard-coded sample wallpapers. | Mobile content does not participate in the backend creator-to-moderation-to-publication workflow. |
| AUD-08 | P1 | Public explore/search/category/detail paths still use mock data or placeholder content. | The live wallpaper landing gallery is not a complete live marketplace; connect discovery, search, details, creators, and permissions to real records. |
| AUD-09 | P1 | Most Admin navigation modules are explicit placeholders. Dashboard user/creator/engagement metrics are not connected. | Do not treat the Admin navigation or dashboard artwork as working operational features. |
| AUD-10 | P1 | The registered database model covers wallpapers only; no payment, subscription, favorites, download-history, notification, or category/content-type model was found. | Requirements depending on these models cannot be implemented end-to-end without approved schema and RLS design. |
| AUD-11 | P2 | Supabase config enables seed loading from `./seed.sql`, but no seed file exists. Storage bucket provisioning is not present in the inspected migrations/config. | Verify local reset behavior and provision the required private `wallpapers` bucket through a versioned, reproducible process. |
| AUD-12 | P2 | Admin registration diagnostics log the Supabase URL and publishable-key prefix. | The publishable key is intended for clients, but this diagnostic logging is unnecessary; remove it and keep logs free of credentials/config data. |
| AUD-13 | P2 | Documentation previously referenced `supabase/baseline-schema.sql`, `scripts/build/build.ps1`, and `scripts/build/build-all.sh`, which are absent, and used a machine-specific checkout path. | Remediated 2026-12-08 in `docs/WIKI.md` and `README.md`. Android automation is `scripts/android/sync-and-build.sh`. Releases use version control and the deployment rollback procedure; this repository has no separate original-app copy. |
| AUD-14 | P2 | Android Vite build emits CSS at-rule and large-chunk warnings; lint emits 13 warnings, including an unused prop and hook dependency warnings. | Track bundle splitting, CSS build pipeline, and lint cleanup before mobile release. |
| AUD-15 | P2 | Root `npm run lint` and `npm run typecheck` fail in this Windows environment with Turbo `spawn UNKNOWN`, while direct app commands run. | Keep direct app commands as a temporary validation path and investigate the root Turbo/Windows process issue. |
| AUD-16 | P2 | Terms and privacy routes are placeholders. Supabase redirect allow-list and actual local origins also need end-to-end verification. | Complete legal copy and verify email/reset redirect URLs before production. |

## Verification performed

| Command/check | Result |
|---|---|
| Web ESLint, TypeScript, and production build | Passed in the current work session. |
| Admin ESLint and TypeScript | Passed when run directly in the Admin workspace. |
| Admin production build | Passed; routes compiled. |
| Mobile ESLint | Exit code 0 with 13 warnings and a missing-pages-directory notice from the shared lint config. |
| Mobile TypeScript check | Passed. |
| Mobile Vite production build | Passed with CSS/config warnings and a 1.43 MB minified main chunk. |
| Root `npm run lint` / `npm run typecheck` | Both failed before running tasks with Turbo `spawn UNKNOWN` on Windows. |
| Environment inspection | No `.env.local` or process Supabase variables found in the inspected workspace; only example files exist. |
| Android SDK | `ANDROID_HOME`/`ANDROID_SDK_ROOT` and `android/local.properties` are absent; native APK/device build was not run. |
| Automated tests | No app test scripts or test framework/configuration found; no unit/e2e/integration suite was available to run. |

## Recommended next development phase

The P0 credential fallback is removed from the admin scripts. Configure Supabase through a local web environment file, then verify the wallpaper workflow as a guest, a creator, and through the existing review API. Complete the live public catalog before expanding to other content types, Android, or the admin panel. Payments stay deferred.

