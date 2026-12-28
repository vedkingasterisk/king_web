export const SOLUTION_PAGES = [
  { slug: "browser-based-mobile-dialer", task: "Call from a browser", group: "Calling", label: "Browser Based Mobile Dialer", description: "Make and manage contact center calls from a browser on mobile or desktop." },
  { slug: "voip-development", task: "Build a voice workflow", group: "Development", label: "VoIP Development", description: "Build calling, SIP, WebRTC, and voice workflows around your business." },
  { slug: "crm-development", task: "Connect calls to customer records", group: "Operations", label: "CRM Integration", description: "Connect customer records and calling workflows with a tailored CRM integration." },
  { slug: "custom-product-development", task: "Design a custom product", group: "Development", label: "Custom Product Development", description: "Turn a business workflow into software tailored to the people who use it." },
  { slug: "route-grid", task: "Compare carrier routes", group: "Calling", label: "Route Grid", description: "Compare voice routes and plan what happens when a carrier is unavailable." },
  { slug: "voip-billing-software", task: "Understand call charges", group: "Operations", label: "VoIP Billing Software", description: "Trace a call record through rating, rounding and invoice review." },
  { slug: "ai-integration", task: "Prepare follow-up notes", group: "Operations", label: "AI Integration", description: "Turn a call transcript into a reviewable summary, task and CRM note." },
] as const;

export const SOLUTIONS_INDEX = {
  slug: "",
  label: "Solutions",
  description: "Explore browser calling, carrier routing, VoIP billing, CRM and AI integration, and custom voice software from KingAsterisk.",
} as const;

export type SolutionPageInfo = (typeof SOLUTION_PAGES)[number];
export type SolutionSlug = SolutionPageInfo["slug"];

export function solutionHref(slug: SolutionSlug | "" = "") {
  return slug ? `/solutions/${slug}/` : "/solutions/";
}

export function getSolutionPage(pathname: string) {
  const route = pathname.replace(/\/index\.html$/, "").replace(/\/$/, "");
  if (route === "/solutions") return SOLUTIONS_INDEX;
  return SOLUTION_PAGES.find(({ slug }) => route === `/solutions/${slug}`);
}

import {applySections} from "../snapshot";
applySections({SOLUTION_PAGES, SOLUTIONS_INDEX});
