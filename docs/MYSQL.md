# KingAsterisk MySQL runbook

This isolated copy uses MySQL 8.4, mysql2, Drizzle and Better Auth through the Kysely MySQL dialect. Source code, server tests, staff UI and assets are held separately from the archived data. The previous PostgreSQL repositories are archival copies. Both local PostgreSQL databases have been retired. Use the tested private recovery archives for rollback. The old PostgreSQL-only scripts and SQL history are retained for reference. Run the commands here from king_web-mysql on the migration Mac. Do not copy the private directory to a web root or commit it.

## Local environment

The latest verified working database is ka_current. Its final 24,016 rows match retirement/backups/ka_v3_combined.sql. ka_v3_running and ka_v3_cleanup preserve each original independently. ka_v3proof_* are isolated restore checks. ka_preview holds the former WordPress rehearsal. Its content overlaps the legacy catalogue. Never import its SQL into the main database. ka_app, ka_test and the unversioned exports refer to the earlier snapshot.

The generated work/*.env files and mysql.cnf are private, outside the checkout. The socket-only MySQL service and copied storage use the private parent below. Use separate terminals and start only stopped services. No command below provisions, seeds or resets an existing database.

```sh
export M="$(cd ../king-migration-private && pwd)"
export MIGRATION_ROOT="$M/retirement"
# Only when the isolated server is down
"$M/tools/mysql/bin/mysqld" --no-defaults --basedir="$M/tools/mysql" \
  --datadir="$M/mysql-data" --socket="$M/work/mysql.sock" --skip-networking \
  --mysqlx=OFF --secure-file-priv=NULL --skip-log-bin --default-time-zone=+00:00 \
  --log-error="$M/work/mysql.log" --pid-file="$M/work/mysql.pid"
```

```sh
export M="$(cd ../king-migration-private && pwd)"
node --env-file="$M/work/current.env" --import tsx migration/storage.mjs
```

```sh
export M="$(cd ../king-migration-private && pwd)"
node --env-file="$M/work/current.env" --import tsx server/index.ts
```

Visit http://127.0.0.1:5194/ and the /admin/ and /seo/ paths. This is a persistent working copy with the original account credentials. Editing it creates local changes outside the frozen export. The test worker skips notifications and email. Leave the working copy worker stopped until local job processing is intended. The worker can run retention tasks. Never use a rehearsal environment on a public interface.

Use the separate test.env and its storage emulator for the API suite. It creates isolated test records. The panel verification command explicitly starts a fresh temporary MySQL instance with its own data and no publishing or outbound services. Normal shutdown discards that temporary demo. No production settings are needed.

```sh
export M="$(cd ../king-migration-private && pwd)"
export MIGRATION_ROOT="$M/retirement"
npm run check
npm run build
node --test --test-concurrency=1
npm run panels:verify
node --env-file="$M/work/current.env" --import tsx scripts/inspect-db.ts --database=ka_current
node --env-file="$M/work/current.env" --import tsx migration/pages.ts
# In separate terminals, test storage first
node --env-file="$M/work/test.env" --import tsx migration/storage.mjs
node --env-file="$M/work/test.env" --import tsx migration/verify.ts
# WordPress uses the private copy of the saved archive
node --env-file="$M/work/preview.env" --import tsx local/wp-rehearse.ts --index --browser
```

The launch inspection intentionally returns a nonzero status for held URLs, incorrect snapshot origins or a missing owner. WordPress returns 2 while review items remain. The build never starts a database. To reopen the separate blog preview, use the same preview command with --preview in place of --index --browser. It listens on 5193.

## Repeat a migration safely

1. Choose a fresh private directory outside the project with mode 0700. Set MIGRATION_ROOT to its absolute path. Create backups, work and reports within it. Supply the MySQL client tools under tools/mysql/bin and a private work/mysql.cnf with a client section containing user, password and socket for a separate socket-only MySQL instance. The engine has no remote destination mode. Never point it at an existing application schema.
2. Assign PG_BIN to a compatible PostgreSQL tools directory. Keep PGHOST, PGPORT, PGUSER, PGPASSWORD and PGDATABASE in separate private source and restore environment files. For a stopped cluster work only from a byte-verified copy on a private socket. Use read-only source access. Before a real cutover, pause writes and workers after authorization, or take a new snapshot and reconcile all intervening writes including changes on the new system. Never assume two databases were frozen at the same instant.
3. Capture each source and restore it to its own **new, empty** PostgreSQL 19 database on a separate server. Use the same database name on the restore server or supply the correct name in each private restore environment. Each dump is taken from the same exported snapshot as the row inventory. The example uses a separately provisioned empty restore database. Run once per label, running and cleanup.

```sh
src=running
dir="$MIGRATION_ROOT/backups/$src"
node --env-file="$SOURCE_ENV" migration/snapshot.mjs "$dir"
"$PG_BIN/pg_restore" --exit-on-error --single-transaction --dbname="$EMPTY_RESTORE_DB" "$dir/source.dump"
node --env-file="$RESTORE_ENV" migration/snapshot.mjs "$dir" verify
node --env-file="$SOURCE_ENV" migration/snapshot.mjs "$dir" recheck
```

The restore command must use the isolated restore host, port, user and password file. Check the connection before executing it. A failed comparison blocks migration. Back up both object stores, public assets, original migrations and the WordPress cache alongside the snapshots. Preserve exact object keys and validate SHA-256 manifests. The rehearsal-specific media-proof.mjs checks this workspace's private copies.

4. For a fresh run use a unique prefix and new targets. The dry run checks source checksums, schema support, keys and dependencies. It never connects to MySQL. Import checks the dry-run fingerprint, inserts up to 100 rows per transaction, commits the progress marker with the rows, and retries transient deadlocks and lock waits. Repeat the same command only for a matching private checkpoint and server identity. A missing or inconsistent journal blocks writes. DDL is not transactional. If a DDL boundary is ambiguous, inspect the schema and restart in another unused name. Never clear the old schema.

```sh
export EXPORT_PREFIX=ka_next_
for src in running cleanup combined
do
  db="${EXPORT_PREFIX}$src"
  node migration/transfer.mjs dry-run "$src" "$db" || exit 1
  node migration/transfer.mjs import "$src" "$db" || exit 1
  node migration/transfer.mjs verify "$src" "$db" || exit 1
done
node migration/export.mjs
```

5. Restore each new export into a different, freshly created MySQL 8.4 database with utf8mb4_0900_bin. Run the verifier with the matching label and new name. Verify the foreign keys even after a successful dump import. Run the source recheck again and stop on drift. The combined reconciliation is against an explicitly mapped dataset. Review each individual source report, the key maps and the six section histories before accepting consolidation. A source change may change remapped job IDs. Do not apply previously generated key maps to another snapshot.
6. The application schema is in migration/schema.sql. The full export already includes it. The immutable PostgreSQL ledger records 001 through 005. The two WordPress tables and post term index correspond to 006 and are provisioned by the MySQL converter. npm run migrate validates history and required objects without executing PostgreSQL DDL. Use reviewed MySQL migrations for future changes. Do not run the seed command during deployment.

## Hostinger staging and cutover

No Hostinger database, plan details or credentials were available for verification. Confirm the actual server version, InnoDB, utf8mb4_0900_bin, enforced checks, JSON_TABLE, lateral joins, expression indexes, SKIP LOCKED, trigger and view creation, server TLS identity, quotas, maximum packet sizes, import timeouts, backups, restore rights, connection limits and remote allow-list. This export targets MySQL 8.4. MariaDB or restricted shared hosting needs a separate conversion and full rehearsal. Confirm a supervised Node 26 API and long-running worker, FFmpeg, a scanner, private and public object storage, DNS, TLS and SMTP. Allow for the aggregate pool size across processes. A static frontend alone cannot run this backend.

After separate authorization, provision a new empty staging database. Use a temporary migration credential and a trusted client option file with verified TLS, never a password on the command line. Confirm the selected host and schema manually before importing. The private retirement/backups/ka_v3_combined.sql is the combined application export. Verify its SHA-256 sidecar first. Import through the host's supported MySQL client into that empty schema. Never import the other copies on top of it. Preserve the two exact source exports separately. Load the private/public objects into separate buckets by their logical keys using the S3 API. The emulator metadata files are not website assets. Verify every object and SHA-256, delivery status and access controls. Restore the preview archive separately only when needed.

Inject the server-only variables in .env.example using either the five MYSQL connection fields or one encoded mysql:// DATABASE_URL. Keep the original AUTH_SECRET for existing identities. Use new, limited runtime credentials with SELECT, INSERT, UPDATE and DELETE on the target only. Never expose these values through VITE variables. Verify the remote TLS chain, Node runtime and allowed remote host before connecting. Use the inspection command with the expected database name and read-only credentials first. For a complete remote comparison, restore a fresh export of the staging target into the private verification server and run the same row verifier. Rehearse restore, staff access, forms, publishing, previews, redirects and uploads before any cutover. Do not turn on delivery during tests.

Complete owner authorization, resolve held posts, verify rights and links, regenerate archived HTML for final canonical and media origins, and repeat the release checks. The local archive URL substitution is only for viewing on loopback. The production domain guard still blocks a premature switch. The old queue notification had no project subscriber. The new worker persists invalidation completion in jobs and Sora checks the live revision fingerprint on every request. Check for any external PostgreSQL listeners before adoption.

## Rollback and retirement

No production switch has been made. To leave the rehearsal, stop only the isolated local app, storage, worker if started and isolated MySQL service. The original local PostgreSQL data and application connections were removed. See ../king-migration-private/retirement/REPORT.md relative to the checkout for the recovery procedure. Preserve both sets of backups. If a future switch fails, freeze writes and scheduling first, capture new MySQL data and uploaded objects, reconcile any writes since cutover with the prior database and verify a restore. Only after approval switch traffic and secrets back to the known-good application and source database, with one worker active. Check article paths, authentication and queue delivery before resuming writes. A rollback after new writes requires a reviewed reverse migration. Never restore over a live database or remove PostgreSQL without a separately approved retirement plan.
