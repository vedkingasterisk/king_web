# KingAsterisk motion inventory

## Browser recordings

[About and history](motion/about.mp4) · [Homepage intro](motion/home.mp4) · [VICIdial gallery](motion/vicidial.mp4) · [Browser dialer](motion/dialer.mp4) · [Billing](motion/billing.mp4)

These silent 1280 × 800 recordings show the production build in Chrome. Sora is hidden in the recordings for clarity. Its movement and controls were tested separately.

## Public pages

The inventory covers the public website. It excludes staff tools, error responses, feeds and API endpoints. The production build prior to this update supplied the baseline. The local sitemap contained 443 URLs including 65 additional archive pages and 342 articles. The alternate reviews spelling uses the same component. Page one is /blog/. The additional /blog/page/1/ probe returned 404 before implementation.

| Page | Existing hero | Existing assets | Selected animation | Interactive elements | Implementation status |
| --- | --- | --- | --- | --- | --- |
| Home | Three campaign slides | Existing posters, muted film and accent text | Capability tags, headline and actions in sequence after logo | Tabs, pause, demo | Verified in Chrome |
| About us | Agent at laptop | about-1.webp | Incoming call, ratio bars, badges and project counts | Story link, history | Verified in Chrome |
| Our team | Leadership | Two portraits | Opposing portrait masks, then departments | Department selector | Verified in Chrome |
| Client reviews, both spellings | Client map | Globe SVG and portraits | Globe draws, routes arrive and review attribution enters | Search and client filter | Verified in Chrome |
| Pricing | Product chooser | Plan panels and feature lists | Selection then prices and comparison rows | Product tabs | Verified in Chrome |
| Career | Workplace collage | Career and culture photos | Expanding vertical photograph and inset | Job details and application | Verified in Chrome |
| Our culture | Event collage | Culture photos and film | Editorial frame, inset image, gallery depth | Albums, dialog, film | Verified in Chrome |
| FAQ | Search and topics | Search box, category buttons and question groups | Search aperture then topic sequence | Search, tabs and details | Verified in Chrome |
| Brochure | Cover | cover.png and PDF | Short page turn on cover only | Download and open PDF | Verified in Chrome |
| Services | Team mosaic | service-index.webp | Portrait columns and directory | Categories, comparison links | Verified in Chrome |
| Contact center | Live dashboard illustration | service-call-center-dialer.webp | Perspective, navigation, metrics and chart sweep | Queue board and screens | Verified in Chrome |
| Auto dialer | Contact list | service-auto-dialer.webp | Current contact then queued rows | Run and pause | Verified in Chrome |
| Power dialer | Call cards | service-power-dialer.webp | Queue to active call to handset | Next contact | Verified in Chrome |
| Preview dialer | Customer video | service-preview-dialer.webp | Profile before call controls | Record tabs and review | Verified in Chrome |
| Predictive dialer | Distribution map | service-predictive-dialer.webp | Availability, list and comparison plot | Agent slider | Verified in Chrome |
| Progressive dialer | Contact assignment | service-progressive-dialer.webp | Sequential assignment badges | Assign next agent | Verified in Chrome |
| VICIdial | Admin panel | service-custom-vicidial-screen-1.webp | Depth, column and row assembly, screen expansion | Guided tour, hotspots, dialog | Verified in Chrome |
| CRM dialer | Dashboard montage | service-crm-dialer.webp | Records, activity and analytics | Customer desk | Verified in Chrome |
| Asterisk | Dial plan | Stage SVG | Trunk draws left to right to numbered stages | Plan buttons and expansion | Verified in Chrome |
| PBX | Switchboard | Branch SVG | Inbound stem, fan out, extensions | Destination buttons | Verified in Chrome |
| Multi-language | World map | service-multi-language-dialer.webp | Profile markers then language panel | Language selector | Verified in Chrome |
| Avatar | Recorded responses | service-avatar-dialer.webp and waveform | Response rows then visible-only speech motion | Transcript | Verified in Chrome |
| IVR | Phone menu | Keypad and branches | Keypad matrix, routes then destination | Keys and reset | Verified in Chrome |
| Voice broadcasting | Campaign | service-voice-broadcasting-software.webp | Chart scan, source then dispatch paths | Campaign stepper | Verified in Chrome |
| Cluster | Topology | Load balancer, paths and server bars | Server tier to distributor to measured loads | Scenarios | Verified in Chrome |
| Solutions | Task directory | solution-index.webp | Profile assembly then task navigation | Finder and preview | Verified in Chrome |
| Browser dialer | Device simulator | Device, call status and controls | Perspective frame, screen and controls | Device switch and call | Verified in Chrome |
| VoIP development | Connection diagram | Signal line and four icons | Trace along the path in reading order | Stages and routing | Verified in Chrome |
| CRM integration | Record handoff | Event list and record | Event timeline into account fields | Match and follow-up | Verified in Chrome |
| Custom product | Brief builder | Choices and existing document | Options, priorities and draft unroll | Checkboxes and copy | Verified in Chrome |
| Route Grid | Carrier table | Policy controls and decision cells | Rules, row scan and winner | Carrier availability | Verified in Chrome |
| VoIP billing | Calculator | Fields, receipt and total | Inputs, line items then amount | Pricing inputs | Verified in Chrome |
| AI integration | Conversation | Transcript and suggested notes | Speaker turns then editable suggestions | Source selection, review | Verified in Chrome |
| Portfolio | Project browser | Project list and screenshot | Index to perspective screenshot | Filter, compare and enlargement | Verified in Chrome |
| Blog | Front page | Masthead and lead stories | Editorial cover mask, story sequence | Search and pagination | Verified in Chrome |
| Blog pages 2–66 | Article archive | Month groups and thumbnails | Date dividers and cover wipe | Search and page links | Verified in Chrome |
| Published articles | Reading header | Stored article title, byline and optional cover | Heading and photo reveal confined to header | Contents links and copy | Verified in Chrome |
| Contact | Directory and inquiry | Phone trace, links and fields | Draw branches and reveal fields in order | Form, contact links and map | Verified in Chrome |

