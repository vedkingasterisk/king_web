// Run in a new worker for each published version. React data modules apply
// the public snapshot on import, so that state must never touch the web server.
import { parentPort, workerData } from "node:worker_threads";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { parseDocument, DomUtils } from "htmlparser2";
import { readdir, readFile, stat } from "node:fs/promises";
import { snapshot } from "../../src/snapshot";
import { approvedPath, type Entry, type Input } from "./types";

const { sections, updated, posts, articles, databaseBlog } = workerData as Input;
// This worker renders the archive from a single snapshot without making API requests.
Object.assign(snapshot, { sections, posts: databaseBlog ? [] : posts });
const entries: Entry[] = [];
const normalize = (s: string) => s.replace(/\s+/g, " ").trim();
function add(
  base: Pick<Entry, "url" | "title" | "updated">,
  kind: Entry["kind"],
  heading: string,
  text: string,
  product?: string,
) {
  const content = normalize(text);
  if (!content || !heading || !base.title) return;
  for (const chunk of content.match(/.{1,680}(?:\s|$)|\S+/gu) ?? []) {
    if (chunk.length <= 700)
      entries.push({ ...base, heading: normalize(heading), kind, content: chunk.trim(), product });
  }
}
function extract(base: Pick<Entry, "url" | "title" | "updated">, html: string, article = false) {
  const doc = parseDocument(html);
  let heading = base.title;
  const visit = (node: (typeof doc.children)[number]) => {
    if (!("attribs" in node)) return;
    if (
      /^(script|style|svg|form|nav|noscript|iframe|template|button|select|input|dialog)$/.test(node.name) ||
      node.attribs["aria-hidden"] === "true" ||
      "hidden" in node.attribs
    )
      return;
    if (/^h[1-6]$/.test(node.name) || node.name === "summary") {
      heading = normalize(DomUtils.textContent(node)) || base.title;
    } else if (/^(p|li|blockquote|td|dd|figcaption|address|pre)$/.test(node.name)) {
      const text = normalize(DomUtils.textContent(node));
      if (text.length >= 12) add(base, article ? "article" : "section", heading, text);
    } else node.children.forEach(visit);
  };
  doc.children.forEach(visit);
}
const { default: Home } = await import("../../src/components/HomePage");
const { default: Company } = await import("../../src/components/CompanyPage");
const { default: Service } = await import("../../src/components/ServicesPage");
const { default: Solution } = await import("../../src/components/SolutionsPage");
const { default: Public } = await import("../../src/components/PublicPage");
const { default: Blog } = await import("../../src/components/BlogPage");
const { SERVICE_PAGES, SERVICES_INDEX, serviceHref } = await import("../../src/data/serviceRoutes");
const { SOLUTION_PAGES, SOLUTIONS_INDEX, solutionHref } = await import("../../src/data/solutionRoutes");
const { COMPANY_PAGES } = await import("../../src/data/companyRoutes");
const { PUBLIC_PAGES, blogHref } = await import("../../src/data/publicRoutes");
const { blogArchive } = await import("../../src/data/blogArchive");
if (databaseBlog) blogArchive.splice(0, blogArchive.length, ...posts);
const { products, jobs } = await import("../../src/data/companyDetails");
const { faqGroups, teamGroups } = await import("../../src/data/companyContent");
const { SITE_META: site } = await import("../../src/data/siteData");
const { serviceContent } = await import("../../src/data/serviceContent");
const { solutionContent } = await import("../../src/data/solutionContent");
const { portfolioSections } = await import("../../src/data/portfolioContent");
const { serviceMedia } = await import("../../src/data/serviceMedia");
const { solutionMedia } = await import("../../src/data/solutionMedia");
function page(
  url: string,
  info: { label: string; description: string },
  element: ReturnType<typeof h>,
  extra?: unknown,
) {
  if (!approvedPath(url) || sections["seo:" + url]?.noindex) return;
  const base = { url, title: info.label, updated };
  add(base, "overview", info.label, info.description);
  extract(base, render(element));
  // Include content behind tabs and accordions, excluding URLs and media paths.
  function visit(data: unknown, heading = base.title) {
    if (Array.isArray(data)) {
      if (data.length === 2 && data.every((x) => typeof x === "string")) visit(data[1], data[0]);
      else data.forEach((x) => visit(x, heading));
    } else if (typeof data === "string") {
      if (data.length >= 18 && !/^(https?:|\/|data:)/i.test(data)) add(base, "section", heading, data);
    } else if (data && typeof data === "object") {
      const item = data as Record<string, unknown>;
      for (const [key, val] of Object.entries(item))
        if (!/url|href|src|image|video|photo|link|path|id|code/i.test(key))
          visit(val, String(item.title ?? item.headline ?? item.label ?? heading));
    }
  }
  visit(extra);
  if (url === "/pricing/")
    for (const product of products)
      for (const plan of product.plans) {
        add(
          base,
          "plan",
          plan.title,
          product.name + " · " + plan.title + " — $" + plan.price + " " + plan.period,
          product.name,
        );
        for (const f of plan.features) add(base, "section", product.name + " · " + plan.title, f);
      }
  if (url === "/career/") for (const job of jobs) add(base, "job", "Open positions", job.title);
  if (url === "/faq/")
    for (const group of faqGroups) for (const q of group.questions) add(base, "faq", q.question, q.answer);
  if (url === "/our-team/")
    for (const group of teamGroups)
      for (const m of group.members) add(base, "staff", group.title, m.name + " — " + m.role);
  if (url === "/contact/")
    add(
      base,
      "contact",
      "Contact details",
      [
        site.email,
        ...site.phones.map((t) => t.label),
        "WhatsApp " + site.whatsapp.label,
        site.address,
      ].join(" · "),
    );
  if (url === "/" && site.demoUrl === "https://demo.kingasterisk.com/")
    add(base, "demo", "Live Demo", "Live Demo");
}
const siteData = await import("../../src/data/siteData");
page("/", { label: site.brand, description: site.tagline }, h(Home), [
  siteData.HERO_SLIDES,
  siteData.CRM_INTEGRATIONS,
  siteData.VICIDIAL_TABS,
  siteData.ASTERISK_CAPABILITIES,
  siteData.INDUSTRIES,
  siteData.TESTIMONIALS,
]);
for (const p of COMPANY_PAGES)
  page(
    p.slug === "clients-reviews" ? "/client-reviews/" : "/" + p.slug + "/",
    p,
    h(Company, { page: p }),
    p.slug === "clients-reviews"
      ? (await import("../../src/data/companyContent")).clientReviews
      : undefined,
  );
