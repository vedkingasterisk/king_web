# System reference

## Persistent data

Better Auth manages identity, credential, verification, session and authenticator tables. The migration CLI takes an advisory lock, runs the library migrations and checks each numbered SQL file against its recorded checksum. Never edit an applied migration. Add a new numbered SQL file. Drizzle handles typed analytics reads and health checks. Parameterized PostgreSQL queries implement transactions, row locks, publication and jobs.

```mermaid
erDiagram
  USER ||--o| STAFF : authenticates
  USER ||--o{ SESSION : holds
  USER ||--o{ ACCOUNT : authenticates
  USER ||--o| TWO_FACTOR : secures
  STAFF ||--o{ INVITATIONS : receives
  STAFF ||--o{ AUDIT : acts
  STAFF ||--o{ POSTS : creates
  POSTS ||--|{ REVISIONS : versions
  POSTS o|--o{ PATHS : owns
  PATHS ||--o| REDIRECTS : forwards
  PATHS ||--o| LEGACY : reserves
  LEGACY ||--o| LEGACY_SNAPSHOTS : verifies
  REVISIONS ||--o| SNAPSHOTS : renders
  REVISIONS ||--o{ PREVIEWS : scopes
  REVISIONS ||--o{ COMMENTS : reviews
  REVISIONS ||--o{ POST_TERMS : classifies
  TERMS ||--o{ POST_TERMS : identifies
  REVISIONS ||--o{ MEDIA_REFS : uses
  MEDIA ||--o{ MEDIA_REFS : supplies
  MEDIA ||--o{ SOURCE_REFS : maps
  MEDIA ||--o{ VARIANTS : derives
  MEDIA ||--o{ DELIVERIES : releases
  SECTIONS ||--|{ SECTION_HISTORY : versions
  SUBMISSIONS ||--o| ATTACHMENTS : protects
  STAFF o|--o{ SUBMISSIONS : handles
  JOBS }o..o{ POSTS : schedules
  EVENTS }o..o{ DAILY : aggregates
```

Dashed relationships are logical. Jobs also deliver email, process files, erase private attachments and signal invalidation. UTC timestamps are displayed using the configured site zone, initially Asia/Kolkata. A worker claims one due job at a time with row locking and `SKIP LOCKED`. A lease can be reclaimed after ten minutes. Four attempts use exponential delay. The outbox uses unique keys and stable mail message IDs. SMTP acknowledgement failures can still cause duplicate delivery. Verify receiver-side handling before production.

A post's latest revision, scheduled revision and live revision are separate pointers. Edits append immutable revisions. Approval checks include route ownership, media readiness, text requirements and alternative text. Renaming retains old addresses against the same post ID so each resolves to the current published path. A withdrawal clears public visibility. Preview tokens are hashed, expire after 15 minutes, require staff authentication and can be revoked. The renderer produces a publication snapshot and escaped metadata. A failed subsequent save leaves the last published snapshot in place. Failure to verify live status during a database outage fails closed.

## Permissions

Each column inherits the one on its left. Staff share the editorial library. Authorization is checked again on the server. Public visitors may read live content, deliberately submit forms and send allowed anonymous events.

| Capability | Editor | Publisher | Admin | Owner |
|---|---|---|---|---|
| Draft, preview, submit, revoke previews, editorial terms | Yes | Yes | Yes | Yes |
| Upload and manage own eligible files | Yes | Yes | Yes | Yes |
| Approve, request changes, publish, schedule, withdraw, archive, restore | — | Yes | Yes | Yes |
| Publish blog renames with automatic redirects | — | Yes | Yes | Yes |
| Reserve custom root paths, site redirects, manage source metadata | — | — | Yes | Yes |
| Analytics, pages, settings, inboxes, private files, jobs, audit | — | — | Yes | Yes |
| Invite, change, disable or revoke non-owner accounts | — | — | Yes | Yes |
| Grant or manage Owner access and reset MFA | — | — | — | Yes |

