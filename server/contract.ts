import { z } from "zod";
export const templates = [
  "Editorial Feature",
  "Technical Tutorial",
  "Product Release",
  "Case Study",
] as const;
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
export const theme = z.object({
  template: z.enum(templates).default(templates[0]),
  accent: color.default("#103e70"),
  highlight: color.default("#ffe0ae"),
  type: z.enum(["Sans", "Serif", "Mono"]).default("Sans"),
  coverStyle: z.enum(["Wide", "Inset", "Hidden"]).default("Wide"),
  spacing: z.enum(["Compact", "Regular", "Spacious"]).default("Regular"),
  byline: z.boolean().default(true),
  date: z.boolean().default(true),
  sidebar: z.boolean().default(true),
  cta: z.enum(["Top", "Bottom", "Hidden"]).default("Bottom"),
  related: z.boolean().default(true),
});
const text = z.string().trim().max(360).default("");
const address = z
  .string()
  .regex(/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)+$/)
  .max(200);
export const moduleBlock = z.object({
  kind: z.enum([
    "Image",
    "Video",
    "Gallery",
    "YouTube",
    "CTA",
    "Button",
    "FAQ",
    "Callout",
    "Related",
  ]),
  label: text,
  detail: z.string().max(3000).default(""),
  url: text,
  ids: z.array(z.uuid()).max(12).default([]),
  decorative: z.boolean().default(false),
  width: z.number().int().min(25).max(100).default(100),
  focus: z.number().min(0).max(100).default(50),
});
export const article = z
  .object({
    title: text,
    path: address,
    excerpt: z.string().trim().max(3000).default(""),
    author: text,
    category: text,
    additionalCategories: z.array(text).max(50).optional(),
    displayDate: z.iso.date().optional(),
    importedHtml: z.string().max(500000).optional(),
    tags: z.array(text).max(25).default([]),
    topic: text,
    secondaryKeywords: z.array(text).max(25).optional(),
    seoTitle: text,
    description: text,
    socialTitle: text,
    socialDescription: text,
    canonical: z.union([address, z.literal("")]).default(""),
    cover: z.union([z.uuid(), z.literal("")]).default(""),
    socialImage: z.union([z.uuid(), z.literal("")]).default(""),
    noindex: z.boolean().default(false),
    nofollow: z.boolean().default(false),
    featured: z.boolean().default(false),
    theme: theme.prefault({}),
    doc: z.object({
      type: z.literal("doc"),
      content: z.array(z.any()).max(1000),
    }),
    blocks: z.array(moduleBlock).max(100).default([]),
  })
  .strict();
export type Article = z.infer<typeof article>;
export type Theme = z.infer<typeof theme>;
export type Block = z.infer<typeof moduleBlock>;
export const roles = z.enum(["editor", "publisher", "admin", "owner"]);
export const term = z.object({
  name: z.string().trim().min(1).max(90),
  kind: z.enum(["author", "tag", "category", "template"]),
  theme: theme.optional(),
});
export const move = z.object({
  action: z.enum([
    "submit",
    "request",
    "approve",
    "schedule",
    "cancel",
    "publish",
    "withdraw",
    "archive",
    "restore",
    "revoke",
  ]),
  version: z.number().int(),
  comment: text,
  when: z.iso.datetime().optional(),
  from: z.number().int().optional(),
});
export const event = z
  .object({
    id: z.uuid(),
    kind: z.enum(["view", "demo", "whatsapp", "brochure"]),
    visitor: z.uuid(),
    session: z.uuid(),
    path: z.string().max(200),
    channel: z.enum(["Direct", "Search", "Referral", "Internal"]),
    device: z.enum(["Phone", "Tablet", "Desktop"]),
  })
  .strict();
export function preflight(a: Article) {
  const errors: string[] = [],
    tips: string[] = [];
  if (a.title.length < 5) errors.push("Write a meaningful title");
  function textOf(n: any): string {
    return n.type === "text" ? n.text : (n.content || []).map(textOf).join(" ");
  }
  const words = (textOf(a.doc) + (a.importedHtml ?? "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
  if (words.length < 30)
    errors.push("Write at least 30 characters of body text");
  if (!a.excerpt) tips.push("Add an archive excerpt");
  if (!a.cover) tips.push("Choose a cover");
  if ((a.seoTitle || a.title).length > 60)
    tips.push("Check the title in the search preview");
  if (a.description.length < 70 || a.description.length > 160)
    tips.push("Review the search description length");
  let prev = 1;
  for (const n of a.doc.content)
    if (n.type === "heading") {
      if (n.attrs?.level > prev + 1) tips.push("Avoid skipping heading levels");
      prev = n.attrs?.level;
    }
  if (!a.author) tips.push("Consider adding a verified author");
  for (const b of a.blocks)
    if (!b.label && !b.decorative)
      errors.push("Add a label or alt text to " + b.kind);
  return { errors, tips };
}
