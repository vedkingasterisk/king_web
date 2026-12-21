# Phase 3 · Solutions

The directory and seven detail pages are ready for [local review](http://127.0.0.1:5181/solutions/). From `king_web` run `npm run dev -- --host 127.0.0.1 --port 5181`. No dependency changes, publishing or deployment.

## Route review

Each route passed the desktop and mobile interaction checks. The first five links point to the public pages used for the content audit.

| Route under `/solutions/` | Composition and retained content | Media and interactions verified |
|---|---|---|
| [Directory](https://kingasterisk.com/solutions/) | Original introduction and partnership invitation around a task index grouped by Calling, Operations and Development | Directory artwork, four image previews and three interactive previews. All seven choices preserve focus and have direct links. Mobile expands in place. |
| [browser-based-mobile-dialer](https://kingasterisk.com/solutions/browser-based-mobile-dialer/) | Device workspace, screen tour, smartphone and WebRTC access, security and efficiency. Restored the [dialer blog link](https://kingasterisk.com/category/browser-based-mobile-dialers/). | Original artwork, efficiency photo, seven screens and [video](https://www.youtube.com/watch?v=_weiraZ9wz8). Switching devices preserves ringing, mute, hold and ended states. |
| [voip-development](https://kingasterisk.com/solutions/voip-development/) | Horizontal signal path, annotated capabilities, delivery phases, cost and control. Kept [VoIP articles](https://kingasterisk.com/category/voip-solutions/). | Numbered path on mobile. Tested stage explanations, business hours, busy and after-hours routing, phase selection and original partner and process artwork. |
| [crm-development](https://kingasterisk.com/solutions/crm-development/) | Call events and record changes, field mapping, synchronization, reporting, custom CRM and [CRM articles](https://kingasterisk.com/category/crm-integration-solutions/). | Original artwork, nine screens and [video](https://www.youtube.com/watch?v=Fxuxg5xk6k8). Tested match, activity, follow-up, reset and SuiteCRM/Vtiger selection. |
| [custom-product-development](https://kingasterisk.com/solutions/custom-product-development/) | Project brief, delivery sequence and decision guide with product and custom CRM illustrations | Checked three product outlines, service destinations, priorities, copy, reset and handover. |
| `route-grid` | Carrier decision table, selection rules and exceptions | Coded preview. All 32 destination, policy and availability combinations passed. Stable row order, fallback, reset and no eligible route checked. |
| `voip-billing-software` | Editable call record beside a receipt, with the total first on mobile | Coded receipt. Checked both increments, reset, invalid inputs, rounding boundaries, zero and unanswered calls. |
| `ai-integration` | Timestamped transcript with notes in the margin and inline supporting quotes on mobile | Coded example. Checked source highlights, editing, removal, preview, copy, retained edits and restore. |

The public directory uses “CRM Development” while the detail page says “CRM Integration”. The latter remains the label at the existing slug. The original local assets and section destinations remain available. Contact and consultation link to `/contact/` and `/#submit-request`. The [source inventory](../solutions-audit/inventory.md) records public headings, media, links and local comparisons.

## Verification

- `npm run build`, `npx tsc --noEmit` and `npm test` passed. All 70 tests passed, including 12 Solutions cases. Confirmed eight HTML outputs with distinct titles and descriptions, correct canonical URLs and local assets. `git diff --check` passed.
- Chrome passed 16 Solutions interaction cases and 32 Services regression cases. Checked direct loads, reloads, slash variants, `index.html`, history, 88 section visits, desktop hover, click, keyboard and mobile menus, including 1024 × 540. Confirmed the restored directory heading anchor, contact page and consultation target at both sizes.
- Passed 80 layout and motion checks across 320, 390, 430, 768, 1024, 1280, 1440 and 1920 px. Checked reduced motion at all widths and normal motion at 390 and 1440. Compared opening and lower sections side by side. Rendered body text matched the baseline on 29 other routes including Home, Company, Services, Portfolio, Blog and Contact.
- All 16 screenshots decoded in enlarged views on desktop and mobile. Checked swipe, buttons, keyboard, Escape and focus return. The automated browser suite isolates YouTube. Separate live desktop Chrome checks confirmed playback and fullscreen for both videos. Verified clipboard writes with a test double and actual text selection with clipboard access denied or unavailable.
- [Screenshot index](../solutions-audit/index.html) links the 40 baseline and 64 final captures under `../solutions-audit/before/` and `../solutions-audit/after/`. QA files stay outside the application. To rerun `scripts/solutions-browser.cjs`, use Chrome with Playwright available to Node and set `SOLUTIONS_ORIGIN=http://127.0.0.1:5181`.

## Assumptions and limits

The examples run in memory. No calls, microphone access, account changes, billing, uploads, live AI or CRM writes occur. Route Grid follows the supplied policy-based routing definition with fictional carriers. AI suggestions are prewritten and the timezone stays unspecified.

Billing accepts 0–86,400 whole seconds and USD 0–1,000/min with up to four decimals. These are demo input limits. Integer arithmetic rounds half up once per line. At USD 0.10/min, 61 seconds bills 120 seconds ($0.20) under 60/60 or 66 seconds ($0.11) under 60/6. Both charge $0.10 for 60 seconds. Sample amounts exclude taxes and fees and carry no quotation.

No requested checks remain blocked. Mobile testing used Chrome emulation. Physical devices, Safari and Firefox were outside this run. Vite warns about the main bundle exceeding 500 kB and Node reports a `module.register()` deprecation. Neither blocked the build.

## Design references

Reviewed the [Framer marketplace](https://www.framer.com/marketplace/templates/) and six live previews. [Callwave](https://callwave.framer.website/) informed the caller’s first action, [TRACE](https://tracetemplate.framer.website/) the handoff tour, [Morrow](https://morrowai.framer.website/) the route switches, [SaaSFlow](https://saastemplate.framer.ai/) the pacing between demos and short explanations, the [calculator](https://slight-increase-325456.framer.app/) the receipt breakdown and [Debrief](https://debrief.framer.ai/) the placement of supporting quotes. All compositions use local code and assets.
