# Vignify Known Issues and Blockers

**Audit snapshot:** 2026-12-08  
This register is based on the [repository audit](VIGNIFY_PROJECT_AUDIT.md). Items are source/build findings unless explicitly noted; live production behavior has not been verified. No credential values are reproduced here.

| ID | Priority | Status | Issue and impact | Next action | Tracker |
|---|---|---|---|---|---|
| AUD-01 | P0 | `OPEN` | Admin login diagnostic contains a hard-coded credential-like fallback. | Remove fallback, use environment-only test credentials, and rotate if real/reused. Do not run with defaults. | P13-A01 |
| AUD-02 | P1 | `OPEN` | Admin guard redirects to paths not present in the Admin route inventory. | Align redirects with actual routes and add explicit unauthorized/forbidden handling. | P10-A01 |
| AUD-03 | P1 | `BLOCKED` | No local Supabase environment was found; live auth, storage, RLS, and moderation behavior could not be validated. | Configure ignored local environment files securely and run the anon/creator/admin integration matrix. | P02-B01 |
| AUD-04 | P1 | `OPEN` | Admin wallpaper Details links point to a missing detail route. | Add the route or change the action to an existing valid destination; test navigation. | P10-A01 |
| AUD-05 | P1 | `OPEN` | Deleted moderation tab/count does not query/filter soft-deleted records correctly. | Align query, counts, and UI with `deleted_at`; test delete/restore behavior. | P10-A01 |
| AUD-06 | P1 | `OPEN` | Admin-role migration is informational/no-op; trusted onboarding remains manual, and privileged function grants require review. | Implement a documented trusted role-bootstrap path and constrain/review privileged grants. | P03-B01, P10-A01 |
| AUD-07 | P1 | `OPEN` | Mobile upload is local-only and mobile catalog uses hard-coded samples. | Connect mobile upload/catalog to shared backend workflows and test on device. | P06-A01, P09-A01 |
| AUD-08 | P1 | `OPEN` | Explore, category, search, and legacy detail pages remain mock/static or placeholder-backed. | Connect public discovery and detail flows to published records. | P04-A01, P04-B01 |
| AUD-09 | P1 | `OPEN` | Most Admin modules and non-wallpaper dashboard metrics are placeholders. | Identify launch-critical modules, implement authorized backend flows, and label deferred modules clearly. | P10-B01, P12-A01 |
| AUD-10 | P1 | `OPEN` | Database model does not cover payments, subscriptions, favorites, download history, notifications, categories, or other content types. | Approve product/data requirements and add versioned schemas and RLS before dependent UI is treated as functional. | P02-B01 |
| AUD-11 | P2 | `OPEN` | Supabase config points at a missing `seed.sql`; storage bucket provisioning was not found in migrations/config. | Verify clean reset and create reproducible seed/bucket setup as required. | P02-B01 |
| AUD-12 | P2 | `OPEN` | Admin registration diagnostics log Supabase URL and publishable-key prefix unnecessarily. | Remove configuration logging and keep diagnostics free of credential/config data. | P13-A01 |
| AUD-13 | P2 | `OPEN` | Wiki references missing `baseline-schema.sql` and `scripts/build/build.ps1`; rollback description is stale. | Update setup/build/rollback docs to match the actual repository and supported scripts. | P00-A01 |
| AUD-14 | P2 | `OPEN` | Mobile lint has 13 warnings; Vite reports CSS/config warnings and a large main bundle. | Track warnings and establish bundle/performance budgets before release. | P13-B01, P14-A01 |
| AUD-15 | P2 | `OPEN` | Root Turbo lint/typecheck fail with Windows `spawn UNKNOWN`; direct app commands pass. | Investigate root runner compatibility; continue direct workspace checks until resolved. | P14-A01 |
| AUD-16 | P2 | `OPEN` | Terms/privacy routes are placeholder copy; auth redirect allow-list/origins are unverified. | Approve legal copy and verify all auth origins/redirects against deployed environments. | P00-B01, P03-A01 |

## External prerequisites

- **Supabase configuration:** required to verify live backend behavior; do not share credentials in chat or commit them.
- **Android SDK:** absent from the inspected environment, so no native APK/device build was run. Configure SDK and local build properties before Android release validation.
- **Payment provider:** intentionally undecided. Monetization implementation remains deferred until the provider and business rules are approved.
- **Automated test infrastructure:** no application test framework/configuration or app-level test scripts were found. Establish tests before claiming broad end-to-end completion.

Issue status here is an audit disposition, not a phase-completion status. Update the tracker only after implementation and the task's acceptance tests pass.

