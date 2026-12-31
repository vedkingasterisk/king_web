# Hostinger setup

Use the GitHub repository vedkingasterisk/king_web on main. Select Fastify, Node.js 22.x (22.12 or newer), npm, root ./ and entry file server.js. Set NODE_ENV=production in hPanel before installing packages. The production postinstall hook builds the Vite site, gallery images and Sora search index. If lifecycle scripts are disabled, set the build command to npm run build. Start the app with node server.js. No build, installation or startup command initializes or migrates a database.

## Optional public preview on a temporary Hostinger domain

For a staging preview before connecting MySQL, set just NODE_ENV=production, HOST=0.0.0.0, ORIGIN=https://your-subdomain.hostingersite.com and KING_PUBLIC_PREVIEW=1. Use your actual assigned HTTPS address. This serves the built public pages and Sora's public index with indexing disabled. Blog links may lead to the original site. Staff panels, database content, submissions, uploads and notifications are unavailable. The health response identifies this mode with database=false.

For the full backend, replace the preview settings with the completed private environment below and explicitly set KING_PUBLIC_PREVIEW=0. There is no automatic fallback on a database failure.

## Existing Hostinger staging database

For the managed staging site with an already provisioned MariaDB database, preserve its existing private hPanel settings across GitHub deployments. Use `KING_PUBLIC_PREVIEW=0`, `KING_HOSTINGER_DB=1`, the exact HTTPS staging `ORIGIN`, the existing `AUTH_SECRET` and the existing local staging `DATABASE_URL`. The staging guard accepts only a temporary Hostinger domain and the dedicated staging database and user. Do not supply the separate `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, socket or lab variables in this mode.

The staging server reads media from `site_objects` and starts its own worker. Avoid starting a second worker. Verify that `/api/v1/health` returns `ok: true`, `mode: staging` and `database: true`. This confirms database connectivity only. Check the blog and a public media response separately. Confirm scanner and mail availability in Admin Operations before relying on uploads or notifications. Video processing also requires FFmpeg. Configure secrets only in hPanel.

Use a protected backup and verify a restore separately before any schema changes. Switching to the main domain requires a separate reviewed cutover. Keep the domain and data integrity checks enabled.

## Private environment for external MySQL and S3

Use [.env.example](../.env.example) to identify the keys. Import a completed private file using hPanel's Environment variables section. Never commit that file. Delete stale PostgreSQL MIGRATION_URL and DATABASE_URL fields from the old setup when using MYSQL_HOST, MYSQL_PORT, MYSQL_DATABASE, MYSQL_USER and MYSQL_PASSWORD. Do not set the old local rehearsal settings. Leave PORT unset unless your provider assigns one explicitly.

- ORIGIN must be the exact HTTPS deployment address without a trailing slash. Start on an approved staging domain. Leave the production cutover guard in place.
- Use an accessible MySQL 8.4 endpoint with a trusted TLS certificate and a limited application user. The app rejects localhost and loopback destinations. Confirm backend compatibility separately if hPanel reports MariaDB. Do not run the MySQL restore against MariaDB without a verified conversion.
- Keep AUTH_SECRET stable across deployments. Use the established secret for a site with existing production sessions or encrypted factors. A fresh secret signs users out and cannot decrypt an existing second factor.
- Set S3_ENDPOINT, S3_ACCESS, S3_SECRET, PRIVATE_BUCKET and PUBLIC_BUCKET for S3-compatible storage. ASSET_URL must be the public HTTPS base URL without a trailing slash. Copy and verify the stored objects separately. Keep originals and résumés private.
- Set SMTP_URL with URL-encoded credentials, MAIL_FROM to an authorized sender and NOTIFY_TO to the approved recipient. Set SCANNER to an installed executable that scans a path and exits successfully for clean files. Confirm FFMPEG is available to the worker.
- Run npm run worker separately under a process supervisor with the same production environment after approval. The web process alone does not deliver notifications, process uploaded media or publish scheduled articles. If the current plan lacks a worker, scanner or FFmpeg, provision those capabilities before go-live.

## Checks before launch

A GitHub push supplies code. It does not copy MySQL data, object storage or secret values. Follow the [MySQL runbook](MYSQL.md) to verify a restore on empty staging, including database and media integrity. Resolve legacy URLs and saved local origins and verify owner access before attempting the live domain. Check /api/v1/health, /admin/, /seo/, /blog/, uploads and worker logs. Verify the deployed branch and commit in hPanel and enable automatic deployments for main if desired.
