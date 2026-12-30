import sanitize from "sanitize-html";
import { parseDocument, DomUtils } from "htmlparser2";

// Source markup is never rendered directly, including after a staff edit.
export function cleanArticle(input: string) {
  return sanitize(input, {
    allowedTags: [
      ...sanitize.defaults.allowedTags.filter((t) => t !== "h1"),
      "img",
      "video",
      "source",
      "mark",
      "sub",
      "sup",
      "u",
      "figcaption",
      "figure",
      "small",
      "details",
      "summary",
    ],
    allowedAttributes: {
      "*": ["id", "lang", "dir"],
      a: ["href", "title", "rel", "data-youtube"],
      img: ["src", "alt", "width", "height", "title", "loading"],
      video: ["src", "controls", "width", "height", "preload", "poster"],
      source: ["src", "type"],
      td: ["rowspan", "colspan"],
      th: ["rowspan", "colspan", "scope"],
      ol: ["start", "reversed"],
      li: ["value"],
    },
    nonTextTags: [
      "style",
      "script",
      "textarea",
      "noscript",
      "template",
      "svg",
      "object",
      "form",
      "iframe",
    ],
    allowedSchemes: ["https", "http", "tel", "mailto"],
    allowProtocolRelative: false,
    transformTags: {
      h1: "h2",
      a: (tagName, attribs) => {
        const id = attribs["data-youtube"];
        if (id && !/^[\w-]{11}(?:\?si=[\w-]+)?$/.test(id))
          delete attribs["data-youtube"];
        return { tagName, attribs };
      },
      video: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, controls: "controls", preload: "metadata" },
      }),
      img: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, loading: "lazy" },
      }),
    },
  });
}
export const parse = (s: string) => parseDocument(s);
export const nodes = (doc: ReturnType<typeof parse>, tag: string) =>
  DomUtils.findAll((e) => e.name === tag, doc.children);
export const html = (doc: ReturnType<typeof parse>) =>
  DomUtils.getOuterHTML(doc.children, { encodeEntities: "utf8" });
export const plain = (s: string) =>
  DomUtils.textContent(parse(s)).replace(/\s+/g, " ").trim();
export function rewriteAssets(
  markup: string,
  resolve: (key: string, kind: string) => string,
) {
  const doc = parse(cleanArticle(markup));
  for (const tag of ["img", "video", "source"]) {
    for (const el of nodes(doc, tag)) {
      for (const field of ["src", "poster"]) {
        const value = el.attribs[field];
        if (!value) {
          if (field === "src" && tag !== "video")
            throw Error("Image or video source missing");
          continue;
        }
        const id = value.match(/^\/wp-media\/([a-f0-9-]+)$/)?.[1];
        if (!id) throw Error("Choose imported or uploaded media");
        el.attribs[field] = resolve(id, field === "poster" ? "img" : tag);
      }
    }
  }
  return html(doc);
}
