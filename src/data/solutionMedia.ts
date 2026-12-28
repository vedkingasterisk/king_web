import type { SolutionSlug } from "./solutionRoutes";

export type SolutionScreen = { src: string; label: string; description?: string };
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
    "directoryImage": "/images/kingasterisk/solution-browser-directory.webp"
  },
  "voip-development": {
    "hero": "/images/kingasterisk/solution-voip-development.webp",
    "photos": [
      "/images/solutions/voip-development-section.png",
      "/images/kingasterisk/solution-voip-process.webp"
    ]
  },
  "crm-development": {
    "hero": "/images/kingasterisk/solution-crm-development.webp",
    "photos": ["/images/solutions/crm-integration.webp"],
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
      "/images/solutions/crm-integration.webp"
    ],
    gallery: [
      { src: "/images/solutions/custom-dialer-theme.webp", label: "Custom dialer dashboard" },
      { src: "/images/solutions/german-dashboard.webp", label: "German dashboard" },
      { src: "/images/solutions/agent-action-panel.webp", label: "Agent action panel" },
      { src: "/images/services/avatar-dialer/agent-soundboard.webp", label: "Agent soundboard" },
      { src: "/images/services/pbx-solution/pbx-dashboard.webp", label: "PBX dashboard" },
      { src: "/images/services/voice-broadcasting-software/broadcast-dashboard.webp", label: "Voice broadcasting dashboard" },
    ]
  },
  "route-grid": { preview: "routes" },
  "voip-billing-software": {
    preview: "receipt",
    gallery: [
      { label: "Billing overview", description: "Compare balances, revenue and recent transactions in one view." },
      { label: "Dashboard", description: "Check active numbers, call volume and traffic by server." },
      { label: "Rate plans", description: "Set per-minute or per-second rates, minimum durations and connection fees." },
      { label: "Balances and rates", description: "Check the balance, rate plan and credit limit for each account." },
      { label: "Recharge", description: "Add funds, adjust a balance or review pending requests." },
      { label: "DID numbers", description: "Assign phone numbers to users and select the server that receives each call." },
      { label: "Servers", description: "Review Asterisk servers, channel limits and routing status." },
      { label: "Logs", description: "Filter call records, routing events and account activity by date." },
      { label: "Users", description: "Manage roles and check which numbers and servers belong to each user." },
      { label: "Sign in", description: "Access the DID management and routing portal." },
    ].map((screen, i) => ({ ...screen, src: `/images/kingasterisk/solution-voip-billing-software-screen-${i+1}.webp` })),
  },
  "ai-integration": { preview: "transcript" },
} satisfies Record<SolutionSlug | "index", ImageMedia | { preview: "routes" | "receipt" | "transcript"; gallery?: SolutionScreen[] }>;

export type IllustratedSolution = { [K in SolutionSlug]: typeof solutionMedia[K] extends ImageMedia ? K : never }[SolutionSlug];

import {applySections} from "../snapshot";
applySections({solutionMedia});
