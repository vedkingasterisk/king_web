# Services layout revision

Baseline main 61addba, unstaged Phase 2 work in App, ServicesPage, TelephonyDemos, content and media data, motion modules and Vite. No staged files. Preserved 158 untracked files including screens, styles, assets, tests and earlier reports. Pre-layout source and captures in ../layout-audit/before. No applicable AGENTS.md found.

|Route|Composition|Checks and remaining work|
|---|---|---|
|/services/|Filter masthead and platform comparison|Passed at 1440 and 390|
|/services/call-center-dialer/|Panoramic dashboard and eight screens|Passed at 1440 and 390|
|/services/auto-dialer/|Contact list and phased process|Passed at 1440 and 390|
|/services/power-dialer/|Portrait agent station and priority strip|Passed at 1440 and 390|
|/services/preview-dialer/|Dossier with history, notes and script|Passed at 1440 and 390|
|/services/predictive-dialer/|Wide availability plot with interpretation|Passed at 1440 and 390|
|/services/progressive-dialer/|Parallel assignment lanes and checklist|Passed at 1440 and 390|
|/services/custom-vicidial/|Six sticky customization chapters|Passed at 1440 and 390|
|/services/crm-dialer/|Incoming call and activity timeline|Passed at 1440 and 390|
|/services/asterisk-development/|Technical index and illustrated dial plan|Passed at 1440 and 390|
|/services/pbx-solution/|Central PBX and destination branches|Passed at 1440 and 390|
|/services/multi-language-dialer/|Map and localized workspace|Passed at 1440 and 390|
|/services/avatar-dialer/|Video and response studio|Passed at 1440 and 390|
|/services/ivr-solution/|Centered keypad and routed result|Passed at 1440 and 390|
|/services/voice-broadcasting-software/|Message source and recipient outcomes|Passed at 1440 and 390|
|/services/cluster-dialer-setup/|Cluster topology and resilience checks|Passed at 1440 and 390|

All 16 routes complete. Files changed in this pass include ServicesPage, ServiceScreens, TelephonyDemos, DialerWorkspaces, serviceLayouts.css, motion hero and sections, useInternalNavigation, Vite config, tests/services.test.mjs and scripts/services-browser.cjs. See [route results and verification](SERVICES-LAYOUT-REPORT.md) and the [capture index](../layout-audit/index.html).

Baseline pages shared a split opening and repeated workflow, feature and closing sections. Each row now has its own composition. The revised directory uses a filter, comparison and thumbnail index. The detail layouts have ordered section menus and three consultation arrangements.

Checks complete across nine widths, ordinary and reduced motion, 32 interaction cases, 32 navigation cases, 187 decoded images, five live videos with fullscreen, 14 protected text comparisons, build, type check and 55 tests. Corrected the VICIdial direct-link chapter, the mobile font reflow and missing canonical URLs. No open route issues or required implementation steps remain. For future changes to shared controls, repeat the desktop and phone suite and compare the revised captures against this baseline. The earlier Services reports are intact.

## Hero restoration

Reinstated the pre-revision hero on the directory and all 15 detail pages from the local snapshot. The four telephony pages open in their original compact layout with an option to expand the revised demo. Revised sections and links follow the hero. Updated ServicesPage, TelephonyDemos, serviceLayouts.css and the hero motion hook. Next compare against the original captures and verify both demo modes, navigation and builds.

Restored heroes passed the overflow sweep at nine widths (144 layouts). TypeScript passed. Added coverage for hero assets, copy, order and demo expansion in the existing test suites. Next verify the build, motion and interactions.

The 55 tests, 32 interaction cases and 32 regular-motion checks passed. Moved the demo expand button to the diagram corner to prevent mobile wrapping, and kept the language map in its original hero with the selector below. Next rerun responsive and interaction checks and compare the final screenshots.
Checked 32 primary hero links. Added space for the diagram toggle beside long mobile captions. Next confirm no overlaps in either mode.

Complete for the directory and all 15 detail pages. The original heroes now precede the revised layouts. The four compact demos preserve selection when expanded. View [desktop](../layout-audit/heroes/desktop.jpg) and [mobile](../layout-audit/heroes/mobile.jpg) hero captures. The earlier layout report and its screenshots document the version before this follow-up.

Build, TypeScript, 55 project tests, 32 Chrome interaction cases, 32 primary hero link checks, 144 responsive layouts and 32 ordinary-motion layouts passed. The four diagram pages also passed the nine-width recheck after the caption adjustment. No open hero issues. No staged changes, commit or deployment.
