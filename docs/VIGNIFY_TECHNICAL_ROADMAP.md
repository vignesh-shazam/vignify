# Vignify Technical Roadmap

**Snapshot:** 2026-12-08  
This is the recommended implementation sequence derived from the [repository audit](VIGNIFY_PROJECT_AUDIT.md), not a claim that the listed work is already delivered. Track individual work and completion evidence in [PROJECT_PHASES.md](PROJECT_PHASES.md).

## Delivery principles

1. Make the existing wallpaper workflow reliable before expanding to additional content types.
2. Treat the database, RLS, storage policies, and server-side authorization as part of each feature—not follow-up hardening.
3. Keep guest browsing public while requiring authenticated, trusted roles for creator, account, and admin actions.
4. Do not select or implement a payment provider until product requirements are approved.
5. Promote a task to `COMPLETED` only after its stated acceptance and testing requirements pass.

## Recommended sequence

### 0. Remove critical hazards and approve scope

**Tracker:** P00-B01, P13-A01  
**Gate:** No known credential-like test fallback remains; the product owner approves roles, MVP content scope, privacy/security requirements, and acceptance criteria.

- Remove environment-credential defaults in the admin login diagnostic and keep test credentials environment-only.
- Review admin role bootstrap and privileged function grants.
- Approve role definitions, guest boundaries, data lifecycle, and legal requirements.
- Keep provider selection and provider-specific payment work deferred.

### 1. Make environments reproducible

**Tracker:** P02-B01  
**Gate:** A developer can configure local Supabase safely, apply migrations, provision storage, and run migrations/tests from a clean setup.

- Configure Web/Admin/Mobile locally via ignored environment files; never store real credentials in docs or source.
- Add and verify versioned schemas, storage bucket provisioning, policies, and seed behavior.
- Establish API contracts and generated/shared database types where appropriate.
- Resolve or document Windows root Turbo orchestration; preserve direct per-app validation meanwhile.

### 2. Verify the wallpaper vertical slice

**Tracker:** P03-A01, P03-B01, P04-A01, P04-B01, P05-A01, P10-A01  
**Gate:** Guest catalog viewing and creator upload → moderation → published public detail/download work against a real test project with anon, creator, and admin permission coverage.

- Exercise signup, email confirmation, sign-in, logout, reset, redirects, and session expiry.
- Verify public catalog reads, image delivery, pagination, and failure/empty states.
- Verify upload validation, storage ownership, review RPC permissions, audit trail, approval/rejection, and deleted state.
- Correct invalid Admin redirects and dead detail links as part of the verified moderation workflow.

### 3. Complete the marketplace and creator workflows

**Tracker:** P04, P05, P06, P08  
**Gate:** Product-approved discovery and creator flows use persisted data and are covered by integration tests.

- Replace mock/static explore, search, category, detail, and creator data with authorized APIs.
- Complete user profile/preferences, favorites, download history, creator onboarding, and content management.
- Add additional content types only after schema, upload, processing, permissions, and moderation requirements are approved.

### 4. Bring Android to feature parity

**Tracker:** P09  
**Gate:** Android uses live shared services, native flows pass on supported devices, and signed release builds are reproducible.

- Replace sample catalog and local-only submission state with backend integrations.
- Configure Android SDK and validate auth, downloads, offline/error flows, and supported device integrations.
- Add signing and store/release checks only after the debug/device workflow is stable.

### 5. Finish Admin operations and analytics

**Tracker:** P10, P12  
**Gate:** Admin operations are authorized, auditable, and backed by real records; reports reconcile with their sources.

- Implement only approved launch-critical modules; remove or clearly label placeholders.
- Define metric events and aggregation semantics before presenting dashboards or exports.
- Cover permissions, audit records, filtering, and export privacy.

### 6. Decide and implement monetization

**Tracker:** P07  
**Gate:** Product owner approves provider, regions, pricing, revenue share, fees, refunds, tax, and payout policies.

- Keep all provider-specific work deferred until the gate is satisfied.
- Then implement idempotent provider webhooks, ledger/reconciliation, creator balances, payout onboarding, and Admin operations.
- Never represent a payout UI as evidence of actual earnings/payment integration.

### 7. Release readiness and operations

**Tracker:** P11, P13, P14, P15  
**Gate:** Test suite, security review, legal content, deployment/rollback, monitoring, backup recovery, and user acceptance are approved.

- Add transactional and in-app/push notifications with privacy-aware preferences.
- Establish automated unit/API/database/browser/mobile tests and CI gates.
- Measure performance and resilience against explicit budgets and recovery targets.
- Run the [release checklist](VIGNIFY_RELEASE_CHECKLIST.md); record evidence and unresolved issues before launch.

## Critical path

```mermaid
flowchart TD
  Scope["Approve scope and security rules"] --> Env["Reproducible Supabase and environments"]
  Env --> Auth["Verified auth and role boundaries"]
  Auth --> Slice["Wallpaper upload, moderation, public delivery"]
  Slice --> Marketplace["Live marketplace and creator workflows"]
  Marketplace --> Mobile["Android feature parity"]
  Marketplace --> Admin["Admin operations and analytics"]
  Mobile --> QA["Automated QA and UAT"]
  Admin --> QA
  QA --> Release["Production release and operations"]
  Scope -. provider decision .-> Payments["Payments and earnings"]
  Env -. provider decision .-> Payments
```

Payments can be developed on a parallel track only after explicit provider/business-rule approval. It is not a prerequisite for guest browsing or a verified free-content workflow.

