# Historical PostgreSQL operations

This describes the source deployment. For the migrated copy, use the [MySQL runbook](MYSQL.md). Do not run the PostgreSQL commands below against MySQL.

The verifier matches the source URL, author ID, title, source day, UTC timestamp, sanitized body and normalized text excluding CSS. It compares links, images, alt attributes, headings, embed targets, captions and tables. It checks processed media before copying variants. The author mapping for WordPress ID 1 uses the [public article's](https://kingasterisk.com/vicidial-webrtc-browser-based-calling/) author metadata, kingasterisk. The local display day follows the approved listing. Machine checks do not confer ownership or constitute final editorial review.

## Previous rehearsal procedure (disabled)

These commands document the earlier isolated run only. Do not use them on production. Follow the read-only inspection and deployment sections below.

```sh
node scripts/wordpress.mjs
npm run seed -- --dry-run
npm run seed
npm run media
npm run media -- --apply
npm run media -- --remote
npm run media -- --remote --apply
npm run report
```

Check the report again until processing completes. `--limit=50` restricts a batch and `--videos` selects MP4 sources. A failed or interrupted run can be resumed by running the same importer with the worker available. Failed background jobs can be retried in Operations. Don't start simultaneous imports against the same inventory. Run these steps after the worker drains.

```sh
npm run covers
npm run legacy
npm run legacy -- --apply
npm run legacy
npm run report
npm run coverage
npm run smoke
```

The first legacy run is a dry run. The final one checks drift against source hashes. The command skips existing snapshots. `.local/reconciliation.json` describes source candidates. `.local/legacy-review.json` and `.local/import-status.json` describe verification and processing separately. The seed is insert-only for staff collections, preserves source order, checks duplicate archive URLs, and fills missing legacy bodies without overwriting verified data. The database uses source paths, media UUIDs and collection/version keys. Originals are identified by checksum. New source changes to an existing item require an explicit reviewed migration.

### Content ownership

Version 1 uses the matching bundled data. For subsequent versions, the published section pointer selects a validated override included in the HTML response. Each request reads current published data. No rebuild or full client fetch waterfall is required. Admin preview resolves only the requested saved draft for authorized staff. Revisions can be restored as a new draft. Test the destination selected in the preview field, particularly for shared navigation or galleries.

- The 84 seeded collections include per-page SEO, company data, homepage and translations, portfolio, service and solution content, menus, contact channels, legal links, social profiles, language visibility and settings. Only approved social profile domains are accepted. Profiles are blank until supplied by an authorized administrator.
- The template code owns visual composition, anchors, required blocks, logo, source files, fixed IDs, route slugs, calculator rules, animation, gallery logic and embedded demo behavior. Data-backed labels and video start values can be edited where supported. Four original-file collections are read-only. Only the compatible hero, testimonial, technology, industry and update lists provide ordering and hiding. Some labels and navigation copy remain in components.
- The archive uses separate, read-only verified imports. Studio revisions apply to newly authored posts. Preset settings are copied into the article revision. Rich story modules appear after the editor prose with configurable CTA placement. Inline images and tables can be inserted in the editor.

## Delivery and isolation

The local MySQL rehearsal uses a loopback-only Fastify fixture in `local/store`. Give it a dedicated private object directory and a fresh local gate secret. It supports the rehearsal's signed staging uploads and public variants. Never expose it on a network or use it for production storage.

The downloader accepts only HTTPS KingAsterisk upload paths. It pins public IPv4 lookups, checks redirects, bounds elapsed time and size, and processes two sources at a time. Private staging uses short-lived signed PUTs. Staff files are limited to 256 MiB, with 8 MiB upload parts. Browser URLs must target the reachable object endpoint. The local emulator uses a separate signed gate and local part assembly. Production uses S3 multipart APIs. The local store cannot verify cloud IAM or multipart interoperability.

The worker validates signatures and actual image/video decoding, limits pixels, uses Sharp and FFmpeg, keeps originals private and produces versioned WebP and fast-start MP4 variants with posters. Unusable uploads remain outside public delivery. Replacement creates a separate media record referencing the predecessor. Referenced files cannot be trashed. Released URLs are immutable and may remain in caches after withdrawal. Use a separate takedown procedure for sensitive files. Do not upload confidential material as editorial media. Public assets can always be copied.

Keep private originals, staging, draft variants and résumés in a private bucket. Use a distinct public bucket for approved derivatives with a [custom R2 domain](https://developers.cloudflare.com/r2/buckets/public-buckets/). Serve ordinary static files at their existing URLs, including fallback media. Versioned media should return correct MIME, immutable one-year caching and byte ranges. Ensure the browser can PUT to the [R2 signing endpoint](https://developers.cloudflare.com/r2/api/s3/presigned-urls/), and allow only the site origin, required methods and headers including ETag exposure. Validate production CORS, uploaded lengths, failed upload cleanup and cache invalidation. Long-form adaptive streaming and additional fallback encodings are outstanding. See the [OWASP upload guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).

## Backup and recovery

Use the host’s managed PostgreSQL backup and recovery tools and object versioning. Verify restores to a separate remote target. Local database commands are disabled.

The rehearsal omits active sessions, verification tokens and preview grants. Keep backups protected as sensitive data. Do not expose `.local`, including captured mail and test files. Production requires separate encrypted backups, independent object version protection, point-in-time database recovery, managed secret recovery and a tested restoration into a non-delivering environment. Disable outbound email and review pending jobs before starting any restored worker.

## Inspect an existing database

Run `npm run inventory` from the private operator workspace with the approved WordPress JSON export in `.local/wp/`. This command reads local files only. It checks source coverage, independently of article approval and storage delivery.

Use `npm run inventory -- --archive=PATH` to check every owned remote original against a trusted local recovery snapshot. The media importer also accepts `--remote --archive=PATH` to read those originals locally without fetching from the old site. Run from a private workstation. Keep the backup off the web server.

Use a remote PostgreSQL hostname, explicit username and database name, and a trusted TLS certificate. The API, worker and inspection tool reject loopback and socket connections. For inspection, supply a read-only `DATABASE_URL` through the process environment or a private `.local/hostinger.env`. Keep this file outside the release. Run `npm run db:inspect -- --database=NAME` with the expected database name. The command verifies the target, reads migration checksums and returns aggregate counts inside a read-only transaction. A nonzero exit requires review. Check backup availability, bucket contents, worker supervision and SMTP separately.

After explicit write authorization and backup verification, production seeding requires `npm run seed -- --database=NAME` with the production configuration supplied separately. It preserves existing sections and legacy rows. The seed only inventories media. Transfer and verify originals separately. Never point the local emulator, rehearsal, or restore commands at a live database.

## Deployment and rollback checklist

1. Verify the host supports long-running Node processes, TLS, FFmpeg, a scanner, temporary disk, database egress and worker supervision. The actual hosting account was unavailable. Static Apache alone cannot run this service.
2. Use a staging host and database. Follow [Neon pooling guidance](https://neon.com/docs/connect/connection-pooling) for runtime `DATABASE_URL` and a direct `MIGRATION_URL` for migrations. Use separate least-privilege runtime and migration credentials. Set server-only values from [the environment template](../.env.example) through a secret manager. Set `NODE_ENV=production`, exact HTTPS origin, unique auth secret, S3 credentials and bucket names, asset URL, SMTP settings, scanner executable and notification mailbox. Never supply these through Vite. The optional existing Career endpoint is a public build-time URL.
3. Build with `npm ci --include=dev`, `npm run check` and `npm test`. Package the application source including server, migrations, src/data, imported source helpers, public, dist, manifests and runtime dependencies. Keep `local/`, tests, mail, secrets and backups outside the release. Run `npm run migrate` once against staging after backup, inspect a seed dry run, then initialize approved data. Set up the owner through a restricted operator terminal. Use a controlled mail sink for rehearsal.
4. Supervise `npm start` and `npm run worker` independently. Use the API health URL, synthetic storage probes and job backlog monitoring. Bind to a private interface. Terminate HTTPS at the reverse proxy. Preserve Host, Origin, paths and query strings. Restrict forwarded headers and enforce client rate limits at the edge. Exclude credentials, signed URLs, preview paths and payloads from logs.
5. Route the whole origin to Fastify with no SPA fallback. An nginx server block can use the location below. A static-only host requires an upstream edge proxy routing all HTML and API traffic to a separate Node host. Only static files may remain on the old host. Keep the underlying WordPress origin accessible separately during reconciliation.

```nginx
location / {
    client_max_body_size 6m;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_pass http://127.0.0.1:4178;
}
```

6. Route `/api/`, `/preview/`, `/seo/`, `/admin/`, custom article paths, current pages, archive pagination, `/robots.txt`, `/feed.xml`, `/rss.xml` and `/sitemap.xml` to the application. Bypass caching for staff, private traffic, previews, section previews and API responses. Revalidate public HTML. Only fingerprinted assets and released variants warrant immutable caching. The worker emits a PostgreSQL invalidation notification. External cache purges require a separate integration.
7. Before domain migration, resolve all held articles, regenerate snapshots using the target domain and verified cloud assets, confirm old legal links and review alias, verify custom redirects, and test real storage, scanner, mail, cookies, MFA, consent and recovery. Run signed-out checks for both new and withdrawn paths. Confirm the previous site and media remain available. No cutover is authorized by this handoff.
8. To roll back, stop new writes and scheduling, preserve current records, switch the proxy to the previously verified release and compatible database, and revalidate caches. Do not reset the schema. Restore to a separate database and object namespace if compatibility requires it. Reconcile newer leads, revisions, delivery status and pending jobs before reopening writes. Verify feeds, redirects and private access again.
