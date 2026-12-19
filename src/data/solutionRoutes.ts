export const SOLUTION_PAGES = [
  { slug: "browser-based-mobile-dialer", label: "Browser Based Mobile Dialer", description: "Make and manage contact center calls from a browser on mobile or desktop." },
  { slug: "voip-development", label: "VoIP Development", description: "Build calling, SIP, WebRTC, and voice workflows around your business." },
  { slug: "crm-development", label: "CRM Integration", description: "Connect customer records and calling workflows with a tailored CRM integration." },
  { slug: "custom-product-development", label: "Custom Product Development", description: "Turn a business workflow into software tailored to the people who use it." },
] as const;

export const SOLUTIONS_INDEX = {
  slug: "",
  label: "Solutions",
  description: "Explore browser calling, VoIP development, CRM integration, and custom software from KingAsterisk.",
} as const;

export type SolutionPageInfo = (typeof SOLUTION_PAGES)[number];
export type SolutionSlug = SolutionPageInfo["slug"];

export function solutionHref(slug = "") {
  return slug ? `/solutions/${slug}/` : "/solutions/";
}

export function getSolutionPage(pathname: string) {
  const route = pathname.replace(/\/index\.html$/, "").replace(/\/$/, "");
  if (route === "/solutions") return SOLUTIONS_INDEX;
  return SOLUTION_PAGES.find(({ slug }) => route === `/solutions/${slug}`);
}
