# Vignify Release Checklist

Use this checklist for each production release. Mark an item complete only after attaching or recording evidence in the release record. Items below are **not currently certified complete**; the repository audit found blockers described in [VIGNIFY_KNOWN_ISSUES.md](VIGNIFY_KNOWN_ISSUES.md).

Related tracker: [PROJECT_PHASES.md](PROJECT_PHASES.md), especially phases 13–15.

## Product and legal

- [ ] Release scope and supported platforms approved.
- [ ] Guest, user, creator, and admin permissions documented and approved.
- [ ] Terms, privacy, content moderation, retention, and deletion policies approved and published.
- [ ] Payment/payout features excluded unless provider and business rules are approved.
- [ ] Accessibility and supported-device requirements signed off.

## Configuration and infrastructure

- [ ] Production Web, Admin, Supabase, storage, and Android environments identified.
- [ ] Environment variables configured using the hosting secret manager; no secrets committed or exposed in client bundles.
- [ ] Supabase migrations apply cleanly to a production-like clean database.
- [ ] Storage buckets, size/type limits, and object policies are provisioned reproducibly.
- [ ] Authentication site URL, redirect allow-list, email templates, and recovery links are verified.
- [ ] Domains, TLS, DNS, CORS, and platform origins are verified.
- [ ] CI build, typecheck, lint, test, and secret-scanning gates pass.

## Security and data

- [ ] Anonymous, user, creator, and admin access matrix tested against live RLS and API routes.
- [ ] Admin role assignment and privileged functions reviewed; no user can self-promote.
- [ ] Upload file signature, size, MIME, ownership, path, and cleanup tests pass.
- [ ] Login, password reset, sessions, rate limits, and authorization negative tests pass.
- [ ] Logs and analytics exclude credentials and unnecessary personal data.
- [ ] Backups, retention, restore procedure, and recovery objectives are documented and tested.

## Functional acceptance

- [ ] Public catalog, search/filter, item details, and image delivery pass as guest and signed-in user.
- [ ] Creator upload → pending review → approve/reject → public visibility passes end-to-end.
- [ ] Admin routes, moderation actions, audit trail, and error/empty states pass.
- [ ] Profile, favorites, downloads, notifications, and account lifecycle pass where included in scope.
- [ ] Supported Android auth, marketplace, native integrations, and offline/error flows pass on target devices.
- [ ] Every release feature has acceptance-test evidence; placeholders are excluded or explicitly disclosed.

## Quality and performance

- [ ] Unit, integration, API, database/RLS, browser, and device tests pass for release scope.
- [ ] Accessibility checks pass for critical flows.
- [ ] Performance/load budgets and bundle-size thresholds pass.
- [ ] Dependency and application security checks pass; known high-priority findings are resolved or formally accepted.
- [ ] No unresolved release-blocking defects remain.

## Deployment and operations

- [ ] Staging smoke tests pass using production-like configuration.
- [ ] Migration/deployment plan and rollback procedure are reviewed and rehearsed.
- [ ] Production deployment approval and owners are recorded.
- [ ] Web/Admin production smoke tests pass after deployment.
- [ ] Android APK/AAB is signed, install-tested, and store metadata reviewed if applicable.
- [ ] Monitoring, alert routing, incident owner, support contacts, and runbooks are active.
- [ ] Post-release verification and rollback decision window are scheduled.

## Release record

| Field | Value |
|---|---|
| Release/version | |
| Date and environment | |
| Included tracker task IDs | |
| Test/build evidence | |
| Migration identifier | |
| Approved by | |
| Known exceptions and risk owner | |
| Rollback owner and decision window | |

