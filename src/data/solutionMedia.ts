import type { SolutionSlug } from "./solutionRoutes";

export type SolutionScreen = { src: string; label: string };
type ImageMedia = { hero: string; directoryImage?: string; gallery?: SolutionScreen[]; video?: string; photos?: string[] };

export const solutionMedia = {
  "index": {
    "hero": "/images/kingasterisk/solution-index.webp"
  },
  "browser-based-mobile-dialer": {
    "hero": "/images/kingasterisk/solution-browser-based-mobile-dialer.webp",
    "gallery": [
      {
        "src": "/images/kingasterisk/solution-browser-based-mobile-dialer-screen-1.webp",
        "label": "Customer details"
      },
      {
        "src": "/images/kingasterisk/solution-browser-based-mobile-dialer-screen-2.webp",
        "label": "Call controls"
      },
      {
        "src": "/images/kingasterisk/solution-browser-based-mobile-dialer-screen-3.webp",
        "label": "Call dispositions"
      },
      {
        "src": "/images/kingasterisk/solution-browser-based-mobile-dialer-screen-4.webp",
        "label": "Agent call log"
      },
      {
        "src": "/images/kingasterisk/solution-browser-based-mobile-dialer-screen-5.webp",
        "label": "Incoming call form"
      },
      {
        "src": "/images/kingasterisk/solution-browser-based-mobile-dialer-screen-6.webp",
        "label": "Incoming call workspace"
      },
      {
        "src": "/images/kingasterisk/solution-browser-based-mobile-dialer-screen-7.webp",
        "label": "Agent session"
      }
    ],
    "video": "_weiraZ9wz8",
    "photos": [
      "/images/kingasterisk/solution-browser-efficiency.webp"
    ],
    "directoryImage": "/images/kingasterisk/solution-browser-directory.webp"
  },
  "voip-development": {
    "hero": "/images/kingasterisk/solution-voip-development.webp",
    "photos": [
      "/images/kingasterisk/solution-voip-partner.webp",
      "/images/kingasterisk/solution-voip-process.webp"
    ]
  },
  "crm-development": {
    "hero": "/images/kingasterisk/solution-crm-development.webp",
    "gallery": [
      {
        "src": "/images/kingasterisk/solution-crm-development-screen-1.webp",
        "label": "Admin login"
      },
      {
        "src": "/images/kingasterisk/solution-crm-development-screen-2.webp",
        "label": "Dashboard"
      },
      {
        "src": "/images/kingasterisk/solution-crm-development-screen-3.webp",
        "label": "Communication hub"
      },
      {
        "src": "/images/kingasterisk/solution-crm-development-screen-4.webp",
        "label": "Campaigns"
      },
      {
        "src": "/images/kingasterisk/solution-crm-development-screen-5.webp",
        "label": "Contacts"
      },
      {
        "src": "/images/kingasterisk/solution-crm-development-screen-6.webp",
        "label": "Leads"
      },
      {
        "src": "/images/kingasterisk/solution-crm-development-screen-7.webp",
        "label": "Opportunities"
      },
      {
        "src": "/images/kingasterisk/solution-crm-development-screen-8.webp",
        "label": "Reports and analytics"
      },
      {
        "src": "/images/kingasterisk/solution-crm-development-screen-9.webp",
        "label": "User management"
      }
    ],
    "video": "Fxuxg5xk6k8"
  },
  "custom-product-development": {
    "hero": "/images/kingasterisk/solution-custom-product-development.webp",
    "photos": [
      "/images/kingasterisk/solution-custom-crm.webp"
    ]
  },
  "route-grid": { preview: "routes" },
  "voip-billing-software": { preview: "receipt" },
  "ai-integration": { preview: "transcript" },
} satisfies Record<SolutionSlug | "index", ImageMedia | { preview: "routes" | "receipt" | "transcript" }>;

export type IllustratedSolution = { [K in SolutionSlug]: typeof solutionMedia[K] extends ImageMedia ? K : never }[SolutionSlug];
