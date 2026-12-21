# KingAsterisk Services layout review

[Compare all 16 pages before and after](../layout-audit/index.html) · [Desktop](../layout-audit/after/desktop-0.jpg) · [Mobile](../layout-audit/after/mobile-0.jpg) · [Five dialers](../layout-audit/after/dialing.jpg) · [Five dialers on mobile](../layout-audit/after/dialing-mobile.jpg)

## Route results

Each pass includes visual review and interaction checks in Chrome at 1440 and 390 pixels. Route links open the local preview.

| Route | Opening and supporting sections | Primary interaction checked | Result |
|---|---|---|---|
| [01 /services/](http://127.0.0.1:5181/services/) | Inline category filter, featured platform, five modes and illustrated index | Filter to 7, 4 or 4 results and restore all 15 | Pass |
| [02 call-center-dialer](http://127.0.0.1:5181/services/call-center-dialer/) | Panoramic dashboard, eight previews, incoming queue and five-column comparison | Swipe, select and enlarge screens, then route an inquiry | Pass |
| [03 auto-dialer](http://127.0.0.1:5181/services/auto-dialer/) | Wide queue, illustrated process and three call phases | Start, pause, step through and restart the sample list | Pass |
| [04 power-dialer](http://127.0.0.1:5181/services/power-dialer/) | Portrait call panel, next lead, sales scenarios and CRM matrix | End calls to advance through three contacts | Pass |
| [05 preview-dialer](http://127.0.0.1:5181/services/preview-dialer/) | Record with history, script and notes, followed by preparation and supervision | Review, skip or simulate a call and change mobile tabs | Pass |
| [06 predictive-dialer](http://127.0.0.1:5181/services/predictive-dialer/) | Availability chart, sample interpretation and annotated pacing rules | Adjust available agents, simulate an answer and pause at zero | Pass |
| [07 progressive-dialer](http://127.0.0.1:5181/services/progressive-dialer/) | Paired lanes, pacing comparison and operational checklist | Assign one contact to each ready agent and reset | Pass |
| [08 custom-vicidial](http://127.0.0.1:5181/services/custom-vicidial/) | Six linked chapters and screenshot stage, customization choices and implementation steps | Scroll, override with hotspots or keyboard and enlarge | Pass |
| [09 crm-dialer](http://127.0.0.1:5181/services/crm-dialer/) | Inline incoming call and history, eight screens, industries and troubleshooting | Answer, save a temporary note and outcome, then reset | Pass |
| [10 asterisk-development](http://127.0.0.1:5181/services/asterisk-development/) | Numbered dial plan, technical catalogue and illustrated build sequence | Select a stage in the index, diagram or mobile menu | Pass |
| [11 pbx-solution](http://127.0.0.1:5181/services/pbx-solution/) | Branching switchboard, video and business comparison | Select each destination and inspect the extension path | Pass |
| [12 multi-language-dialer](http://127.0.0.1:5181/services/multi-language-dialer/) | Map and localized call panel, video, routing and regional examples | Change sample labels while the site language stays English | Pass |
| [13 avatar-dialer](http://127.0.0.1:5181/services/avatar-dialer/) | Video and response library, industry scenarios and campaign tools | Choose prompts and read the updated text-only transcript | Pass |
| [14 ivr-solution](http://127.0.0.1:5181/services/ivr-solution/) | Centered keypad and destination, branching route and CRM handoff | Use buttons and keyboard, check invalid input and reset | Pass |
| [15 voice-broadcasting-software](http://127.0.0.1:5181/services/voice-broadcasting-software/) | Message source, recipient outcomes, applications and reporting | Step through delivery, no answer, retry and restart | Pass |
| [16 cluster-dialer-setup](http://127.0.0.1:5181/services/cluster-dialer-setup/) | Topology with node states, resilience checks and deployment order | Compare normal load, heavy load, interruption and recovery | Pass |

## What changed

The directory and typed product layouts in `ServicesPage.tsx` share small components. `DialerWorkspaces.tsx`, `TelephonyDemos.tsx` and `ServiceScreens.tsx` own interactive state. Styles in `serviceLayouts.css` and motion hooks in `hero.ts` and `sections.ts` are scoped to Services. The existing page motion and scrolling infrastructure remains in place.

The local baseline lacked Services canonicals. The Services branches of `vite.config.ts` and `useInternalNavigation.ts` now use the public domain and the existing trailing-slash routes in generated HTML and after client navigation. The contact, consultation, live-demo and partner links remain available. Original content and media data were unchanged. The VICIdial promotion retains its existing dated announcement and eligibility caveat. Current eligibility was not independently verified.

I reviewed [Framer Marketplace](https://www.framer.com/marketplace/templates/) and the [Noomi](https://noomi.framer.ai/), [TRACE](https://tracetemplate.framer.website/), [Morrow](https://morrowai.framer.website/) and [SaaSFlow](https://saastemplate.framer.ai/) previews for scenario openings, product tours, compact switching and section pacing. All layouts use local KingAsterisk content and assets.

## Verification

- `npm run build`, `npx tsc --noEmit`, `npm test` (55 passed) and `git diff --check` passed. Vite flagged a 534 kB minified main chunk and Node emitted the module.register deprecation warning.
- `scripts/services-browser.cjs` passed 32 of 32 desktop and mobile cases. Covered the route actions above, all five methods from each dialer, state resets, section navigation, keyboard focus, touch controls, dialog close and focus return, FAQs and click-to-load embeds. A separate touch gesture check advanced the Contact Center screenshot without opening the dialog.
- Checked 144 reduced-motion layouts at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 pixels plus 32 ordinary-motion layouts. No unintended overflow, application errors or failed local responses were observed. Mobile thumbnail strips intentionally scroll horizontally.
- Tested directory navigation to all products under ordinary motion. All 32 desktop and phone navigation cases passed with back, forward, direct reload, section offsets, expandable examples and canonical tags. Fixed a chapter change on direct VICIdial entry and a cold-load font shift at the mobile examples link. Compared baseline links and approved copy. Checked local consultation, demo and contact targets, and verified the external demo URL without signing in or sending data.
- Chrome decoded all 187 local image URLs in `serviceMedia.ts`. Tests also checked the original 8 Contact Center, 6 VICIdial and 8 CRM previews in order. Live desktop playback and fullscreen passed for VICIdial `9RpUZuk6NSI`, CRM `vviawCWKmGg`, PBX `A0V4qdoQcDc`, Multi-Language `uaRRpnXRhl8` from 15 seconds and Avatar `obSopgZJoU4`.
- Rendered body text matched the baseline for 14 protected routes, including Home, Company, Solutions, Portfolio, Blog and Contact. This comparison does not establish pixel equality. Chrome used emulated viewport sizes and touch input. Physical phones, Safari and Firefox were outside the checks. No requested project command was blocked. The demos run locally and no forms, calls or campaigns were sent.

## Captures and preview

All QA images are outside the site in `../layout-audit/`. The [capture index](../layout-audit/index.html) links 128 baseline and 128 revised captures plus 11 labelled sheets. In `before/` and `after/`, filenames use the zero-based route index, width and view. For example, `after/2-390-1.jpg` is Auto Dialer’s first supporting section. Views 0, 1, 2 and full cover the opening, next two sections and full page after scrolling. Desktop captures are 1440 × 930 and phone captures are 390 × 844. The labelled sheets use reduced motion for consistent comparisons. Ordinary motion was checked separately.

Run from the workspace root and open [the local directory](http://127.0.0.1:5181/services/).

```sh
cd king_web
npm run dev -- --host 127.0.0.1 --port 5181
```
