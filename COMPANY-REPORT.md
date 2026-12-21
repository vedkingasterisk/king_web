# Company migration and verification

The seven routes reuse the existing header, footer, fonts, local media and animation components. The changes to shared navigation are limited to Company links and menu interaction. The homepage component, Services and Solutions pages were left alone. Both /client-reviews/ and the existing /clients-reviews/ work. The former is canonical. The dropdown opens the PDF directly. The existing /brochure/ route retains preview, download and source fallback.

[Content inventory](company-manifest.json) · [Full-page captures](../.runtime/audit/) · [Regression tests](tests/company-content.test.mjs)

## Coverage

Counts represent content image placements, including repeated review images, benefit icons and partner art. Shared header, footer, decorative emoji, inline SVG and background art are excluded. Sections are grouped by subject below. The two 2023 birthday albums remain separate.

| Page | Original sections | Migrated sections | Original media | Migrated media | Missing items or differences | Verification status |
|---|---|---|---|---|---|---|
| About Us | Introduction and strengths, history, deployment, features, integrations and social links, support | All six groups, six interactive milestones, three feature bullets | 5 images | 5 local | Decorative SVGs restyled | Compared source text and links, exercised timeline |
| Our Team | 10 departments, partner | 10 departments, 16 profiles, partner | 17 images | 17 local | Off-Page SEO has no profiles in source. Only the CEO has a non-placeholder staff link | Roster checked, department selection tested |
| Client Reviews | Client feedback | 60 full reviews, featured carousel, search, country and project filters | 60 image placements | 60 local | No review ratings, individual source links or testimonial videos found | Quotes and projects compared, loaded all 60, tested carousel and country |
| Pricing | Four products with 3, 3, 1 and 1 plans | Four products, eight plans and 88 feature lines | 0 | 0 | Predictive Dialer Instant Support says $45 monthly. Avatar-Based says $45 INSTANT. Both retained | All tabs selected, prices and feature arrays compared. No purchases attempted |
| Career | Intro, roles, six benefits, application, partner | All five groups and four roles, one result page | 8 images | 8 local | Application delivery requires backend. Hidden WordPress comments excluded | Role selection and native validation tested. No application sent |
| Our Culture | Anniversary and 17 event groups | Anniversary and 17 event groups | 59 photographs or collages, 1 YouTube video | 59 local images with original URLs, 1 on-demand embed | External streaming and availability of every remote original unverified | Gallery order compared, modal, arrow keys, Escape and year filter tested |
| FAQ | Four topics and partner | Four topics, 12 questions and answers, partner | 5 images | 5 local | All questions shown without the single-page pagination widgets. Hidden WordPress comments excluded | Questions and answers compared with whitespace normalized. Tested search, expand, collapse and direct reload |
| Brochure | Original PDF | Direct link and existing preview | 1 PDF | 1 local PDF | None identified | Chrome reported application/pdf. SHA-256 matched the source |

Total of 154 content image placements including 59 gallery items, one video, 60 reviews, 16 employees and 12 FAQs. No separate standalone product screenshot files were identified. Product screens inside marketing artwork remain in the original images. QA generated 16 full-page screenshots, two per route including the brochure preview page.

## Method and limits

Fetched all eight URLs. Direct automated Chrome navigation initially returned a browser verification page. Chrome rendered the downloaded source HTML at 1440 and 375 pixels with external scripts and styles requested and heavy image requests suppressed. The audit used source image attributes and local asset mappings, scrolled the pages, clicked FAQ and job controls and pricing tabs, inspected DOM content, links, form markup, embeds and computed backgrounds, and compared mobile and desktop accordion data. It did not establish complete parity for remote lazy loads, third-party scripts, undiscovered dynamic modals or external destinations. Both desktop and mobile HTML snapshots remain in ../.runtime/audit/. The manifest distinguishes replacements for decorative elements from content assets.

