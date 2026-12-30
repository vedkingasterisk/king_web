import { readFile, readdir, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import sanitize from "sanitize-html";
import { createHash } from "node:crypto";
import * as site from "../src/data/siteData";
import * as company from "../src/data/companyContent";
import * as details from "../src/data/companyDetails";
import * as translations from "../src/data/homepageTranslations";
import * as services from "../src/data/serviceContent";
import * as screenshots from "../src/data/serviceMedia";
import * as solutions from "../src/data/solutionContent";
import * as examples from "../src/data/solutionMedia";
import * as portfolio from "../src/data/portfolioContent";
import { blogArchive } from "../src/data/blogArchive";
import { COMPANY_PAGES } from "../src/data/companyRoutes";
import { SERVICE_PAGES, SERVICES_INDEX, serviceHref } from "../src/data/serviceRoutes";
import { SOLUTION_PAGES, SOLUTIONS_INDEX, solutionHref } from "../src/data/solutionRoutes";
import { projectTours } from "../src/data/projectTours";
import { PROJECT_PAGES, PUBLIC_PAGES } from "../src/data/publicRoutes";
import { defaults as websiteGuide } from "../src/guide/registry";
import sharp from "sharp";
import { fileTypeFromBuffer } from "file-type";
export const routes = [
  "/",
  "/client-reviews/",
  ...COMPANY_PAGES.map((p) => "/" + p.slug + "/"),
  ...PROJECT_PAGES.map(p => p.project.url),
  ...PUBLIC_PAGES.map((p) => "/" + p.slug + "/"),
  "/services/",
  ...SERVICE_PAGES.map((p) => serviceHref(p.slug)),
  "/solutions/",
  ...SOLUTION_PAGES.map((p) => solutionHref(p.slug)),
];
export const sources: Record<string, unknown> = {
  ...site,
  ...company,
  ...details,
  ...translations,
  ...services,
  ...screenshots,
  ...solutions,
  ...examples,
  ...portfolio,
  COMPANY_PAGES,
  SERVICE_PAGES,
  SERVICES_INDEX,
  SOLUTION_PAGES,
  SOLUTIONS_INDEX,
  projectTours,
  PUBLIC_PAGES,
  socialProfiles: {
    LinkedIn: "",
    YouTube: "",
    Facebook: "",
    Instagram: "",
    X: "",
  },
  websiteGuide,
  languages: { es: true, fr: true, hi: true },
  settings: {
    timezone: "Asia/Kolkata",
    retentionDays: 90,
    notifications: true,
    defaultDescription: "",
  },
  ...Object.fromEntries(
    routes.map((path) => [
      "seo:" + path,
      { title: "", description: "", noindex: false },
    ]),
  ),
};
const pathOf = (url: string) => new URL(url).pathname;
// Upgrade only approved source URLs. Correct one malformed URL only if its exact
// destination belongs to the archive. Preserve link text and all other domains.
const destinations = new Set([
  ...routes,
  ...blogArchive.map((p) => pathOf(p.url)),
]);
export function normalizeWP(html: string) {
  return html.replace(
    /(<(?:a|img)\b[^>]*?\s(?:href|src)=")(?:http|hhttps):\/\/kingasterisk\.com(\/[^"]*)"/gi,
    (original, prefix, path) =>
      destinations.has(path) ||
      /^\/wp-content\/uploads\/[a-z0-9_./-]+\.(?:png|jpe?g|webp)$/i.test(path)
        ? prefix + "https://kingasterisk.com" + path + '"'
        : original,
  );
}
export const cleanWP = (s: string) =>
  sanitize(s, {
    allowedTags: [
      ...sanitize.defaults.allowedTags.filter((t) => t !== "h1"),
      "img",
      "iframe",
      "figure",
      "figcaption",
      "video",
      "source",
      "sup",
      "sub",
      "u",
    ],
    allowedAttributes: {
      a: ["href", "title"],
      img: ["alt", "width", "height", "src"],
      iframe: ["src", "title"],
      video: ["src", "controls", "poster"],
      source: ["src"],
      th: ["scope", "colspan"],
      td: ["colspan", "rowspan"],
      "*": ["id"],
    },
    allowedSchemes: ["https", "mailto", "tel"],
    allowProtocolRelative: false,
    allowedIframeHostnames: ["www.youtube.com", "www.youtube-nocookie.com"],
    transformTags: { h1: "h2" },
  });
