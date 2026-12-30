import { check } from "./check";
import { rewriteAssets } from "./wordpress/html";
import type { Article, Block } from "./contract";
import { z } from "zod";
export const cleanHead = (html: string) =>
  html.replace(
    /<title>[^<]*<\/title>|<meta\s+(?:name="description"|property="og:[^"]*")[^>]*>|<link rel="canonical"[^>]*>|<script type="application\/ld\+json">.*?<\/script>/gs,
    "",
  );
export const esc = (value: unknown) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ]!,
  );
export const json = (value: unknown) =>
  JSON.stringify(value).replaceAll("<", "\\u003c");
const href = (url: string) => {
  check(
    typeof url === "string" &&
      !/[\x00-\x20\\<>"]/.test(url) &&
      /^(?:https:\/\/[a-z0-9.-]+(?:\/|$)|\/(?!\/)|#[a-z0-9-]+$|mailto:[^?]+@)/i.test(
        url,
      ),
    "Use a safe link",
  );
  return esc(url);
};
function color(s: string) {
  check(
    /^#[0-9a-f]{6}$/i.test(s) || /^rgb\(\d{1,3}, \d{1,3}, \d{1,3}\)$/.test(s),
    "Unsupported color",
  );
  return s;
}
const marks: Record<string, string> = {
  bold: "strong",
  italic: "em",
  strike: "s",
  underline: "u",
  code: "code",
  superscript: "sup",
  subscript: "sub",
};
const tags: Record<string, string> = {
  paragraph: "p",
  bulletList: "ul",
  orderedList: "ol",
  listItem: "li",
  blockquote: "blockquote",
  codeBlock: "pre",
  table: "table",
  tableRow: "tr",
  tableCell: "td",
  tableHeader: "th",
};
export function mediaIds(a: Article) {
  const ids = [a.cover, a.socialImage, ...a.blocks.flatMap((b) => b.ids)];
  function walk(n: any, depth = 0) {
    check(n && typeof n.type === "string" && depth < 22, "Invalid block");
    if (n.type === "image")
      ids.push(z.uuid().parse(n.attrs?.src?.split("/").at(-1)));
    if (n.content) {
      check(Array.isArray(n.content));
      for (const child of n.content) walk(child, depth + 1);
    }
  }
  walk(a.doc);
  if (a.importedHtml) rewriteAssets(a.importedHtml, id => {
    ids.push(z.uuid().parse(id));
    return "/wp-media/" + id;
  });
  return [...new Set(ids.filter(Boolean))];
}
export type Assets = Record<string, any>;
export function render(
  a: Article,
  assets: Assets = {},
  preview = false,
  published?: Date,
  modified?: Date,
  legacyDay?: string,
  target = { origin: process.env.ORIGIN!, cdn: process.env.ASSET_URL! },
) {
  const {origin, cdn} = target;
  const t = a.theme,
    outline: string[] = [],
    headings = new Set<string>();
  const url = (v: any) =>
    preview
      ? "/api/v1/media/" + v.media + "/file/" + v.key.split("/").pop()
      : cdn + "/" + v.key;
  const picture = (
    id: string,
    alt?: string,
    priority = false,
    focus?: number,
  ) => {
    const m = assets[id];
    if (!m) return "";
    const variants = m.files
      .filter((v: any) => v.mime === "image/webp")
      .sort((a: any, b: any) => a.width - b.width);
    const v = variants.at(-1);
    check(v, "Image required");
    return (
      '<img src="' +
      esc(url(v)) +
      '" width="' +
      v.width +
      '" height="' +
      v.height +
      '" srcset="' +
      esc(variants.map((x: any) => url(x) + " " + x.width + "w").join(", ")) +
      '" sizes="(max-width: 800px) 94vw, 960px" alt="' +
      esc(alt ?? m.alt) +
      '" style="object-position:50% ' +
      (focus ?? m.focus) +
      '%" ' +
      (priority ? 'fetchpriority="high"' : 'loading="lazy"') +
      ">"
    );
  };
  const block = (b: Block) => {
    const label = esc(b.label),
      detail = esc(b.detail);
    if (["Button", "Related", "CTA"].includes(b.kind))
      return '<a class="action"' +
        (b.kind === "Related" ? ' data-guide-id="related"' :
          b.kind === "CTA" && /^(?:\/#live-demo$|https:\/\/demo\.kingasterisk\.com\/)/.test(b.url || "")
            ? ' data-guide-id="demo"' : "") +
        ' href="' + href(b.url) + '">' + label + "</a>";
    if (b.kind === "FAQ")
      return (
        "<details><summary>" + label + "</summary>" + detail + "</details>"
      );
    if (b.kind === "Callout")
      return (
        "<aside><strong>" + label + "</strong><p>" + detail + "</p></aside>"
      );
    if (b.kind === "YouTube") {
      const match =
        /^(?:https:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/))?([a-zA-Z0-9_-]{11})(?:[?&](?:t|start)=(\d{1,6})s?)?$/.exec(
          b.url,
        );
      check(match, "Use a YouTube watch URL");
      return (
        '<a class="yt" data-youtube="' +
        match[1] +
        "?start=" +
        (match[2] || 0) +
        '" href="https://www.youtube.com/watch?v=' +
        match[1] +
        "&amp;t=" +
        (match[2] || 0) +
        '">▶ ' +
        label +
        "</a>"
      );
    }
    check(b.ids.length, "Select media");
    const files = assets[b.ids[0]]?.files || [];
    let inner = b.ids
      .map((id) =>
        picture(id, b.decorative ? "" : b.label || undefined, false, b.focus),
      )
      .join("");
    if (b.kind === "Video") {
      const video = files.find((v: any) => v.mime === "video/mp4"),
        poster = (assets[b.ids[1]]?.files || files).find(
          (v: any) => v.mime === "image/webp",
        );
      if (video)
        inner =
          '<video controls preload="metadata" poster="' +
          esc(poster ? url(poster) : "") +
          '" src="' +
          esc(url(video)) +
          '"></video>';
      else check(!assets[b.ids[0]], "Choose a video");
    }
    return (
      '<figure style="width:' +
      b.width +
      "%;--focus:" +
      b.focus +
      '%">' +
      inner +
      "<figcaption>" +
      detail +
      "</figcaption></figure>"
    );
  };
  function node(n: any, depth = 0): string {
    check(depth < 22 && n && typeof n.type === "string", "Invalid block");
    check(
      !Object.keys(n).some(
        (k) => !["type", "content", "attrs", "marks", "text"].includes(k),
      ),
      "Unsupported document field",
    );
    const attr = n.attrs || {};
    const allowed: Record<string, string[]> = {
      paragraph: ["textAlign"],
      heading: ["textAlign", "level"],
      tableHeader: ["colspan", "rowspan", "colwidth", "align"],
      tableCell: ["colspan", "rowspan", "colwidth", "align"],
      codeBlock: ["language"],
      orderedList: ["start", "type"],
      image: ["src", "alt", "title", "width", "height"],
    };
    for (const [key, v] of Object.entries(attr)) {
      check(allowed[n.type]?.includes(key), "Unsupported attribute");
      if (v == null) continue;
      if (key === "colwidth")
        check(
          Array.isArray(v) &&
            v.every((n) => Number.isInteger(n) && n >= 0 && n <= 4096),
        );
      else if (["colspan", "rowspan", "width", "height", "start"].includes(key))
        check(Number.isInteger(v) && Number(v) > 0 && Number(v) <= 4096);
      else if (key !== "level")
        check(typeof v === "string" && v.length < 1000 && !/[<>]/.test(v));
    }
    if (n.type !== "text") check(!n.marks && !n.text, "Invalid mark position");
    if (n.type === "text") check(!n.content, "Invalid text node");
    if (n.type === "text") {
      check(typeof n.text === "string" && (!n.marks || Array.isArray(n.marks)));
      let out = esc(n.text);
      for (const m of n.marks || []) {
        check(
          m &&
            typeof m.type === "string" &&
            Object.keys(m).every((k) => k === "type" || k === "attrs"),
          "Unsupported mark",
        );
        for (const [key, value] of Object.entries(m.attrs || {})) {
          check(
            m.type === "link"
              ? ["href", "rel", "target", "class", "title"].includes(key)
              : ["textStyle", "highlight"].includes(m.type) && key === "color",
            "Unsupported formatting attribute",
          );
          check(
            value == null ||
              (typeof value === "string" &&
                value.length <= 2000 &&
                !/[<>]/.test(value)),
          );
        }
        if (m.type === "link")
          out = '<a href="' + href(m.attrs?.href) + '">' + out + "</a>";
        else if (m.type === "highlight" || m.type === "textStyle") {
          const marker = m.type === "highlight";
          out =
            '<span style="' +
            (marker ? "background-color" : "color") +
            ":" +
            color(m.attrs?.color || (marker ? t.highlight : t.accent)) +
            '">' +
            out +
            "</span>";
        } else {
          check(Object.hasOwn(marks, m.type), "Invalid text mark");
          out = "<" + marks[m.type] + ">" + out + "</" + marks[m.type] + ">";
        }
      }
      return out;
    }
    if (n.type === "hardBreak") return "<br>";
    if (n.type === "horizontalRule") return "<hr>";
    if (n.type === "image") {
      check(
        /^\/api\/v1\/media\/[a-f0-9-]+$/.test(attr.src) &&
          typeof attr.alt === "string",
        "Invalid inline image",
      );
      return picture(attr.src.split("/").pop(), attr.alt);
    }
    const inside = (n.content || [])
      .map((child: any) => node(child, depth + 1))
      .join("");
    if (n.type === "doc") {
      check(depth === 0);
      return inside;
    }
    let tag = tags[n.type],
      extra = "";
    if (n.type === "heading") {
      check([2, 3, 4].includes(attr.level), "Use H2 through H4");
      tag = "h" + attr.level;
      const name = inside.replace(/<[^>]+>/g, ""),
        base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "section";
      let id = base;
      while (headings.has(id)) id += "-2";
      headings.add(id);
      outline.push('<a data-guide-id="contents" href="#' + id + '">' + name + "</a>");
      extra = ' id="' + id + '"';
    } else check(Object.hasOwn(tags, n.type), "Unsupported block");
    if (attr.textAlign) {
      check(["left", "right", "center", "justify"].includes(attr.textAlign));
      extra += ' style="text-align:' + attr.textAlign + '"';
    }
    if (tag === "th") extra += ' scope="col"';
    return "<" + tag + extra + ">" + inside + "</" + tag + ">";
  }
  const imported = a.importedHtml ? rewriteAssets(a.importedHtml, (id, kind) => {
    const asset = assets[id];
    if(!asset && !Object.keys(assets).length)return "/wp-media/"+id;
    const file = asset?.files.find((f:any)=>f.mime === (kind==="img"?"image/webp":"video/mp4"));
    check(file,"Imported media is unavailable");
    return url(file);
  }) : "";
  const text = imported + node(a.doc),
    cover = t.coverStyle === "Hidden" ? "" : picture(a.cover, undefined, true);
  const cta = a.blocks
    .filter((b) => b.kind === "CTA")
    .map(block)
    .join("");
  const body =
    text +
    a.blocks
      .filter((b) => b.kind !== "CTA" && (b.kind !== "Related" || t.related))
      .map(block)
      .join("");
  const meta = [
    t.byline && esc(a.author),
    t.date && esc(legacyDay || a.displayDate || published?.toISOString().slice(0, 10) || ""),
  ]
    .filter(Boolean)
    .join(" · ");
  const intro =
    "<div><small>" +
    esc(a.category || a.topic) +
    "</small><h1>" +
    esc(a.title) +
    "</h1><p>" +
    esc(a.excerpt) +
    "</p><small>" +
    meta +
    "</small></div>";
  const style = "--accent:" + t.accent + ";--marker:" + t.highlight;
  const toc =
    t.sidebar && outline.length
      ? '<nav aria-label="Contents"><strong>On this page</strong>' +
        outline.join("") +
        "</nav>"
      : "";
  const html =
    '<article class="reading ' +
    [t.template.split(" ")[0], t.type, t.spacing, t.coverStyle].join(" ") +
    '" style="' +
    style +
    '"><header>' +
    intro +
    cover +
    '</header><div class="columns">' +
    toc +
    '<div class="prose">' +
    (t.cta === "Top" ? cta : "") +
    body +
    (t.cta === "Bottom" ? cta : "") +
    "</div></div><button data-copy>Copy article link</button></article>";
  const canonical = origin + (a.canonical || a.path),
    desc = esc(a.description || a.excerpt);
  const img = assets[a.socialImage || a.cover]?.files.find(
    (v: any) => v.mime === "image/webp",
  );
  const image = img ? url(img) : undefined;
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.title,
    description: a.excerpt,
    image,
    datePublished: published?.toISOString(),
    dateModified: modified?.toISOString(),
    author:
      a.author && t.byline
        ? { "@type": legacyDay ? "Organization" : "Person", name: a.author }
        : undefined,
    mainEntityOfPage: canonical,
  };
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      ["Home", "/"],
      ["Blog", "/blog/"],
      [a.title, a.path],
    ].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: origin + path,
    })),
  };
  const head =
    "<title>" +
    esc(a.seoTitle || a.title) +
    '</title><meta name="description" content="' +
    desc +
    '"><link rel="canonical" href="' +
    canonical +
    '"><meta name="robots" content="' +
    (preview || a.noindex ? "noindex" : "index") +
    "," +
    (preview || a.nofollow ? "nofollow" : "follow") +
    '"><meta property="og:type" content="article"><meta property="og:title" content="' +
    esc(a.socialTitle || a.title) +
    '"><meta property="og:description" content="' +
    esc(a.socialDescription || a.description || a.excerpt) +
    '"><meta property="og:url" content="' +
    canonical +
    '"><meta name="twitter:card" content="summary_large_image">' +
    (image ? '<meta property="og:image" content="' + esc(image) + '">' : "") +
    '<script type="application/ld+json">' +
    json(schema) +
    '</script><script type="application/ld+json">' +
    json(crumbs) +
    "</script>";
  return { html, head };
}