The last active Owner cannot be demoted or disabled. MFA enrollment and recovery use [Better Auth two-factor authentication](https://better-auth.com/docs/plugins/2fa). Production requires MFA for privileged requests. Local enrollment is optional. Session cookies are HTTP-only and SameSite Lax with Secure in production. Password resets revoke existing sessions. See [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).

## API

Use same-origin cookies. All paths below have the prefix `/api/v1/`. Mutations require the expected browser Origin and `X-King: 1`. Send JSON except for applications and the direct signed object upload. Expect JSON errors with an `error` string. Common outcomes include 400 invalid input, 401 signed out, 403 denied, 404 missing, 409 conflicting version or path, 410 unavailable and 429 rate limited. API, staff and preview responses are private and excluded from indexing.

| Method and path | Inputs or result |
|---|---|
| GET health, me | DB health or signed-in staff details |
| POST auth/sign-in/email, auth/sign-out | Better Auth email and password flow, including the MFA challenge |
| POST auth/request-password-reset, auth/reset-password | One-time setup and recovery |
| POST auth/two-factor/enable, verify-totp, verify-backup-code | All three use the auth/two-factor/ prefix. Returns setup or verification state |
| GET posts | Latest staff revisions, links, terms and timezone |
| POST posts | Optional id, expected version and article data per [contract](../server/contract.ts). Use version 0 to create |
| GET posts/:id/history | Versions and review comments |
| POST posts/:id/preview | Returns a temporary URL for the saved revision |
| POST posts/:id/workflow | version, action, optional comment, when in UTC, or from revision. Actions include submit, request, approve, schedule, cancel, publish, withdraw, archive, restore and revoke |
| POST terms | kind, name and optional validated template theme |
| GET or POST media | Library and references or reserve an upload with name, bytes, alt, optional caption, focus and supersedes |
| POST media/:id | sign, complete, cancel, retry, metadata, trash or restore. Sign returns the required part URLs. PUT bytes directly to storage |
| GET media/:id, media/:id/file/:file | Authenticated thumbnail or authorized derivative |
| POST inquiries | name, email, phone, message, source, optional empty website honeypot |
| POST applications | Multipart your-name, your-email, phone, role, message and private PDF or TXT file up to 5 MiB |
| POST events | UUID id, visitor and session, kind, path, channel and device. Returns 204 |
| GET admin/analytics | days or start and end dates, optional path, maximum 180 days |
| GET admin/sections, admin/section?name=… | Collection list, current draft and version history |
| POST admin/section | name, version, action save with data, publish or restore with from |
| GET admin/inbox?kind=inquiry or application | Staff assignment options, records and notification state |
| POST admin/inbox | id, updated, assigned, notes, status and optional remove flag |
| GET admin/attachment/:id | Audited private attachment download for the submission |
| GET admin/staff, admin/audit | Staff and recent redacted actions |
| POST admin/invite, admin/staff | email and role for invitation, or id plus disable, enable, role, revoke, reset or mfa |
| GET or POST admin/operations | Status or action retry, regenerate, refresh or redirect |

### Input and privacy boundaries

The document renderer accepts paragraphs, H2–H4, lists, quotes, code, breaks, rules, tables, registered inline images, approved marks and structured blocks. Text is escaped. Allowed links include HTTPS, local paths, section anchors and mail links. Colors and alignment are checked. Raw HTML, scripts, arbitrary styles and unapproved frames are excluded. The separate [WordPress allowlist](../server/import.ts) preserves semantic text, links, figures and tables. Only approved YouTube embed paths become click-to-load controls. Publication HTML contains a single H1 and [Article metadata](https://developers.google.com/search/docs/appearance/structured-data/article).

Prepare inquiry stays in the browser. Only direct submission or an application creates a database record. Equivalent submissions, including the attachment hash, deduplicate per UTC day. A configured external Career endpoint takes precedence over local delivery. Notifications contain an inbox link. Archived records are eligible for purge after the configured interval, initially 90 days. Attachment deletion runs through the worker.

Anonymous analytics use random browser and session IDs. A session rolls over after 30 minutes idle. Navigation records pathname changes once, including Back and Forward. Event UUIDs deduplicate retries. Staff sessions, previews, headless/bot user agents, opt-outs, DNT and GPC are filtered. Production requires browser opt-in via the footer. Consent is a client-side preference. No fingerprint, form contents or query strings are included. Public clicks and observed sessions are estimates. Direct leads come from durable submissions and may include visitors without analytics consent. Conversion uses received inquiries divided by observed sessions. Distinct visitors are computed over the entire period. Active sessions use the last five minutes. Raw events expire after 180 days. The hourly worker updates UTC daily totals. The dashboard queries indexed records in the site timezone. Aggregate totals have no automated expiry. Verify consent and retention policy before launch.