export async function inventory(archiveDir = ".local/wp") {
  const remote = new Map<string, any>();
  if (existsSync(archiveDir))
    for (const f of (await readdir(archiveDir)).filter(name => name.endsWith(".json")).sort())
      for (const p of JSON.parse(await readFile(join(archiveDir, f), "utf8"))) {
        if (new URL(p.link).origin !== "https://kingasterisk.com") continue;
        const path = pathOf(p.link);
        if (remote.has(path) && JSON.stringify(remote.get(path)) !== JSON.stringify(p))
          throw Error("Conflicting archive entries for " + path);
        remote.set(path, p);
      }
  const paths = blogArchive.map((p) => pathOf(p.url));
  if (new Set(paths).size !== paths.length) throw Error("Duplicate archive URL");
  const sourcesList = Object.entries(sources);
  const assets = new Map<string, any>();
  const files = (
    await readdir("public", { recursive: true, withFileTypes: true })
  ).filter((f) => f.isFile());
  for (const f of files) {
    const file = join(f.parentPath, f.name),
      data = await readFile(file),
      mime = f.name.endsWith(".svg") ? "image/svg+xml" : (await fileTypeFromBuffer(data))?.mime;
    const meta = mime?.startsWith("image/")
      ? await sharp(data).metadata()
      : undefined;
    assets.set(file.slice(6), {
      name: f.name,
      bytes: data.length,
      mime,
      width: meta?.width,
      height: meta?.height,
      checksum: createHash("sha256").update(data).digest("hex"),
    });
  }
  const refs: Record<string, string[]> = {};
  for (const file of await readdir("src", { recursive: true })) {
    if (!/\.(css|tsx?)$/.test(file)) continue;
    const text = await readFile("src/" + file, "utf8");
    for (const [url] of text.matchAll(
      /(?:https:\/\/[^"'\s<>]+(?:youtube(?:-nocookie)?\.com|youtu\.be)[^"'\s<>]*|https:\/\/kingasterisk\.com\/wp-content\/[^"'\s<>]+|\/(?:images|documents|videos)\/[\w.\/-]+\.(?:webp|png|mp4|pdf|svg|jpg))/gi,
    ))
      (refs[url] ??= []).push(file);
  }
  for (const p of blogArchive)
    if (p.image?.startsWith("https://kingasterisk.com/wp-content/"))
      assets.set(p.image, { name: p.image.split("/").pop() });
  const imported = blogArchive.map((listing, position) => {
    const path = paths[position],
      wp = remote.get(path);
    const body =
      wp && !wp.content.protected
        ? cleanWP(normalizeWP(wp.content.rendered))
        : "";
    const report = {
      videos: [...body.matchAll(/<video[^>]+src="([^"]+)"/g)].map((m) => m[1]),
      images: [...body.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]),
      embeds: [...body.matchAll(/<iframe[^>]+src="([^"]+)"/g)].map((m) => m[1]),
      words: body
        .replace(/<[^>]*>/g, " ")
        .trim()
        .split(/\s+/).length,
    };
    return { listing, position, path, wp, body, report };
  });
  const ownedBodyImages = new Set<string>(),
    externalBodyImages = new Set<string>();
  for (const { report, body } of imported) {
    for (const source of report.videos)
      if (source.startsWith("https://kingasterisk.com/wp-content/uploads/"))
        assets.set(source, { name: source.split("/").pop() });
    const tags = [...body.matchAll(/<img\b[^>]*>/gi)];
    for (const src of report.images) {
      if (!src.startsWith("https://kingasterisk.com/wp-content/uploads/")) {
        externalBodyImages.add(src);
        continue;
      }
      ownedBodyImages.add(src);
      const tag =
        tags.find(([t]) => t.includes('src="' + src + '"'))?.[0] || "";
      const alt = tag.match(/\balt="([^"]*)"/)?.[1];
      if (!assets.has(src))
        assets.set(src, { name: src.split("/").pop(), alt });
      else if (alt && !assets.get(src).alt) assets.get(src).alt = alt;
    }
  }
  // Include original culture photographs, the brochure fallback and the presentation.
  const additional = Object.keys(refs).filter(
    (source) =>
      !assets.has(source) &&
      /^https:\/\/kingasterisk\.com\/wp-content\/uploads\/[^?#]+\.(?:png|jpg|jpeg|webp|mp4|pdf)$/i.test(
        source,
      ),
  );
  for (const source of additional)
    assets.set(source, { name: source.split("/").pop() });
  const missing = imported.filter((r) => !r.body).map((r) => r.path);
  const summary = {
    files: files.length,
    additionalSources: additional.length,
    totalSources: assets.size,
    distinctChecksums: new Set(
      [...assets.values()].map((a) => a.checksum).filter(Boolean),
    ).size,
    sections: sourcesList.length,
    archive: paths.length,
    covers: blogArchive.filter((p) => p.image).length,
    remoteCovers: blogArchive.filter((p) => p.image?.startsWith("https:"))
      .length,
    uniqueCovers: new Set(blogArchive.map((p) => p.image)).size,
    missingLocalRefs: Object.keys(refs).filter(
      (k) => k.startsWith("/") && !assets.has(k),
    ),
    wordpress: remote.size,
    ownedBodyImages: ownedBodyImages.size,
    externalBodyImages: externalBodyImages.size,
    extra: [...remote.keys()].filter((k) => !paths.includes(k)),
    missing,
    review: paths.length - missing.length,
  };
  return { summary, refs, sourcesList, assets, imported, additional };
}
export async function seed(dry: boolean) {
  const { summary, refs, sourcesList, assets, imported, additional } = await inventory();
  console.log(summary);
  if (dry) return;
  const { tx, one, prod } = await import("./core");
  if (prod && (summary.missing.length || summary.missingLocalRefs.length))
    throw Error("Incomplete website inventory. Review npm run inventory before seeding.");
  await mkdir(".local", { recursive: true });
  await writeFile(
    ".local/reconciliation.json",
    JSON.stringify(
      {
        summary,
        refs,
        fields: Object.fromEntries(
          sourcesList.map(([k, v]) => [k, Object.keys(v as object)]),
        ),
        records: imported.map(({ path, report }) => ({ path, ...report })),
      },
      null,
      2,
    ),
  );
  await tx(async (c) => {
    if (prod) {
      const target = process.argv.find(s => s.startsWith("--database="))?.slice(11);
      if (!target || target !== (await one("select current_database() as name", [], c)).name)
        throw Error("Confirm the production seed target with --database=NAME");
    }
    for (const path of [
      ...routes,
      ...site.FOOTER_LEGAL_LINKS.filter((p) => p.href.startsWith("https")).map(
        (p) => pathOf(p.href),
      ),
    ])
      await c.query(
        "insert into paths(path,kind) values($1,'static') on conflict do nothing",
        [path],
      );
    for (const [name, value] of sourcesList) {
      const created = await one(
        "insert into sections(name,live) values($1,1) on conflict do nothing returning name",
        [name],
        c,
      );
      if (created)
        await c.query(
          "insert into section_history(name,version,data) values($1,1,$2)",
          [name, JSON.stringify(value)],
        );
    }
    for (const { path, listing, position, wp, body, report } of imported) {
      await c.query(
        "insert into paths(path,kind) values($1,'legacy') on conflict do nothing",
        [path],
      );
      await c.query(
        `insert into legacy(path,listing,position,wp_id,body,source_date,author_id,state,report) values($1,$2,$3,$4,$5,$6,$7,$8,$9) on conflict(path) do update set wp_id=excluded.wp_id,body=excluded.body,source_date=excluded.source_date,author_id=excluded.author_id,state=excluded.state,report=excluded.report where not $11::boolean and excluded.body is not null and (legacy.state='missing' or (legacy.state='review' and legacy.wp_id=excluded.wp_id and legacy.body=$10 and legacy.body<>excluded.body))`,
        [
          path,
          listing,
          position,
          wp?.id,
          body || null,
          wp?.date_gmt ? wp.date_gmt + "Z" : null,
          wp?.author,
          body ? "review" : "missing",
          report,
          wp && body && normalizeWP(wp.content.rendered) !== wp.content.rendered
            ? cleanWP(wp.content.rendered)
            : null,
          prod,
        ],
      );
    }
    for (const [source, a] of assets)
      await c.query(
        `insert into media(source,name,bytes,mime,width,height,checksum,alt,state,rights) values($1,$2,$3,$4,$5,$6,$7,$8,'inventory','KingAsterisk source inventory. Verify rights before distribution.') on conflict do nothing`,
        [
          source,
          a.name,
          a.bytes,
          a.mime,
          a.width,
          a.height,
          a.checksum,
          a.alt || "",
        ],
      );
    for (const [collection, value] of [
      ...sourcesList,
      ["blogArchive", blogArchive],
      ["originalFiles", additional],
      ...imported.map((item) => [
        "article:" + item.path,
        [...item.report.images, ...item.report.videos],
      ]),
    ]) {
      const refs =
        JSON.stringify(value).match(
          /"(?:\/(?:images|videos|documents)\/|https:\/\/kingasterisk\.com\/wp-content\/)[^"]*"/g,
        ) || [];
      const matches = refs
        .map((s) => s.slice(1, -1))
        .filter((s) => assets.has(s));
      if (matches.length)
        await c.query(
          "insert into source_refs select source,$1,position from unnest($2::text[]) with ordinality as x(source,position) on conflict do nothing",
          [collection, matches],
        );
    }
  });
}