for (const p of [SERVICES_INDEX, ...SERVICE_PAGES])
  page(serviceHref(p.slug), p, h(Service, { page: p }), [
    p.slug && serviceContent[p.slug],
    serviceMedia[p.slug || "index"],
  ]);
for (const p of [SOLUTIONS_INDEX, ...SOLUTION_PAGES])
  page(solutionHref(p.slug), p, h(Solution, { page: p }), [
    Reflect.get(solutionContent, p.slug),
    solutionMedia[p.slug || "index"],
  ]);
for (const p of PUBLIC_PAGES) {
  if (p.slug === "blog") {
    for (let i = 1; i <= Math.max(1, Math.ceil(blogArchive.length / 6)); i++)
      page(blogHref(i), { ...p, label: i === 1 ? p.label : p.label + " · " + i }, h(Blog, { page: i }));
  } else
    page(
      "/" + p.slug + "/",
      p,
      h(Public, { page: p }),
      p.slug === "portfolios" ? portfolioSections : undefined,
    );
}
for (const a of articles) {
  if (!approvedPath(a.path)) continue;
  const base = { url: a.path, title: a.title, updated: a.updated };
  add(base, "article", a.title, a.excerpt || a.title);
  extract(base, a.body, true);
}
for (const root of ["documents", "videos"]) {
  for (const path of await readdir("dist/" + root, { recursive: true })) {
    if (!/^[\w./-]+\.(pdf|vtt|srt)$/i.test(path)) continue;
    const url = "/" + root + "/" + path,
      file = "dist" + url;
    const base = {
      url,
      title: path.split("/").at(-1)!.replace(/[-_]/g, " "),
      updated: (await stat(file)).mtime.toISOString(),
    };
    if (path.endsWith(".pdf")) {
      const { extractText } = await import("unpdf");
      const result = await extractText(new Uint8Array(await readFile(file)));
      result.text.forEach((t, i) => add(base, "document", "Page " + (i + 1), t));
    } else
      add(base, "document", "Transcript", (await readFile(file, "utf8")).replace(/^.*-->.*$|^\d+$/gm, ""));
  }
}
parentPort!.postMessage(entries);
