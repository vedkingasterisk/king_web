# Sora website assistant

[Desktop chat](sora/chat-1440.png) · [Mobile chat](sora/chat-390.png) · [Source action](sora/answer-1440.png)

## Try it

Click Sora or press Enter or Space while the character has keyboard focus. The same character moves into the chat header. Ask “Show me predictive dialer” and select **View Predictive Dialer**. Sora opens the public page and points to an available control. Try “Where can I see pricing?” or “I want a live demo.” Sora waits for a visitor action before navigating. It never submits an inquiry, chooses a plan or applies for a job.

- Escape, minimize and close return Sora to the page. Clear conversation removes the chat from memory and this tab's session storage. The last 20 completed turns are kept in the current tab when available. The server receives the current question, page path and previous source path. It does not persist chat transcripts.
- Drag Sora with a mouse, pen or finger. Arrow keys move the focused character, Shift increases the step and Home restores automatic placement. Reset position is available in the header after a move. Hide guide adds a Show guide button in the footer. The hide preference is stored locally.
- The original SVG supplies the face and hands. CSS animates these layers and the existing guide positions the character around visible targets. A spring expands the chat panel. Scrolling and pointer position influence Sora’s gaze. Reduced motion keeps the artwork still. The chat never opens automatically.
- No more than two unsolicited hints appear per tab, at least a minute apart. Silent conditions include form editing, navigation menus and foreground video. The intro, modal dialogs, fullscreen and print hide the guide. The protected admin and preview surfaces do not mount it.

## Published knowledge and answer rules

The local check found 443 canonical sitemap URLs and one PDF, with 15,866 indexed passages. Both spellings of the reviews URL resolve to one source. The brochure is indexed from its available PDF text layer. Images inside PDFs have no OCR. No separate VTT or SRT transcripts were present. The current public build links to external privacy and terms pages without supplying approved local text. Sora declines questions about those policies. Publish verified text through the project before enabling answers for those subjects.

The production build creates a page renderer in `dist/sora-index.mjs`. The first question starts an isolated worker. The worker renders public React pages using live section overrides and extracts their headings, text and interactive content. It includes canonical published article snapshots, verified legacy pages, archive pagination, PDF text and local caption files under the built documents and videos folders. Each entry has a URL, page title, section heading, text and update time. For compiled pages the timestamp reflects the build and the latest active section publication. Articles and files use their own timestamps.

The Fastify process holds a sparse term index in memory. A publication fingerprint and renderer timestamp are checked on requests. A changed version rebuilds the index. Changes to bundled artwork, documents, captions or React content need the normal site build. Published database changes are picked up on the next question. The server has no crawler, customer data lookup, form submission tool or arbitrary URL fetch capability for visitors.

Retrieval uses normalized multilingual terms, document frequency, section titles and route context. It can return original passages and structured comparisons without a model. Prices come only from the published product plans. The interface renders text and source links separately. The API validates payloads, enforces the site's origin check, limits the visitor to 24 requests per minute per IP, and streams newline-delimited JSON after evidence selection.

## Optional model connection

The local build has no configured inference endpoint. English answers use the retrieved material. Common Hindi and Gujarati intents use local vocabulary and reviewed product translations. Where no translation is available, Sora can quote the original English passage with a localized label. Unrecognized requests can fall back to the contact option.

For model-assisted evidence ranking and broader translation, set these environment variables on the Fastify server and restart it. Use an approved chat-completions-compatible provider or a local model. Keep secrets out of Vite variables and source control.

| Variable | Purpose |
| --- | --- |
| `SORA_MODEL_URL` | Full HTTPS chat completions endpoint, or HTTP on localhost or 127.0.0.1 |
| `SORA_MODEL` | Model identifier supported by that endpoint |
| `SORA_MODEL_KEY` | Optional server-only bearer credential |

When configured, the provider can receive the current question and up to six public candidate passages. Choose a provider with suitable retention controls before enabling it. The ranker can select a candidate number only. The translation path checks numbers and technical names and requires a second verification response. Rejected translations use the original quotation. No model-generated URL or action is executed. The optional connector was tested with mocked responses only.

## Website Guide settings

