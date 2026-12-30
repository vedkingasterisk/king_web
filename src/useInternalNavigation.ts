import {snapshot} from "./snapshot";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { getCompanyPage } from "./data/companyRoutes";
import { getServicePage, serviceHref } from "./data/serviceRoutes";
import { getSolutionPage, solutionHref } from "./data/solutionRoutes";
import { getPublicPage } from "./data/publicRoutes";

export function resolvePage(path: string) {
  const companyPage = getCompanyPage(path);
  const servicePage = getServicePage(path);
  const solutionPage = getSolutionPage(path);
  const publicPage = getPublicPage(path);
  const page = companyPage ?? servicePage ?? solutionPage ?? publicPage;
  return { companyPage, servicePage, solutionPage, publicPage, page };
}

// Retain native document navigation at the homepage boundary and for files,
// external links, modified clicks and same-page anchors.
export function useInternalNavigation() {
  const [path, setPath] = useState(location.pathname);
  const route = resolvePage(path);
  const internal = !!route.page;
  useEffect(() => {
    if (!route.page) return;
    const seo=snapshot.sections['seo:'+path]
    const number = route.publicPage?.page;
    const title = route.page.label + (number && number > 1 ? " Page " + number : "");
    document.title = seo?.title || title + " | KingAsterisk Technologies";
    document.querySelector('meta[name="description"]')?.setAttribute("content", seo?.description || snapshot.sections.settings?.defaultDescription || route.page.description);
    // Static company pages include route-specific social and breadcrumb tags.
    const metadata = 'link[rel="canonical"],meta[property^="og:"],script[type="application/ld+json"]';
    document.head.querySelectorAll(metadata).forEach(tag => tag.remove());
    if (route.publicPage) {
      const canonical = document.createElement("link");
      canonical.rel = "canonical";
      canonical.href = location.origin + path;
      document.head.append(canonical);
    }
    const robots = document.querySelector('meta[name="robots"]') ?? document.createElement('meta');
    if (seo?.noindex || new URLSearchParams(location.search).has('q') || new URLSearchParams(location.search).has('category') || snapshot.private) {
      robots.setAttribute('name','robots');
      robots.setAttribute('content','noindex,follow');
      document.head.append(robots);
    } else robots.remove();
    if (route.servicePage || route.solutionPage) {
      const canonical = document.createElement("link");
      canonical.rel = "canonical";
      canonical.href = "https://kingasterisk.com" + (route.servicePage
        ? serviceHref(route.servicePage.slug) : solutionHref(route.solutionPage!.slug));
      document.head.append(canonical);
    }
    if (route.companyPage) {
      const slug = route.companyPage.slug;
      const url = "https://kingasterisk.com/" + (slug === "clients-reviews" ? "client-reviews" : slug) + "/";
      const canonical = document.createElement("link");
      canonical.rel = "canonical";
      canonical.href = url;
      document.head.append(canonical);
      for (const [key, value] of Object.entries({
        title: document.title, description: seo?.description || route.page.description, url, type: "website",
        image: "https://kingasterisk.com/images/kingasterisk/about-1.webp",
      })) {
        const meta = document.createElement("meta");
        meta.setAttribute("property", "og:" + key);
        meta.content = value;
        document.head.append(meta);
      }
      const crumbs = document.createElement("script");
      crumbs.type = "application/ld+json";
      crumbs.textContent = JSON.stringify({
        "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://kingasterisk.com/" },
          { "@type": "ListItem", position: 2, name: title, item: url },
        ],
      });
      document.head.append(crumbs);
    }
  }, [path]);
  useEffect(() => {
    if (!internal) return;
    function changePage() {
      if (location.pathname === path) return;
      setPath(location.pathname);
      window.dispatchEvent(new Event("ka-navigate"));
    }
    function click(event: MouseEvent) {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target || link.hasAttribute("download") || link.origin !== location.origin ||
          link.pathname === path || !resolvePage(link.pathname).page) return;
      event.preventDefault();
      const navigate = () => {
        history.pushState(null, "", link.href);
        flushSync(changePage);
        window.scrollTo({ top: 0, behavior: "instant" });
      };
      const html = document.documentElement;
      if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches ||
          html.classList.contains("ka-changing")) return navigate();
      html.classList.add("ka-changing");
      const transition = document.startViewTransition(navigate);
      transition.finished.finally(() => html.classList.remove("ka-changing"));
    }
    document.addEventListener("click", click);
    window.addEventListener("popstate", changePage);
    return () => {
      document.removeEventListener("click", click);
      window.removeEventListener("popstate", changePage);
    };
  }, [internal, path]);

  return { ...route, internal, path };
}