## Artwork and motion

The two screenshots referenced in the brief were unavailable. The original local pages and their assets supplied the visual reference. The About agent, call panel, ratio bars and badges share a single 1100 × 816 image, `about-1.webp`. Masks reveal crops from that image in sequence. This preserves the photograph, typography and original values. The agent's face remains still. A layered source file would allow independent movement behind overlapping panels.

The same limit applies to flattened service illustrations and product screenshots. Mapped regions reveal the existing pixels. Screens without reliable boundaries enter as a whole. Live charts, tabs and calculators use the existing SVGs, controls and data. Archive and article URLs share motion by template. Reading pages limit the introduction to the header and available cover.

Desktop scrolling uses Lenis on the GSAP ticker. Touch scrolling stays native. Reduced motion bypasses cinematic entrances and smoothing. The original logo sequence leads into the page reveal. The homepage keeps its own media and remains excluded from the Digital Call Routing background.

Pacing and visual hierarchy references included [Eloqwnt](https://www.eloqwnt.com/), [Kids Fintech Card](https://dribbble.com/shots/27988684-Landing-Page-Design-Kids-Fintech-Card), [AI dashboard](https://dribbble.com/shots/25880072-Hero-animation-of-AI-dashboard) and [Simbiox](https://dribbble.com/shots/23633355-Simbiox-Logo-animation). The [Dribbble feed](https://dribbble.com/) had no stable single clip to review. All artwork remains from the project.

## Verification

- Chrome loaded 444 public URLs at 1440 px, including the reviews alias, plus 39 representative views at 390 px. The 39 views also ran at 1920, 1366, 1024, 768, 430, 375 and 320 px. The motion sweep detected no page errors or horizontal overflow.
- The reduced-motion baseline and final captures had identical headings, control counts and main image/video source lists across all 483 pairs. In 466 pairs no pixel differed by more than 8 levels in any RGB channel. The 17 remaining pairs varied most on the desktop brochure PDF (3.363% of pixels), mobile brochure (1.634%), portfolio (0.742%), services (0.468%) and About (0.120%). Total document height varied by 2–3 px on 242 captures and 25–26 px on seven mobile captures. These are viewport comparisons, not a pixel-perfect guarantee across the full page.
- A separate motion-enabled run checked settled heroes, controls and scene targets. The live homepage film, scroll-linked gallery and entering sections can differ from a static capture. The dialog, dropdown, accordion, anchor, history, touch, wheel, loader and Sora checks ran against the local production build.
- All 557 images under `public/images` decoded. The homepage MP4 decoded, played and paused offscreen. All 856 distinct local media URLs observed in the main content responded successfully. Eight product video controls mounted their YouTube embeds and retained them on scroll. Third-party requests were stubbed, so remote media availability and streaming playback remain unverified.
- Production build, TypeScript, scoped Oxlint and 90 automated tests passed. Re-run browser interaction checks with `node --import tsx scripts/motion-browser.mjs` and `node scripts/guide-browser.mjs --move` against the local server. Local comparison captures live in `.local/motion/before` and `.local/motion/after`.
