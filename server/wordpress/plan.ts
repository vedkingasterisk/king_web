import { DomUtils } from "htmlparser2";
import { article } from "../contract";
import { cleanArticle, parse, html, plain, nodes } from "./html";
import { digest, site } from "./discover";
export type Asset = { url: string; alt: string; kind: "image" | "video" };
export const owned = (u: URL) =>
  [site, "https://www.kingasterisk.com"].includes(u.origin);
export function plan(post: any) {
  const issues = new Set<string>(),
    warnings = new Set<string>(),
    media = new Map<string, Asset>(),
    links: string[] = [];
  const raw = post.content.rendered;
  const doc = parse(raw);
  const path = new URL(post.link).pathname;
  const yoast = post.yoast_head_json ?? {};
  const title = plain(post.title.rendered);
  const terms = (post._embedded?.["wp:term"] ?? []).flat();
  const names = (ids: number[], tax: string) =>
    ids.map((id) => {
      const t = terms.find((t: any) => t.id === id && t.taxonomy === tax);
      if (!t) issues.add("Missing " + tax + " " + id);
      return plain(t?.name ?? "");
    });
  const categories = names(post.categories, "category"),
    tags = names(post.tags, "post_tag");
  if (post.content.protected || !raw) issues.add("No public body");
  // Recognize only the reviewed bilingual source. Replace its inline event and
  // script with native disclosure markup. An unknown script always blocks import.
  const scripts = nodes(doc, "script"),
    button = nodes(doc, "button")[0];
  const translation = nodes(doc, "div").find((e) => e.attribs.id === "text-en");
  if (
    scripts.length === 1 &&
    digest(DomUtils.textContent(scripts[0])) ===
      "f2725e21feeecb8d8489e2ef6099acd8d21f6491e125f9c86919d98175a4ced0" &&
    translation &&
    button &&
    button.parent === translation.parent &&
    DomUtils.textContent(button) === "EN / DE" &&
    nodes(doc, "div").some((e) => e.attribs.id === "text-de")
  ) {
    DomUtils.removeElement(scripts[0]);
    DomUtils.removeElement(button);
    button.name = "summary";
    button.attribs = {};
    translation.name = "details";
    translation.attribs = { id: "text-en", lang: "en" };
    DomUtils.prependChild(translation, button);
    warnings.add("Replaced bilingual inline script with native disclosure");
  }
  if (
    nodes(doc, "script").length ||
    nodes(doc, "object").length ||
    nodes(doc, "form").length
  )
    issues.add("Active content requires review");
  for (const el of nodes(doc, "textarea")) {
    if (
      el.attribs["aria-hidden"] !== "true" ||
      !nodes(doc, "pre").some((p) =>
        DomUtils.textContent(p).includes(DomUtils.textContent(el)),
      )
    )
      issues.add("Unmatched hidden content");
  }
  for (const tag of ["style", "script", "textarea", "svg"])
    for (const e of nodes(doc, tag)) DomUtils.removeElement(e);
  const asset = (source: string, alt: string, kind: Asset["kind"]) => {
    if (!source) {
      issues.add("Missing media URL");
      return "";
    }
    const u = new URL(source, post.link);
    if (u.hostname === "kingasterisk.com" && u.protocol === "http:")
      u.protocol = "https:";
    u.hash = "";
    const key = digest(u.href);
    if (!media.has(key) || alt) media.set(key, { url: u.href, alt, kind });
    return key;
  };
  const featured = post._embedded?.["wp:featuredmedia"]?.[0];
  const original = featured?.media_details?.original_image;
  const image = original
    ? new URL(original, featured.source_url).href
    : (featured?.source_url ?? yoast.og_image?.[0]?.url);
  if (post.featured_media && !featured?.source_url)
    issues.add("Missing original cover");
  const cover = image ? asset(image, featured?.alt_text || "", "image") : "";
  for (const tag of ["img", "video", "source"])
    for (const el of nodes(doc, tag)) {
      const a = el.attribs;
      if (a.src || tag !== "video")
        a.src =
          "/wp-media/" +
          asset(a.src, a.alt || "", tag === "img" ? "image" : "video");
      if (a.poster) a.poster = "/wp-media/" + asset(a.poster, "", "image");
    }
  for (const el of nodes(doc, "a")) {
    const a = el.attribs;
    if (!a.href) continue;
    const u = new URL(
      a.href.replace(
        /^h?https?:\/\/(?:www\.)?kingasterisk\.com\//i,
        site + "/",
      ),
      post.link,
    );
    if (!["https:", "http:", "mailto:", "tel:"].includes(u.protocol)) {
      issues.add("Unsupported link");
      delete a.href;
      continue;
    }
    if (u.protocol === "http:") warnings.add("External HTTP link");
    if (owned(u))
      a.href = a.href.startsWith("#") ? a.href : u.pathname + u.search + u.hash;
    links.push(a.href);
  }
  for (const el of nodes(doc, "iframe")) {
    const id = el.attribs.src?.match(
      /^https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/([\w-]{11}(?:\?si=[\w-]+)?)$/,
    )?.[1];
    if (!id) {
      issues.add("Unsupported embed");
      continue;
    }
    el.name = "a";
    el.attribs = {
      "data-youtube": id,
      href: "https://www.youtube.com/watch?v=" + id.slice(0, 11),
    };
    el.children = parse("Play video").children;
  }
  const formatted = html(doc),
    markup = cleanArticle(formatted);
  const after = parse(markup);
  if (plain(formatted) !== plain(markup)) issues.add("Visible text mismatch");
  const counts: Record<string, number> = {};
  for (const tag of [
    "a",
    "p",
    "li",
    "ol",
    "ul",
    "table",
    "tr",
    "td",
    "th",
    "pre",
    "code",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "img",
    "video",
    "source",
  ]) {
    const fields = (d: typeof doc) =>
      nodes(d, tag).map((e) => [
        e.attribs.href,
        e.attribs.src,
        e.attribs.alt,
        e.attribs.id,
      ]);
    counts[tag] = nodes(after, tag).length;
    if (JSON.stringify(fields(doc)) !== JSON.stringify(fields(after)))
      issues.add(tag + " changed");
  }
  const canonical = new URL(yoast.canonical || post.link, post.link);
  if (!owned(canonical) || canonical.search || canonical.hash)
    issues.add("Review canonical");
  const data = {
    title,
    path,
    displayDate: post.date.slice(0, 10),
    category: categories[0] || "",
    additionalCategories: categories.slice(1),
    tags,
    excerpt: plain(post.excerpt.rendered),
    author: post._embedded?.author?.[0]?.name || yoast.author || "",
    seoTitle: yoast.title || title,
    description: yoast.description || "",
    socialTitle: yoast.og_title || "",
    socialDescription: yoast.og_description || "",
    noindex: yoast.robots?.index === "noindex",
    nofollow: yoast.robots?.follow === "nofollow",
    canonical: canonical.pathname === path ? "" : canonical.pathname,
    theme: { coverStyle: "Hidden" },
    doc: { type: "doc", content: [] },
    importedHtml: markup,
  };
  if (!data.author) issues.add("Missing author");
  const validated = article.safeParse(data);
  if (!validated.success)
    for (const i of validated.error.issues)
      issues.add("Invalid " + i.path.join("."));
  // Ignore volatile REST counters and transport fields when replaying an unchanged article.
  const sourceHash = digest(
    JSON.stringify({
      id: post.id,
      path,
      raw,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      author: post.author,
      created: post.date_gmt,
      modified: post.modified_gmt,
      categories: post.categories,
      tags: post.tags,
      featured: post.featured_media,
      cover,
      alt: featured?.alt_text,
      data,
    }),
  );
  return {
    id: post.id,
    path,
    sourceHash,
    cover,
    data,
    counts,
    links,
    media: Object.fromEntries(media),
    issues: [...issues],
    warnings: [...warnings],
  };
}
export type Planned = ReturnType<typeof plan>;
