export const SERVICE_PAGES = [
  { slug: "call-center-dialer", label: "Contact Center Software", description: "Run inbound and outbound campaigns from one contact center platform.", group: "Dialing" },
  { slug: "auto-dialer", label: "Auto Dialer", description: "Automate routine outbound dialing and move through call lists consistently.", group: "Dialing" },
  { slug: "power-dialer", label: "Power Dialer", description: "Place the next call as soon as an agent is ready.", group: "Dialing" },
  { slug: "preview-dialer", label: "Preview Dialer", description: "Give agents time to review customer details before they dial.", group: "Dialing" },
  { slug: "predictive-dialer", label: "Predictive Dialer", description: "Pace high-volume outbound calls around agent availability.", group: "Dialing" },
  { slug: "progressive-dialer", label: "Progressive Dialer", description: "Dial one contact for each available agent at a steady pace.", group: "Dialing" },
  { slug: "custom-vicidial", label: "VICIdial Solutions", description: "Tailor VICIdial interfaces, campaigns, reports, and integrations to your team.", group: "Contact center" },
  { slug: "crm-dialer", label: "CRM Dialer", description: "Bring customer records and calling workflows together.", group: "Contact center" },
  { slug: "asterisk-development", label: "Asterisk Development", description: "Build custom dial plans, routing, and integrations on Asterisk.", group: "Telephony" },
  { slug: "pbx-solution", label: "PBX Solution", description: "Manage extensions, queues, transfers, and business phone routing.", group: "Telephony" },
  { slug: "multi-language-dialer", label: "Multi-Language Dialer Solution", description: "Give teams and callers a language-appropriate contact center experience.", group: "Contact center" },
  { slug: "avatar-dialer", label: "Avatar Dialer", description: "Use prerecorded responses to keep agent-led conversations consistent.", group: "Dialing" },
  { slug: "ivr-solution", label: "IVR Solution", description: "Guide callers to the right queue or self-service option.", group: "Telephony" },
  { slug: "voice-broadcasting-software", label: "Voice Broadcasting", description: "Send recorded announcements and collect responses at scale.", group: "Contact center" },
  { slug: "cluster-dialer-setup", label: "Cluster Dialer Setup", description: "Distribute contact center workloads across multiple servers.", group: "Telephony" },
] as const;

export const SERVICES_INDEX = {
  slug: "",
  label: "Services",
  description: "Explore KingAsterisk contact center software, dialing modes, and telephony development.",
} as const;

export type ServicePageInfo = (typeof SERVICE_PAGES)[number];
export type ServiceSlug = ServicePageInfo["slug"];

export function serviceHref(slug = "") {
  return slug ? `/services/${slug}/` : "/services/";
}

export function getServicePage(pathname: string) {
  const route = pathname.replace(/\/index\.html$/, "").replace(/\/$/, "");
  if (route === "/services") return SERVICES_INDEX;
  return SERVICE_PAGES.find(({ slug }) => route === `/services/${slug}`);
}

import {applySections} from "../snapshot";
applySections({SERVICE_PAGES, SERVICES_INDEX});
