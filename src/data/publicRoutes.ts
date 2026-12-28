import { projects, type Project } from "./projectIndex";
import { BLOG_PAGE_COUNT } from "./blogArchiveInfo";

export const PUBLIC_PAGES = [
  { slug: "portfolios", label: "Portfolio", description: "Explore KingAsterisk projects in custom dialer themes, CRM, mobile calling, PBX, and billing." },
  { slug: "blog", label: "Blog", description: "Browse KingAsterisk articles on VICIdial, Asterisk, VoIP, CRM integration, and contact center software." },
  { slug: "contact", label: "Contact Us", description: "Contact KingAsterisk Technologies in Ahmedabad about contact center software, support, and project quotes." },
] as const;

export const BLOG_PAGE_SIZE = 6;
export type PublicPageInfo = (typeof PUBLIC_PAGES)[number] & { page?: number } | {
  slug: "portfolios";
  project: Project;
  label: string;
  description: string;
  page?: never;
};

export const PROJECT_PAGES = projects.map(project => ({
  slug: "portfolios" as const,
  project,
  label: project.title,
  description: `Explore the screens and workflows in ${project.title} from the KingAsterisk portfolio.`,
}));

export function blogHref(page: number) {
  return page === 1 ? "/blog/" : `/blog/page/${page}/`;
}

export function getPublicPage(pathname: string): PublicPageInfo | undefined {
  const route = pathname.replace(/\/index\.html$/, "").replace(/\/$/, "");
  const archive = /^\/blog\/page\/(\d+)$/.exec(route);
  if (archive) {
    const page = Number(archive[1]);
    if (page >= 1 && page <= BLOG_PAGE_COUNT) return { ...PUBLIC_PAGES[1], page };
  }
  return PROJECT_PAGES.find(({project}) => project.url === route + "/") ?? PUBLIC_PAGES.find(({ slug }) => route === `/${slug}`);
}

import {applySections} from "../snapshot";
applySections({PUBLIC_PAGES});
