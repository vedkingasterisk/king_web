# Local verification · 24 December 2026

Baseline revision `85d4478` had 76 passing tests and 102 generated index files. Node 26.13.1, Chrome, PostgreSQL 19 local development binaries, loopback S3-compatible storage and captured SMTP were used for this rehearsal. These are isolated lab results.

## Checks

| Command | Result |
|---|---|
| `npm run check` | Public and server/staff TypeScript checks passed |
| `npm test` and `node --test` | Production build passed, 102 public index files plus separate staff shell, 129 gallery previews, 80 tests passed |
| `npm run verify -- --browser` | Phase 1 publishing gate passed before Admin implementation |
| `npm run verify -- --browser --admin` | Fresh isolated database, migrations and seed twice, API and browser checks passed including 35 staff screen and viewport combinations |
| `npm run report` and `npm run legacy` | No failed media, 342 verified articles and 52 retained at their original destinations |
| `npm run smoke` | 102 raw page responses, 394 legacy destinations, sitemap, RSS, canonical tags, private boundaries and browser checks passed |
| `npm run backup` and `npm run restore -- BACKUP_ID` | Fresh database and separate object tree restored, all exported table counts and object manifest matched |
| `npm run lab` | 40 samples across 360, 390, 768, 1024 and 1440 px. No horizontal overflow or console/HTTP errors in this run |

An additional `npm run smoke -- --routes` Chrome sweep rendered all 102 generated paths, including all 66 archive pages. It checked headings, a single canonical, the footer, local resource errors and six posts per page with four on the final page. The subsequent legacy verification added 24 local snapshots. The raw HTML and phone smoke checks were repeated after that import. Timing and pixel measurements below refer to the build before those additional 24 snapshots.

The acceptance suite covers Editor formatting, marker and color, Case Study styling, private preview and revocation, a forbidden operation, autosave conflicts, scheduled publication around a worker restart, public HTML and metadata, editing without altering the live revision, one-hop renames, restoration and withdrawal. It checks archive growth to page 67 at 397 entries. Separate fixtures exercise image and MP4 processing, multipart pause/resume, ownership, invalid signatures, quarantine, retries, local mail, private attachments, submission deduplication, invitation replay rejection, authenticator and recovery code use. The deliberate invalid-file jobs log expected signature errors.

Admin checks cover permissions for both SEO roles and Admin, last-owner protection, assignment, attached files, page preview data, published address and rollback, social domain rejection, profile and language visibility, event deduplication, SPA history, protected source files, audit and access revocation. No actual customer submissions or external emails were sent.

Phone smoke checks include keyboard focus, Enter and Escape, tapping, language switching, Live Demo target, light footer presence, 2× page scaling, click-to-load YouTube URL preservation with the remote frame blocked, PDF byte ranges and a slow connection at 150 ms simulated latency and 200,000 download bytes per second with image sources unavailable. The presentation and inline video both served partial content. Real third-party video playback and service availability are outside this test.

## Public performance

| Route and width | Resource bytes before → after | Media entries | LCP in ms | CLS |
|---|---:|---:|---:|---:|
| Home 390 | 706,359 → 711,235 | 5 → 5 | 740 → 580 | 0.00034 → 0.00034 |
| Home 1440 | 709,597 → 714,773 | 5 → 5 | 608 → 528 | 0.00048 → 0.00048 |
| Blog 390 | 312,869 → 222,176 | 7 → 7 | 360 → 356 | 0 → 0.00034 |
| Blog 1440 | 359,339 → 396,228 | 8 → 8 | 380 → 340 | 0.00047 → 0 |

The desktop blog load transferred more resource bytes in this run. Recheck the image sizes selected on a real CDN. Warm home visits measured 6,000 bytes at both reference widths, up from 4,500. These figures sum browser resource timing transferSize, excluding the main HTML and any opaque cross-origin transfers. Local public object responses enable timing access. Media counts include cached entries. Reduced motion was enabled. Each route was sampled once per width with a return to Home. The largest observed LCP was 1,572 ms at 768 px. The largest CLS was 0.00204 rounded up. Filling search through two animation frames took 39–63 ms. There is no field INP or p75 dataset. See [Web Vitals](https://web.dev/articles/vitals), [baseline timing data](evidence/before.json) and [current timing data](evidence/after.json).

For seven matching page families at 390 and 1440 px, 0.17–0.72% of captured viewport pixels changed by more than 12 levels in any RGB channel. The homepage changed by 0.24% at 390 and 0.17% at 1440. This comparison covers the captured viewport with reduced motion. It does not establish parity for every animation or scroll state.

| Capture | Before | After |
|---|---|---|
| Home phone | [390](evidence/before390_.png) | [390](evidence/after390_.png) |
| Home desktop | [1440](evidence/before1440_.png) | [1440](evidence/after1440_.png) |
| Blog phone | [390](evidence/before390_blog_.png) | [390](evidence/after390_blog_.png) |
| Blog desktop | [1440](evidence/before1440_blog_.png) | [1440](evidence/after1440_blog_.png) |

[Studio](evidence/studio.png) · [Editor](evidence/writer.png) · [Phone editor](evidence/phone-seo-write-.png) · [Admin](evidence/admin.png) · [Phone Admin](evidence/phone-admin-.png) · [Published fixture](evidence/reader.png) · [Legacy article on phone](evidence/legacy-phone.png)

## Boundaries

The root and local development lockfiles returned zero advisories in the final npm audits. The isolated `local/store` lockfile returned five affected packages, three high, one moderate and one low, involving S3rver, busboy, dicer, fast-xml-parser and Koa. Keep this emulator on a trusted loopback machine only. Replace it before shared use. Never package it for deployment. Node 26 also reports a non-fatal module loader deprecation during tests.

Production credentials, cloud signing, custom domains, CDN cache behavior, live mail, a real malware scanner, field metrics, infrastructure failover and production recovery remain unverified. No production writes were attempted. See the [operations checklist](OPERATIONS.md).
