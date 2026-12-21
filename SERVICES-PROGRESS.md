# Services progress

Baseline main 61addba5144b3d78164d2cb08d1f903443fa604d, clean index and tree. No earlier Services ledger. Existing Company work and sibling audit preserved.

|Route|Source|Implementation|Media|Desktop|Mobile|Interactions|Open|
|---|---|---|---|---|---|---|---|
|/services/|live + local|done|mapped|pass|pass|pass|—|
|/services/call-center-dialer/|live + local|done|mapped|pass|pass|pass|Update scope varies|
|/services/auto-dialer/|live + local|done|mapped|pass|pass|pass|—|
|/services/power-dialer/|live + local|done|mapped|pass|pass|pass|—|
|/services/preview-dialer/|live + local|done|mapped|pass|pass|pass|—|
|/services/predictive-dialer/|live + local|done|mapped|pass|pass|pass|—|
|/services/progressive-dialer/|live + local|done|mapped|pass|pass|pass|—|
|/services/custom-vicidial/|live + local|done|mapped|pass|pass|pass|Offer end unconfirmed|
|/services/crm-dialer/|live + local|done|mapped|pass|pass|pass|—|
|/services/asterisk-development/|live + local|done|mapped|pass|pass|pass|—|
|/services/pbx-solution/|live + local|done|mapped|pass|pass|pass|—|
|/services/multi-language-dialer/|live + local|done|mapped|pass|pass|pass|—|
|/services/avatar-dialer/|live + local|done|mapped|pass|pass|pass|Transcript only|
|/services/ivr-solution/|live + local|done|mapped|pass|pass|pass|—|
|/services/voice-broadcasting-software/|live + local|done|mapped|pass|pass|pass|Conversion wording conflicts|
|/services/cluster-dialer-setup/|live + local|done|mapped|pass|pass|pass|—|

Last check on 2026-12-21. Baseline npm test (37) and TypeScript passed. Final build, TypeScript, npm test (54), 32 Chrome interaction cases, 144 reduced-motion layouts, 32 normal-motion layouts, navigation, reload, history, anchors and five desktop video playback and fullscreen checks passed. Compared rendered text for 14 protected pages. Git diff whitespace check passed. No implementation blockers.

Files include ServicesPage, ServiceScreens, TelephonyDemos, serviceContent, serviceMedia, services.css, public/images/services, Services-only branches in App, motion and vite.config, tests/services.test.mjs and scripts/services-browser.cjs. See [report](SERVICES-REPORT.md) and [inventory](SERVICES-INVENTORY.md).

No unfinished route. On resume check git status and the report before editing. Recheck the offer dates and broadcast terminology against the first-party sources before making stronger claims. Revalidate all 16 routes after any shared change.
