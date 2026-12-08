# Vignify Feature Matrix

**Snapshot:** 2026-12-08  
This matrix describes the implementation state found during the [repository audit](VIGNIFY_PROJECT_AUDIT.md). A visible screen is not proof of a working end-to-end feature. Live Supabase behavior, Android-device behavior, and production deployment were not verified.

Tracker references use task IDs from [PROJECT_PHASES.md](PROJECT_PHASES.md).

| Area / capability | Platform | Status | What is present | Remaining work / evidence needed | Tracker |
|---|---|---|---|---|---|
| Public landing and guest access | Web | `IN_PROGRESS` | Public landing page and published-wallpaper query | Configure Supabase and verify anonymous live access, pagination, and errors | P04-A01 |
| Auth modal entry points | Web | `UNDER_REVIEW` | Sign-in, sign-up, forgot/reset modal UI | Exercise real Supabase auth, email links, session handling, and error states | P03-A01 |
| Password recovery | Web | `UNDER_REVIEW` | Recovery request and password update flows | Verify redirect allow-list and expired/invalid recovery links | P03-A01 |
| Public wallpaper catalog | Web | `IN_PROGRESS` | Landing gallery backed by published wallpaper query | Connect explore, categories, search, filters, and sorting to live records | P04-A01 |
| Wallpaper details and image download | Web | `IN_PROGRESS` | Public detail route and image-delivery API | Verify visibility, authorization, error paths, and detail metadata against live Supabase | P04-B01 |
| Creator wallpaper upload | Web, Backend | `UNDER_REVIEW` | Upload route validates image type/signature and creates pending submissions | Verify storage bucket, RLS, cleanup, and full creator-to-publication journey | P05-A01 |
| Other content types | Web, Android, Backend | `NOT_STARTED` | UI/mock examples only | Approve schemas and implement workflows for themes, icon packs, ringtones, widgets, and other agreed types | P05-A01 |
| Creator profile and studio | Web | `IN_PROGRESS` | Profile and wallpaper submission UI | Complete onboarding, persistent profile, content management, and verified metrics | P06-A01 |
| Mobile sign-in and recovery | Android | `UNDER_REVIEW` | Supabase client integration and auth UI | Exercise against configured project on emulator/device and test session/deep-link behavior | P09-A01 |
| Mobile catalog and upload | Android | `IN_PROGRESS` | UI prototype and local upload/demo catalog | Replace sample/local state with shared live catalog, storage, and moderation APIs | P09-A01, P06-A01 |
| Admin wallpaper moderation | Admin, Backend | `UNDER_REVIEW` | Protected UI, list/status filters, review RPC calls | Verify trusted admin role, RPC grants, RLS, redirects, details route, and deleted filtering | P10-A01 |
| Admin operations | Admin, Backend | `NOT_STARTED` | Navigation placeholders for most modules | Implement launch-critical users, reports, categories, collections, content, and settings workflows | P10-B01 |
| User profile and preferences | Web, Android, Backend | `IN_PROGRESS` | Profile/settings presentation | Persist edits, avatar, security, and preferences across devices | P08-A01 |
| Favorites and download history | Web, Android, Backend | `NOT_STARTED` | Some presentation/local IDs | Add durable, user-scoped data and authorized download history | P08-B01 |
| Earnings account and payout setup | Web, Admin, Backend | `DEFERRED` | Placeholder earnings UI | Decide provider and business/tax/refund rules before building ledger and payouts | P07-A01, P07-B01 |
| Notifications | Web, Android, Backend | `NOT_STARTED` | No verified delivery workflow | Define events, transactional email, in-app/push delivery, preferences, and retries | P11-A01, P11-B01 |
| Analytics and exports | Admin, Backend | `IN_PROGRESS` | Wallpaper counts; other metrics marked unconnected | Define event/metric semantics, reconcile aggregates, and implement authorized reports/exports | P12-A01, P12-B01 |
| Terms and privacy | Web | `NOT_STARTED` | Placeholder pages | Obtain approved legal copy and verify publication before launch | P00-B01, P15-A01 |
| Automated QA | Shared | `NOT_STARTED` | Direct app lint/typecheck/build commands | Add automated test framework and critical-flow integration/browser/device tests | P14-B01 |
| Production deployment | Web, Admin, Backend | `NOT_STARTED` | Deployment notes only | Provision environments, CI/CD, secrets, monitoring, backups, rollback, and smoke tests | P15-A01 |
| Signed Android release | Android | `BLOCKED` | Capacitor project and web build | Configure Android SDK/keystore and verify signed APK/AAB on target devices | P09-B01, P15-B01 |

## Status interpretation

- `NOT_STARTED`, `IN_PROGRESS`, `BLOCKED`, `UNDER_REVIEW`, `TESTING`, `COMPLETED`, and `DEFERRED` use the tracker definitions.
- `UNDER_REVIEW` indicates that code/UI is present but end-to-end behavior is not yet demonstrated.
- `BLOCKED` is reserved for an identified prerequisite, not merely an unimplemented feature.
- Monetization is `DEFERRED` pending the product owner's provider and business-rule decision.

