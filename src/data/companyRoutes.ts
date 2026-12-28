export const COMPANY_PAGES = [
  { slug: "about-us", label: "About Us", description: "How KingAsterisk builds tailored contact center and telephony software." },
  { slug: "our-team", label: "Our Team", description: "Meet the people who build and support KingAsterisk solutions." },
  { slug: "clients-reviews", label: "Client Reviews", description: "Read feedback from clients on KingAsterisk projects and support." },
  { slug: "pricing", label: "Pricing", description: "Explore KingAsterisk support plans and project pricing." },
  { slug: "career", label: "Career", description: "Explore open roles and apply to join the KingAsterisk team." },
  { slug: "our-culture", label: "Our Culture", description: "See office life, team celebrations, and milestones at KingAsterisk." },
  { slug: "faq", label: "FAQ", description: "Find answers about installation, technical support, and integrations." },
  { slug: "brochure", label: "Brochure", description: "Get the KingAsterisk contact center software solutions brochure." },
] as const;

export type CompanyPageInfo = (typeof COMPANY_PAGES)[number];

export function getCompanyPage(pathname: string) {
  const route = pathname.replace(/\/index\.html$/, "").replace(/\/$/, "");
  if(route==="/client-reviews") return COMPANY_PAGES[2];
  return COMPANY_PAGES.find(({ slug }) => route === `/${slug}`);
}

import {applySections} from "../snapshot";
applySections({COMPANY_PAGES});