The application form accepts the original name, email, ten-digit phone, message and optional PDF or TXT résumé plus the chosen role. VITE_APPLICATION_ENDPOINT can point to a multipart POST adapter that returns a JSON status of mail_sent after confirmed delivery. No configured receiving service was found. The default opens an email draft for king@kingasterisk.com and explains manual attachment. A separate link goes to the original application form. No email or personal information was sent during testing.

## Checks

Production build, 37 Node tests and TypeScript no-emit check passed. This project defines no lint script. Chrome checks covered widths 320, 375, 430, 768, 1024, 1440 and 1920. No visible container overflow, broken rendered local images or console errors were recorded in the final route sweep. Desktop keyboard focus and mobile Company menu links were exercised. Full-page screenshots used reduced motion at 1440 and 375 pixels for repeatability. They were reviewed as scaled contact sheets. Native-device touch, every outbound link, every combination of filters and playback on the external video service remain unverified.

### Local lab observations

Single-run Chrome PerformanceObserver samples on localhost. The desktop run started at 1440 px with reduced motion, resized through all widths and exercised controls at 375 px. The mobile run used a fresh 375 px viewport and normal motion. Layout shift is the sum of observed shifts excluding recent input. These measurements do not establish field Core Web Vitals or percentile INP.

| Page | Desktop sweep LCP (ms) | Layout shift | Mobile LCP (ms) | Mobile layout shift |
|---|---:|---:|---:|---:|
| About Us | 1876 | 0.011 | 912 | 0.005 |
| Our Team | 1272 | 0.010 | 880 | 0.003 |
| Client Reviews | 736 | 0.009 | 1084 | 0.001 |
| Pricing | 692 | 0.009 | 1092 | 0.001 |
| Career | 740 | 0.012 | 1328 | 0.001 |
| Our Culture | 2292 | 0.023 | 1008 | 0.005 |
| FAQ | 1740 | 0.002 | 588 | 0.001 |

The longest recorded interaction was 232 ms in the Culture sweep, over the 200 ms target. A separate mobile gallery run recorded 112 ms. FAQ direct-link reload layout shift fell from 0.424 to 0.004 after adjusting the initial scroll. A fresh deep-link visit measured 0.009. See ../.runtime/audit/final.log, perf.log and faq-check.json for individual samples. The FAQ retest supersedes the initial direct-link measurement in final.log.


## Phase 1 · 21 December 2026

[Before and after screenshots](../audit/index.html) include both review routes and a homepage control. Chrome captured the baseline before editing. Updated captures scroll through the page and wait for image decoding, so offscreen media and fixed overlays can differ. The local browser sweep blocked third-party requests, including remote fonts and streaming.

Compared the saved inventory with fresh HTML from the seven public Company pages. Normalized text and URL checks found the existing content groups, excluding decorative inline SVG markers and WordPress pricing tab fragments. The [team page](https://kingasterisk.com/our-team/) now lists MRS. KRUPAL PATEL as Project Manager. Updated the manifest and roster together and kept the original portrait. No missing content section was identified. Culture still lists 17 events including both 2023 birthdays. The downloaded PDF matched the local file byte for byte. The cover image comes directly from page one.

The Company route skips the fixed routing canvas and uses an isolated light layer. Existing hero timelines, smooth scrolling, the review globe and gallery dialog remain in use. The team, year and FAQ controls use moving indicators. Pricing measures the selected panel and animates its height. Career Apply moves focus to the selected role.

Chrome checked the nine routes at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 pixels with reduced motion. No document overflow or failed local images were detected. Normal-motion checks covered internal navigation, history, department selection, review controls, pricing switches, job selection and validation, video iframe creation, gallery keyboard controls, FAQ search, disclosure and hash reload, brochure preview and download. Shared routing canvases remained mounted on Services, Solutions, Portfolio, Blog and Contact. No application or purchase was submitted. Physical touch devices, streaming, external checkout destinations and field frame rates remain unverified.
