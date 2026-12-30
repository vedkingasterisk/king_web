# KingAsterisk website and staff tools

Local implementation based on `85d4478`. React 19 and Vite still build the public site. Fastify serves it alongside published HTML, authenticated staff tools and a versioned API. The worker, Studio and Admin use the same PostgreSQL database.

## Production PostgreSQL

The API and background worker require remote PostgreSQL. Local database creation, fixture imports, and local backup and restore commands are disabled. The runtime never reads `.local/env`.

Use Node 26. Run `npm ci`, `npm run check` and `npm test` for a build and tests without a database. The Vite preview alone cannot process submissions.

Use [read-only inspection](docs/OPERATIONS.md#inspect-an-existing-database) before connecting the application. After approval, inject the production settings from [the server template](.env.example) through the host's secret manager. Use fresh credentials. Supervise `npm start` and `npm run worker` separately. Both use the same `DATABASE_URL`. Keep the migration credential out of both processes.

| Path | Purpose |
|---|---|
| `/seo/` | Drafts, media and publishing |
| `/admin/` | Operations, settings and staff access |
| `/api/v1/health` | API and database health |

### First owner

With the stack running, replace the email below with your own and run once in a second terminal.

```sh
npm run owner -- you@example.com
```

Check the owner mailbox for the one-time setup link. Choose a password of at least 12 characters, enable the authenticator and store recovery codes securely. If staff already exist, use password recovery or ask an administrator for an invitation.

To rehearse a release, invite an Editor and Publisher, upload a cover with alt text, write a draft, preview and submit. As Publisher, approve and publish or schedule a revision. Open its URL in a signed-out browser. Save a subsequent draft to see that the live version stays unchanged. Withdraw to remove public access.

## Handoff

[Sora](docs/SORA.md) · [API, permissions and database](docs/SYSTEM.md) · [Imports, backup and deployment](docs/OPERATIONS.md) · [Articles held for review](docs/legacy-review.json)

**Production cutover is blocked.** The local rehearsal retains 52 legacy links at WordPress. Production hosting, storage, DNS, mail, scanning, consent integration and recovery need a separate staging sign-off.
