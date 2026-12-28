# KingAsterisk website and staff tools

Local implementation based on `85d4478`. React 19 and Vite still build the public site. Fastify serves it alongside published HTML, authenticated staff tools and a versioned API. The worker, Studio and Admin use the same PostgreSQL database.

## Start locally

Use Node 26 and npm in `king_web` as a regular user. Allow space for the database, object store and backups. Setup downloads dependencies and native PostgreSQL and FFmpeg packages for the local platform. Chrome is used for browser tests.

```sh
npm run setup
npm run local
```

Setup is needed once and when dependencies change. On an already configured workspace, use only `npm run local`. Wait for the worker and site address. The launcher generates local-only credentials in ignored `.local/env`, starts the services, applies pending migrations and seeds missing records. Stop with Ctrl+C. Restart with the same command to reuse the data.

| Open | Purpose |
|---|---|
| [Website](http://127.0.0.1:4178/) | Full build and live content |
| [Archive](http://127.0.0.1:4178/blog/) | Search and pagination |
| [SEO Studio](http://127.0.0.1:4178/seo/) | Drafts, review, media and publishing |
| [Admin Console](http://127.0.0.1:4178/admin/) | Operations, settings, people and editorial access |
| [Health](http://127.0.0.1:4178/api/v1/health) | API and database |

### First owner

With the stack running, replace the email below with your own and run once in a second terminal.

```sh
npm run owner -- you@example.com
```

Open the newest message addressed to you in `.local/mail/` with a mail reader. Follow the single-use setup link, choose a password of at least 12 characters and sign in. Set up the authenticator and store recovery codes securely. Local mail stays on disk. On the local stack, the first Owner can be created even if other panel accounts already exist. If an Owner already exists, use password recovery or ask the existing administrator for an invitation. There is no default password. The accounts in screenshots belong to isolated test databases.

To rehearse a release, invite an Editor and Publisher, upload a cover with alt text, write a draft, preview and submit. As Publisher, approve and publish or schedule a revision. Open its URL in a signed-out browser. Save a subsequent draft to see that the live version stays unchanged. Withdraw to remove public access.

## Development and checks

- `npm run infra` runs only PostgreSQL on 55474, S3 on 4578 and SMTP capture on 10278. Use this **instead of** the all-in-one launcher when running processes separately. Run `npm run migrate`, `npm run seed -- --dry-run`, `npm run seed`, then `npm start` and `npm run worker` in separate terminals.
- `npm run dev` is the Vite UI development server with selected paths proxied to 4178. Use 4178 for sessions, custom article routes, data integration and acceptance. Rebuild with `npm run build` and restart the server after changing the frontend. Staff publishing requires neither step.
- `npm run check` checks both TypeScript projects. `npm test` rebuilds and runs the regression suite. With the local stack running, use `npm run verify -- --browser --admin` for a fresh isolated database and test site on 4180. Use `npm run smoke -- --routes` and `npm run lab` for the main local site. Tests share the local buckets with unique object keys, and leave local fixture databases and evidence for inspection.
- A fresh install has the archive listing and links to the existing origin. [Import and delivery](docs/OPERATIONS.md) explains how to populate the optional media and WordPress caches. Local data, secrets, mail, backups and raw source responses stay outside Git.

## Handoff

[Progress](FULLSTACK-PROGRESS.md) · [Verification and screenshots](docs/VERIFICATION.md) · [API, permissions and database](docs/SYSTEM.md) · [Imports, backup and deployment](docs/OPERATIONS.md) · [Coverage matrix](docs/coverage.json) · [Articles held for review](docs/legacy-review.json)

**Production cutover is blocked.** The local rehearsal retains 52 legacy links at WordPress. Production hosting, storage, DNS, mail, scanning, consent integration and recovery need a separate staging sign-off.
