# WordPress migration

Work in the isolated checkout. Keep the entire ignored `.local/wordpress/` directory private. WordPress responses and source image URLs can contain opaque parameters. The production API never serves these files.

## Read-only discovery and dry run

1. Install the project's normal dependencies and its separate local tools with `npm ci` and `npm ci --prefix local`. Build with `npm test`. The source reader uses curl 8.
2. Run `npm run wp:dry`. This reads the published REST collection in ID order, uses the page counts returned by WordPress, and compares two independent lists of IDs, modification times and URLs. It reads embedded terms and featured media and uses Yoast metadata. It checks internal destinations, validates downloaded media, and writes a private dry-run ledger. It opens no database.
3. Rerun the same command to resume. A page is reused only when the source index matches. Use `-- --refresh` for fresh embedded post metadata, `-- --cached-posts` to retry missing media and links against the last complete discovery, or `-- --offline` to check only the saved files. The optional `--archive=PATH` reads checksum-verified originals from an existing project recovery snapshot. Media are keyed by URL hash. Recheck changed bytes in a fresh isolated workspace before approving replacements.
4. Review `dry-run.json`, `media-checks.json` and `errors.ndjson`. Exit code 2 indicates outstanding review. The system recognizes the site's observed YouTube embeds and checks visible body text, document structure, alt text and links. It strips active markup. Other embed origins require review. External hyperlinks are retained without crawling the linked sites. An unavailable REST collection or inconsistent page set stops the run. This implementation uses the available REST endpoint.

## In-memory verification

Run `npm run wp:rehearse -- --browser` with Chrome, or omit the flag for the database and renderer checks only. The rehearsal creates an in-memory PGlite instance, uses a minimal auth foreign-key table and applies the project schema. It never reads a database connection string. No PostgreSQL files survive. Originals and generated preview files stay inside the private cache. The browser test intercepts requests and uses the compiled UI with the actual in-memory queries and article snapshots. It checks that Sora indexes only the current catalog, confirms that held URLs are unavailable, and follows an article citation on mobile and desktop. It does not sign in to the admin panel.

Read `REPORT.md`, `rehearsal.json`, `link-review.json` and `missing-media.json` in the cache. Exit code 2 means the rehearsal succeeded with review items. Recover exact missing originals from the owner using the article ID, file key and alt text. After verifying an original, place its bytes in `.local/wordpress/files/KEY`, where KEY is its 64-character URL digest, then rerun the dry run. Never substitute guessed images. Review files before distribution.

## Local preview

After the build and dry run, run `npm run wp:preview` and open [the blog](http://127.0.0.1:4179/blog/). The preview loads the saved batch into memory, checks the rendered posts and Sora index, and listens on loopback only. Stop it with Ctrl+C. Run the rehearsal separately for the replay and report.

The preview serves published articles, related links, search, categories, redirects and Sora from the in-memory database. It disables remote model calls, discards analytics events and excludes staff and submission routes. Following external links or playing embedded videos can still contact other sites.

## Staging only, after separate authorization

The staging adapter is a separate explicit command. Never run it against the live service. Use a dedicated staging database with the normal project schema including migration 006, a verified backup, a private bucket, and a separate staging delivery bucket. The import does not run DDL. Confirm that media rights, scanner, storage, FFmpeg and the target domain are ready. The WordPress importer uses the existing processing and publication code. Its stage process needs the standard server authentication, scanner, SMTP and storage settings and dedicated staging credentials. Keep runtime and production variables out of the stage process.

Supply `WP_STAGING_DATABASE_URL`, `WP_STAGING_ORIGIN`, `WP_STAGING_ASSET_URL`, `WP_STAGING_PRIVATE_BUCKET`, and `WP_STAGING_PUBLIC_BUCKET` via the staging secret manager. Use `npm run wp:stage -- --staging-database=NAME --apply-staging` only after reviewing the dry-run report and approving staging writes. The adapter verifies the current database and holds a PostgreSQL advisory lock. It releases eligible media to the specified staging bucket. The command writes `staging-result.json`. Retry from the same approved batch. Each post commits independently, and WordPress IDs and source fingerprints prevent repeated inserts. Conflicting paths, changed posts and already verified legacy records require separate comparison. Existing live posts are never automatically replaced. Resolve object-store orphans separately after a failed transaction.

Open SEO Studio for the imported articles, review queue, revisions, publication, media and SEO. Imported bodies use a sanitized HTML editor. Use the existing image picker for additional story blocks. Withdraw a live article before moving it to the recoverable trash. The public API paginates published revisions and supplies search and category results. Once imports exist the dynamic catalog replaces the bundled archive. Production deployment remains a separate decision and is blocked for an incomplete catalog.
