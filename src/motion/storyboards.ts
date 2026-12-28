import type { SolutionSlug } from "../data/solutionRoutes";

// [existing element, reveal, start in seconds, total stagger]. The same
// selector is also used by the browser checks to detect outdated hooks.
export const effects = {
  trace: { drawSVG: "0%", duration: 0.8, ease: "power2.inOut" },
  dial: { scale: 0.83, transformOrigin: "center", duration: 0.44, ease: "back.out(1.1)" },
  left: { x: -17, duration: 0.58 },
  right: { x: 16, duration: 0.62 },
  lift: { y: 16, duration: 0.58 },
  read: { clipPath: "inset(0% 100% 0% 0%)", duration: 0.65 },
  roll: { clipPath: "inset(0% 0% 100% 0%)", duration: 0.77 },
  photo: { clipPath: "inset(15% 8% 15% 8%)", scale: 1.06, duration: 1.2, ease: "expo.out" },
  panel: {
    scale: 0.92,
    rotationX: 7,
    rotationY: -3,
    transformPerspective: 1400,
    y: 24,
    duration: 1.16,
    ease: "power4.out",
  },
  popup: {
    scale: 0.9,
    rotationX: 5,
    transformPerspective: 1400,
    y: 55,
    duration: 1.14,
    ease: "power4.out",
  },
  meter: { scaleX: 0, transformOrigin: "left", duration: 0.72 },
  amount: { scale: 0.9, transformOrigin: "right bottom", duration: 0.5 },
};
export type Beat = [string, keyof typeof effects, number, number?];
type Template = SolutionSlug | "solutions" | "contact" | "portfolios" | "blog" | "archive" | "article";

export const storyboards: Record<Template, Beat[]> = {
  solutions: [
    [".catalogue p", "lift", 0.24, 0.1],
    [".catalogue .text-link", "left", 0.55],
    [".finder > h3", "read", 0.52, 0.23],
    [".task-preview img", "photo", 0.4],
  ],
  "browser-based-mobile-dialer": [
    [".device-switch button", "left", 0.12, 0.09],
    [".dialer-device", "panel", 0.2],
    [".dialer-browser-bar, .dialer-device > .flex:nth-child(2)", "roll", 0.44, 0.13],
    [".dialer-device [role=status]", "read", 0.66],
    [".dialer-device button", "lift", 0.81, 0.1],
  ],
  "voip-development": [
    [".signal-path .eyebrow", "read", 0.2],
    [".signal-path button span", "dial", 0.32, 0.54],
    [".signal-path button svg path", "trace", 0.35, 0.38],
    [".signal-path strong", "left", 0.88],
  ],
  "crm-development": [
    [".handoff .events", "left", 0.18],
    [".events li", "read", 0.31, 0.25],
    [".handoff .record", "right", 0.42],
    [".record dl > div", "lift", 0.62, 0.21],
    [".events button", "dial", 0.92],
  ],
  "custom-product-development": [
    [".builder h2", "roll", 0.12],
    [".builder .choice button", "left", 0.29, 0.23],
    [".builder .document", "roll", 0.43],
    [".builder fieldset label", "lift", 0.56, 0.23],
    [".document h3 svg", "dial", 0.78],
  ],
  "route-grid": [
    [".policies .choice", "left", 0.22, 0.16],
    [".route-grid thead", "read", 0.37],
    [".route-grid tbody tr", "lift", 0.55, 0.24],
    [".route-grid td:last-child", "read", 0.78, 0.12],
  ],
  "voip-billing-software": [
    [".calculator .inputs label", "left", 0.21, 0.2],
    [".receipt", "roll", 0.32],
    [".receipt dl > div", "read", 0.48, 0.32],
    [".receipt .equation", "left", 0.87],
    [".receipt .amount", "amount", 0.98],
  ],
  "ai-integration": [
    [".conversation blockquote", "left", 0.18, 0.38],
    [".suggestions h2", "read", 0.42],
    [".suggestion", "right", 0.61, 0.29],
    [".suggestions .actions", "lift", 0.98],
  ],
  portfolios: [
    [".work-intro p", "read", 0.17],
    [".work-filters button", "lift", 0.24, 0.2],
    [".work-index .work-row:nth-child(-n+6)", "left", 0.34, 0.3],
    [".work-preview .work-toolbar:first-child", "read", 0.34],
    [".work-preview button.work-image", "panel", 0.38],
  ],
  blog: [
    [".magazine-head p", "lift", 0.18],
    [".magazine-head > div:last-child", "read", 0.26],
    [".front-stories .story:first-child .story-cover", "photo", 0.22],
    [".front-stories .story:is(:nth-child(2),:nth-child(3)) .story-cover", "roll", 0.49, 0.17],
  ],
  archive: [
    [".magazine-head > div:last-child", "left", 0.24],
    [".edition", "read", 0.24],
    [".archive-stories .story .story-cover", "read", 0.36, 0.42],
  ],
  contact: [
    [".conversation-layout .public-enter > p", "read", 0.2],
    [".phone-trace path:not(.trace-on)", "trace", 0.25, 0.25],
    [".reach-us a", "left", 0.36, 0.32],
    ["#inquiry .public-field", "lift", 0.36, 0.38],
    ["#inquiry button[type=submit]", "read", 0.78],
  ],
  article: [
    [".reading > header small", "left", 0.06, 0.24],
    [".reading > header img, .reading.Hidden .prose > figure:first-child img", "photo", 0.2],
    [".reading > header p", "lift", 0.35],
  ],
};
