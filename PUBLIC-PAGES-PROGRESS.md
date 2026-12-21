# Public pages progress

Started with clean main at `3c49e00`. No applicable AGENTS.md or earlier checklist. From `king_web` run `npm run dev -- --host 127.0.0.1 --port 5181`.

| Done | Local route | Implementation and checks |
|---|---|---|
| [x] | [Portfolio](http://127.0.0.1:5181/portfolios/) | PortfolioPage, ThemeComparison, projectIndex, portfolioContent and public/images/portfolio. All 23 [published projects](https://kingasterisk.com/portfolios/) match across eight groups. The source tiles were logos. Retained these and added one unchanged PNG from each linked project. Tested every preview and destination, all filters, rapid changes, 15 eligible themes, mouse and keyboard divider, phone A/B, Escape, focus and scroll restoration. |
| [x] | [Blog](http://127.0.0.1:5181/blog/) | BlogPage and articleIndex. All 394 article URLs match the [published archive](https://kingasterisk.com/blog/) in order. Verified six per page and four on [page 66](http://127.0.0.1:5181/blog/page/66/). Checked every generated page and rendered slice, plus browser search, zero results, clearing, history and reloads. The published dates reverse order on pages 56, 57 and 65. Kept the original sequence and local excerpts. The archive remains in the lazy Blog bundle. |
| [x] | [Contact Us](http://127.0.0.1:5181/contact/) | PublicPage reuses ContactForm, contactDraft and SITE_META. [Published details](https://kingasterisk.com/contact/) match. Kept local phone links where the published office numbers opened WhatsApp, the dedicated WhatsApp destination and no response-time promise. Verified inline errors, encoded drafts, clearing stale links and opt-in map creation. Used dummy values and sent nothing. |

PublicFrame, publicPages.css, App, motion/PageMotion, motion/sections and vite.config scope the shell, motion and favicon. No changes to the shared header, footer, homepage or approved internal page components. The [Framer marketplace](https://www.framer.com/marketplace/templates/), [work index](https://atoll-studio.framer.website/work), [Fieldspace](https://fieldspace.framer.website/), [Verso](https://verso-magazine.framer.website/), [Newsfolk](https://newsfolk.framer.media/), [Poise](https://poise.framer.media/contact) and [contact directory](https://atoll-studio.framer.website/contact) were reviewed on desktop and mobile for layout only.

## Final checks

- [x] `npm run build`, `npx tsc --noEmit`, `npm test` and `git diff --check` passed. All 75 tests passed including five in tests/public-pages.test.mjs. Vite reports the existing main chunk above 500 kB and Node reports a module.register deprecation.
- [x] Six cases in scripts/public-pages-browser.cjs passed in Chrome at 1440 and 390. The script uses Playwright on NODE_PATH and PUBLIC_ORIGIN for a running Vite server. A separate 54-case sweep covered 320, 360, 390, 768, 1024, 1440 and 1920 px including normal and reduced motion. No unexpected overflow, asset or console errors in the final sweep. Checked 200% CSS zoom, header clearance and contrast of key text pairs. Fixed narrow pagination, wrapping controls and overlap with the floating action.
- [x] Home, Company, Services and Solutions smoke captures matched baseline body text on desktop and mobile. Repeated navigation, hover menus, mobile menu and all three Live Demo view selectors passed. Reviewed [desktop](../public-audit/after/desktop.jpg) and [mobile](../public-audit/after/mobile.jpg) sheets together. The [review index](../public-audit/index.html) links before/after captures and all screenshot sources outside the application.

No known blocking issues. Chrome touch emulation was used. Physical phones, other browser engines, live message delivery and third-party map tile availability were not verified. Next action is local review.
