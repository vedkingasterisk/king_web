# KingAsterisk implementation checkpoint · 24 December 2026

**Base** — main at `85d4478`. Started with a clean checkout and no applicable AGENTS.md. Baseline passed 76 tests and generated 102 index files. All new work remains local. No commit, push, deployment, DNS switch or production mutation is authorized by the implementation brief.

**Resume** — open [README](README.md), inspect `git status --short -uall`, then check [local health](http://127.0.0.1:4178/api/v1/health). If offline, use `npm run local` from king_web. Use `npm run setup` first on a fresh checkout. Preserve ignored `.local/`. No staff password is predefined. Use the one-time Owner flow in README.

## Completed in order

1. Phase 1 added Fastify, PostgreSQL, Drizzle, Better Auth, private object storage, captured SMTP, jobs, structured content and Tiptap Studio. The existing React/Vite site consumes published overrides and server-rendered article HTML. Verified the complete publishing path with `npm run verify -- --browser` before starting Admin.
2. Phase 2 added Admin using the same roles, records, uploads, jobs and editorial service. Added dashboard, analytics, typed page history, inboxes, staff controls, audit, settings, operations, backup and restore.
3. Reconciled 394 of 394 legacy bodies. Verified 342 for local HTML and retained 52 at the original site. Copied 1,666 owned source paths with 1,580 distinct checksums, 1,664 ready files, two preserved PDF paths and no failed imports. There are 84 source collections. Read the [review list](docs/legacy-review.json) before attempting any migration.

## Implementation map

- `server/` contains API, session and role checks, renderer, workflow, media, importer, analytics and worker. Better Auth manages identity tables. SQL migrations in order are 001_content, 002_operations, 003_publication, 004_asset_versions and 005_verified_legacy. Applied locally on fresh and preserved databases.
- `staff.html` and `staff/` provide lazy Studio and Admin modules. `src/App.tsx`, `src/snapshot.ts`, navigation, reading styles, public data, language settings, forms, galleries, footer, presentation and archive integrate the public site.
- `local/` contains isolated infrastructure and browser and recovery checks. `scripts/` contains verification, WordPress reads, thumbnails, import status and coverage. Build changes are in npm manifests, Vite, tsconfig files and .env.example. Added contract tests and disabled unused test WebSockets.
- [System and API](docs/SYSTEM.md) · [Operations and rollback](docs/OPERATIONS.md) · [Verification, timing data and screenshots](docs/VERIFICATION.md) · [Coverage matrix](docs/coverage.json).

## Verified locally

`npm run check`, `npm test` and `node --test` passed with 80 tests and 102 public index files. `npm run verify -- --browser --admin` passed with a fresh PostgreSQL database and repeated migrations and seed, worker restart, isolation, publishing, admin workflows, MFA and invitation replay checks. `npm run smoke`, `npm run lab`, final `npm run backup` and isolated restore passed. Raw logs stay in .local. Root and development dependency audits passed. The separate loopback emulator has five advisories.

## Next task

Review `/vicidial-agent-web-client-login/` against an approved source for a secure external link. The remaining holds are 44 external image cases, four HTTP link cases including this one, three repeated titles and one active script. Resolve the remaining held records and third-party image rights, then rerun the local verification and smoke commands. Never bypass the canonical-domain startup guard. Stage production-grade storage, scanner, email, HTTPS routing, consent and recovery separately. Long-form adaptive streaming, broader legacy editing and full external link verification remain open. No production readiness claim.

## Homepage demo follow-up
Reproduced the blocked embedded portal in Chrome. Updated server/security.ts to allow the exact HTTPS demo origin only on the homepage. LiveDemoBanner.tsx and index.css keep the focused player below the floating header. Added a repeatable mobile frame and permission regression to local/smoke.mjs. Type checks, production build, 80 tests and smoke passed. Verified the service deep link on phone and desktop, three public portal views, six language choices, fullscreen and a new tab using the live portal. No remote credentials or form submissions were used.