Use **Admin Console → Site settings → Website Guide** as an Admin or Owner. Choose the public switch, session limit, minimum interval, allowed targets and localized hints. Preview the selected hint in the editor, then save a draft and publish. History restores a previous version as a draft. Publish that draft to roll back.

The existing section seed adds `websiteGuide` to new and existing local databases. No schema change is required. The default configuration is in the lazy registry. Published changes travel in the existing page snapshot and remain in memory across internal navigation until the next document load. Staff previews keep the public guide disabled. The editor previews the character and text in place.

When existing analytics consent, browser privacy settings and staff checks permit, the server stores counts in the existing events table. The five kinds are `guide-opened`, `guide-shown`, `guide-requested`, `guide-dismissed` and `guide-cta`. The path column holds a route family and target ID or the generic guide label. Guide payloads contain no page URL, form data, visitor or session identifier. Inspect counts with the existing database tools.

```sql
select kind, path, count(*) from events
where kind like 'guide-%'
group by kind, path order by kind, path;
```

## Files

| Area | Files |
| --- | --- |
| Public integration | `src/App.tsx`, `src/snapshot.ts` |
| Guide | `src/guide/GuideProvider.tsx`, `Character.tsx`, `Chat.tsx`, `conversation.ts`, `links.ts`, `connect.ts`, `move.ts`, `geometry.ts`, `guide.css`, `policy.ts`, `registry.ts` |
| Evidence and API | `server/sora/collect.ts`, `library.ts`, `search.ts`, `language.ts`, `model.ts`, `api.ts`, `types.ts` |
| Artwork | `public/images/sora/sora-still.svg`, `sora-guide-once.svg`, `sora-point.svg` |
| Site controls in `src/components` | Footer, FloatingActions, HeroSection, LiveDemoBanner, SolutionsBento, AsteriskSection, VicidialShowcase, CrmIntegrationSection, WebphoneSection, VideoSection, IndustriesSection, ServerPurchaseSection, TestimonialsSection, LatestUpdatesSection, SubmitRequestSection |
| Page controls in `src/components` | CompanyPage, CultureGallery, ProductVideoPlayer, ServicesPage, ServiceScreens, DialerWorkspaces, TelephonyDemos, SolutionsPage, SolutionExamples, SolutionGallery, SolutionLab, SolutionWorkflows, PortfolioPage, ThemeComparison, BlogPage, PublicPage |
| Settings and publishing | `staff/GuideSettings.tsx`, `staff/Pages.tsx`, `server/guide.ts`, `server/import.ts`, `server/sections.ts`, `server/public.ts`, `server/render.ts` |
| Checks | `tests/guide.test.mjs`, `scripts/guide-browser.mjs`, `scripts/verify.ts`, `local/admin-browser.mjs` |

## Verification

Run from `king_web`. The project launcher seeds missing sections. Use a fresh production build and a matching local server. The browser script defaults to port 4178. Set `GUIDE_ORIGIN` for another local port. Screenshots go to `.local/sora`.

```sh
npx tsc --noEmit
npm run check
npm test
git diff --check
npm run verify -- --browser --admin
node --env-file=.local/env --import tsx scripts/sora-verify.ts
node scripts/sora-browser.mjs
node scripts/guide-browser.mjs --routes
node scripts/guide-browser.mjs --matrix
node scripts/guide-browser.mjs --motion
node scripts/guide-browser.mjs --move
node scripts/guide-browser.mjs
```

The verification command creates a separate local test database using the project's local infrastructure. For managed article checks, run a test server with that database and pass `--fixture` to the browser script. This uses port 4181 by default and expects the second and third test articles. Use only local origins.

The local Chrome route check found 71 actions. Two additional managed article actions require the article fixture. The checks cover the service and solution directories and details, company pages and review aliases, the portfolio comparison, the blog archive, managed article examples and Contact. The automated archive suite also checks the generated pagination links. Browser checks use 360, 390, 768, 1024, 1440 and 1920 CSS pixels, simulated touch, keyboard input, a half-size viewport and 2× page scaling. They include reduced motion, persistent scrolling and typing, menu use and dialog suppression, video, fullscreen, form focus, navigation, consent and cleanup. Third-party requests are stubbed in the guide checks. External services, physical keyboards on mobile devices and non-Chromium browsers require separate testing.
