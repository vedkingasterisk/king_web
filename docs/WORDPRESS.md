# WordPress migration

Work in the isolated checkout. Keep the entire ignored `.local/wordpress/` directory private. WordPress responses and source image URLs can contain opaque parameters. The production API never serves these files.

## Read-only discovery and dry run

1. Install the project's normal dependencies and its separate local tools with `npm ci` and `npm ci --prefix local`. Build with `npm test`. The source reader uses curl 8.
2. Run `npm run wp:dry`. This reads the published REST collection in ID order, uses the page counts returned by WordPress, and compares two independent lists of IDs, modification times and URLs. It reads embedded terms and featured media and uses Yoast metadata. It checks internal destinations, validates downloaded media, and writes a private dry-run ledger. It opens no database.
3. Rerun the same command to resume. A page is reused only when the source index matches. Use `-- --refresh` for fresh embedded post metadata, `-- --cached-posts` to retry missing media and links against the last complete discovery, or `-- --offline` to check only the saved files. The optional `--archive=PATH` reads checksum-verified originals from an existing project recovery snapshot. Media are keyed by URL hash. Recheck changed bytes in a fresh isolated workspace before approving replacements.
4. Review `dry-run.json`, `media-checks.json` and `errors.ndjson`. Exit code 2 indicates outstanding review. The system recognizes the site's observed YouTube embeds and checks visible body text, document structure, alt text and links. It strips active markup. Other embed origins require review. External hyperlinks are retained without crawling the linked sites. An unavailable REST collection or inconsistent page set stops the run. This implementation uses the available REST endpoint.

## Local MySQL verification and preview

Follow the [MySQL runbook](MYSQL.md) for the separate preview schema and private archive. The rehearsal checks the source, rendered posts, links, media and replay. Exit code 2 indicates review items. Use the private rehearsal.json and link-review.json files for details. The preview is served on loopback port 5193 and never writes to the application database.

## Staging only, after separate authorization

The staging adapter is a separate explicit command. Never run it against the live service. Use a dedicated MySQL 8.4 staging database with the normal project schema including the MySQL equivalent of migration 006, a verified backup, a private bucket, and a separate staging delivery bucket. The import does not run DDL. Confirm that media rights, scanner, storage, FFmpeg and the target domain are ready. The WordPress importer uses the existing processing and publication code. Its stage process needs the standard server authentication, scanner, SMTP and storage settings and dedicated staging credentials. Keep runtime and production variables out of the stage process.

Supply `WP_STAGING_DATABASE_URL`, `WP_STAGING_ORIGIN`, `WP_STAGING_ASSET_URL`, `WP_STAGING_PRIVATE_BUCKET`, and `WP_STAGING_PUBLIC_BUCKET` via the staging secret manager. Use `npm run wp:stage -- --staging-database=NAME --apply-staging` only after reviewing the dry-run report and approving staging writes. The adapter verifies the current database and holds a PostgreSQL advisory lock. It releases eligible media to the specified staging bucket. The command writes `staging-result.json`. Retry from the same approved batch. Each post commits independently, and WordPress IDs and source fingerprints prevent repeated inserts. Conflicting paths, changed posts and already verified legacy records require separate comparison. Existing live posts are never automatically replaced. Resolve object-store orphans separately after a failed transaction.

Open SEO Studio for the imported articles, review queue, revisions, publication, media and SEO. Imported bodies use a sanitized HTML editor. Use the existing image picker for additional story blocks. Withdraw a live article before moving it to the recoverable trash. The public API paginates published revisions and supplies search and category results. Once imports exist the dynamic catalog replaces the bundled archive. Production deployment remains a separate decision and is blocked for an incomplete catalog.
