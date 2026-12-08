# Vignify Technical Roadmap

**Snapshot:** 2026-12-08  
This is the recommended implementation sequence derived from the [repository audit](VIGNIFY_PROJECT_AUDIT.md), not a claim that the listed work is already delivered. Track individual work and completion evidence in [PROJECT_PHASES.md](PROJECT_PHASES.md).

## Delivery principles

1. Make the existing wallpaper workflow reliable before expanding to additional content types.
2. Treat the database, RLS, storage policies, and server-side authorization as part of each feature—not follow-up hardening.
3. Keep guest browsing public while requiring authenticated, trusted roles for creator, account, and admin actions.
4. Do not select or implement a payment provider until product requirements are approved.
5. Promote a task to `COMPLETED` only after its stated acceptance and testing requirements pass.
6. Ship in the approved order from [PROJECT_PHASES.md](PROJECT_PHASES.md): web application production-ready, then the Android APK end to end, then the admin panel. Do not start the next surface until the previous gate is logged.

## Recommended sequence

### 0. Remove critical hazards and approve scope

**Tracker:** P00-B01, P13-A01  
**Gate:** No known credential-like test fallback remains; the product owner approves roles, MVP content scope, privacy/security requirements, and acceptance criteria.

- Script credential defaults were removed on 2026-12-08. `scripts/test-admin-login.js` and `scripts/setup-admin.js` now require explicit arguments. Rotate the previously embedded password if that account is real.
- Review admin role bootstrap and privileged function grants.
- Approve role definitions, guest boundaries, data lifecycle, and legal requirements.
- Keep provider selection and provider-specific payment work deferred.

### 1. Make environments reproducible

**Tracker:** P02-B01  
**Gate:** A developer can configure local Supabase safely, apply migrations, provision storage, and run migrations/tests from a clean setup.

- Configure the web app locally via an ignored environment file; never store real credentials in docs or source. Add admin and mobile environment files when those waves start.
- Add and verify versioned schemas, storage bucket provisioning, policies, and seed behavior.
- Establish API contracts and generated/shared database types where appropriate.
- Resolve or document Windows root Turbo orchestration; preserve direct per-app validation meanwhile.

### 2. Finish the web application and launch it

**Tracker:** P03, P04, P05, P06, P08, web portions of P11, P13, P14, and P15  
**Gate:** The public site is production-ready: guest browsing, auth, catalog, creator upload, downloads, profile, web security, web tests, and web deployment pass. Log that gate before any Android implementation.

- Exercise web signup, email confirmation, sign-in, logout, reset, redirects, and session expiry.
- Replace mock explore, search, category, and detail data with the live catalog.
- Verify web upload, storage, image delivery, and download history. Call the existing wallpaper review API only when a row must be approved or rejected so the public site can be tested.
- Complete web profile, preferences, favorites, and creator studio. Leave payouts deferred.
- Deploy the web app. Leave admin screens and admin hosting for wave 3.

### 3. Finish the Android APK

**Tracker:** P09, mobile portions of P03, P05, P06, P08, P11, P13, P14, and P15  
**Gate:** Starts only after the web production gate. Auth, live catalog, creator flows, native downloads, and a signed install pass on target devices.

- Replace the sample catalog and local-only submission state with the web app's shared services.
- Configure the Android SDK and validate auth, downloads, offline/error flows, and supported device integrations.
- Sign and verify the release build. Do not expand the admin panel in this wave.

### 4. Finish the admin panel

**Tracker:** P10, P12, admin portions of P11, P13, P14, and P15  
**Gate:** Starts only after the Android end-to-end gate. Admin access, moderation, operations, analytics, and admin hosting are authorized and deployed.

- Expand beyond the existing wallpaper review API. Correct invalid admin redirects, the dead detail link, and deleted-state filtering as part of this wave.
- Implement approved admin modules. Remove or clearly label placeholders.
- Define metric events and aggregation semantics before presenting dashboards or exports.
- Deploy the admin app after its own QA gate.

### 5. Decide and implement monetization

**Tracker:** P07  
**Gate:** Product owner approves provider, regions, pricing, revenue share, fees, refunds, tax, and payout policies.

- Keep all provider-specific work deferred until the gate is satisfied.
- Then implement idempotent provider webhooks, ledger/reconciliation, creator balances, payout onboarding, and Admin operations.
- Never represent a payout UI as evidence of actual earnings/payment integration.

### 6. Close security, QA, and launch for the wave in progress

**Tracker:** P11, P13, P14, P15  
**Gate:** The surface currently being shipped has its tests, security review, legal content, deployment, monitoring, and user acceptance approved. Web closes first, Android second, admin third.

- Add the notifications that surface needs: web email in wave 1, Android push in wave 2, admin operations in wave 3.
- Add automated tests for that surface before declaring its gate complete.
- Measure performance against the budget for that release.
- Run the [release checklist](VIGNIFY_RELEASE_CHECKLIST.md) for that surface and record exceptions before starting the next wave.

## Critical path

```mermaid
flowchart TD
  Scope["Approve scope and security rules"] --> Env["Reproducible Supabase and web environment"]
  Env --> Web["Web application end to end"]
  Web --> WebLaunch["Web production launch"]
  WebLaunch --> Mobile["Android APK end to end"]
  Mobile --> Apk["Signed Android release"]
  Apk --> Admin["Admin panel end to end"]
  Admin --> AdminLaunch["Admin production launch"]
  Scope -. provider decision .-> Payments["Payments and earnings"]
  Env -. provider decision .-> Payments
```

Payments stay deferred until the provider and business rules are approved. They are not a prerequisite for the web launch, the Android release, or the admin panel.

