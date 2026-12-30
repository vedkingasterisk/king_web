# KingAsterisk panel walkthrough

Open [Admin](http://127.0.0.1:5196/admin/) or [SEO Studio](http://127.0.0.1:5196/seo/). Use the two lines of the private login file printed by the demo launcher for the email and password. Both panels share the same sign-in. The file is generated for this session in your system temporary directory, outside the website.

The **Demo Data** banner applies to every record in this separate database, including any edits you make. Click **?** for help. Use Escape or click outside to dismiss it. No production connection, mail delivery, remote storage, external model or publication worker runs here. The media store is in memory. The demo runs a new socket-only MySQL instance in its own private temporary directory. Normal shutdown discards this temporary instance. Do not enter real customer data or upload sensitive files.

## First walkthrough

1. Choose **Open AI draft** in the banner. The feature is “How AI-Powered Contact Center Software Improves Customer Experience”. The title supplies the H1. The editor contains H2 and H3 headings, a list and internal links.
2. Open **Document** to see Mira Desai, Contact Center Software, the secondary category AI Integration, three tags, cover and display date. The date is illustrative. The database publication timestamp remains empty. Saving a changed draft creates a revision.
3. Open **Theme** to try a layout, then **SEO** for the focus topic, secondary keywords, search snippet, canonical path, social copy and image. The canonical path uses the current origin in the preview. The public path remains unavailable. The preview contains BlogPosting structured data, a subtype of Article, breadcrumbs and Open Graph metadata. Preflight checks are guidance, not a ranking forecast.
4. Open **History** for reviewer feedback and the earlier excerpt. Restoring creates a draft. Choose **Preview** and compare phone, tablet and desktop widths. Previews require staff authentication and expire after 15 minutes. **Revoke previews** invalidates them early.
5. Open the transfer checklist under **Review** to see gallery, video, YouTube and button examples. The AI draft demonstrates an image, FAQ, callout, related link and CTA. Third-party content is blocked in this demo. Do not follow outgoing links to test integrations.

## Admin

| Module | Example and use |
| --- | --- |
| Overview | The initial seven-day sample shows 33 views, 14 sessions, 9 estimated visitors, two inquiries and one application. Compare the prior period and conversion rate. Active sessions expire naturally. |
| Analytics | Inspect daily counts, pages, historical article traffic, site-wide landings, devices, sources, demo, brochure and historical WhatsApp clicks. Change dates, filter by path or export CSV. |
| Pages | Browse 97 collections including 60 per-route SEO drafts. Try Hero Slides → first slide → headline → Save draft → Preview saved draft. Compare with v1 under History. |
| Inquiries | Review a 24-agent CRM request and a multilingual reporting question. Filter, assign, add notes and save. Delete removes only the chosen demo row. |
| Applications | Review the VoIP Engineer candidate, download the private text résumé, change the reviewer or status and save. Deleting the application also removes the attachment. |
| Staff | Inspect owner, admin, publisher and editor roles plus a disabled editor. Try a role change or revoke sessions. MFA settings remain user-specific. No invitations or recovery emails are delivered. |
| Media | Five ready assets include the feature cover, its earlier version, agent dashboard, real-time report and MP4. An inventory item links to Hero Slides and a retired image is in Trash. Search, edit metadata, upload, restore or regenerate an unused file. |
| Operations | Inspect job history, blocked jobs, a failed cache job, aggregation, storage, a future revision, a held legacy article, redirects and a missing path. Storage and asset endpoints are local. Email and scanning are disconnected. |
| Activity | Search for “section save”, a demo email or revision action. Opening an inbox also creates an audit row. |
| Settings | Inspect the ten collections below. Save and restore drafts. Publication is blocked even for the owner. |

### Page and settings coverage

The 37 non-SEO page collections use the existing KingAsterisk source registry, including nested entries and original media paths. Version one is the source baseline. Version two is an editable practice copy. Many copies deliberately retain the site’s wording. Four protected source collections (company photo, about photos, career photos and originals) remain read-only.

- **Homepage and footer** include hero slides, Asterisk capabilities, contact center solutions, CRM integrations, company and service footer links, industries, updates, statistics, technologies, testimonials and sources, VICIdial tabs, webphone features and gallery.
- **Company** includes company routes, reviews, culture events, FAQs, team groups, anniversary, careers introduction, jobs, partnerships, products and company story.
- **Services and solutions** include both indexes, page directories, content and media. Select the matching path for the item you want to preview.
- **Portfolio and public pages** include portfolio sections, project tours and public page definitions.
- **Page SEO** uses each built page’s title and description. Inspect the browser title and description metadata in section preview. Noindex controls search visibility after publication.
- **Settings** includes site metadata, social profiles, languages, reporting and retention defaults, Website Guide, legal links, homepage translations and company, services and solutions navigation. Sora has 73 selectable targets with language-specific hints. Try editing a translation beside its bubble preview. Social URLs are illustrative and unverified.

## SEO Studio

| Module | Example and use |
| --- | --- |
| Overview | Check one draft, one review, one scheduled example and zero published posts. Expand the migration review to see a held media issue. These counts belong only to this demo. |
| Posts | Seven records cover draft, review, changes requested, approved, scheduled, archived and withdrawn states. Search, quick edit, duplicate, archive and restore. The withdrawal is historical sample data. |
| Calendar | Inspect the future VICIdial briefing, cancel it or reschedule. No worker can publish it. |
| Media | The shared library supplies both the featured image and social card. A revision’s media references protect files from trash. |
| Authors | Mira Desai and Arjun Shah demonstrate bylines and usage. Author records do not grant access. |
| Categories | Compare primary and additional category usage. Filter posts by either category. |
| Tags | Four editorial labels demonstrate topic relationships. Reuse the same spelling in Document. |
| Templates | Four saved presets cover Editorial Feature, Technical Tutorial, Product Release and Case Study. Choose a preset or duplicate it for a new layout. |
| SEO checks | Review required fixes and suggestions, then open an article to inspect its snippet and preflight. |
| URL history | Compare a site redirect to AI Integration with a withdrawn article’s previous address. Withdrawn content has no live destination. |

## End or recreate a demo

Use **Discard demo** as the owner and confirm. This closes only the demo server and discards every practice edit and upload in that session. The public blog preview and production are independent. A fresh start recreates the initial examples with a new password. From `king_web-cleanup` with dependencies and the website build present, run `npm run panels:demo`. The demo expects the project's existing `dist` output, including the Sora index.

`npm run panels:verify` exercises a fresh temporary MySQL instance and closes it. `node local/panels/browser.mjs` checks a running demo in Chrome. The optional `--discard` browser test performs destructive practice edits and closes the running demo. Use it only on a fresh test session.
