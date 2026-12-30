import { jsonFile, digest, store, site } from "./discover";
import { plan, type Planned, type Asset } from "./plan";
import { routes } from "../import";
import { collect } from "./files";
import { parse, nodes, html, plain } from "./html";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

export async function prepare() {
  const posts: any[] = await jsonFile("posts");
  const progress = await jsonFile("progress");
  if (
    progress.phase !== "discovered" ||
    digest(JSON.stringify(posts)) !== progress.hash
  )
    throw Error("Finish WordPress discovery before running the dry run");
  const planned: Planned[] = [],
    errors: { id: number; message: string }[] = [];
  const ids = new Set<number>(),
    paths = new Set<string>(),
    terms = new Map<string, string>();
  const assets: Record<string, Asset> = {};
  const addTerm = (t: any) => {
    if (t.taxonomy === "category" && t.link && t.name)
      terms.set(new URL(t.link).pathname, plain(t.name));
  };
  for (const p of posts) {
    try {
      if (ids.has(p.id)) throw Error("Duplicate WordPress ID");
      ids.add(p.id);
      const item = plan(p);
      if (paths.has(item.path) || routes.includes(item.path))
        item.issues.push("Conflicting URL");
      paths.add(item.path);
      planned.push(item);
      for (const [key, media] of Object.entries(item.media))
        if (!assets[key]?.alt) assets[key] = media;
      for (const t of (p._embedded?.["wp:term"] ?? []).flat()) addTerm(t);
    } catch (e) {
      errors.push({ id: p.id, message: (e as Error).message });
    }
  }
  const known = new Set([...routes, ...paths]),
    unmapped = new Set<string>(),
    redirects: Record<string, string> = {};
  for (const p of planned) {
    const doc = parse(p.data.importedHtml);
    for (const a of nodes(doc, "a")) {
      const link = a.attribs.href;
      if (!link?.startsWith("/")) continue;
      const u = new URL(link, site);
      const embedded = u.pathname.match(
        /\/href=%22https:\/\/kingasterisk\.com(\/[a-z0-9/-]+)%22$/,
      )?.[1];
      const fixed = (embedded || u.pathname)
        .replace(/%22\/?$/, "")
        .replace(/\/?$/, "/");
      if (known.has(fixed) && u.pathname !== fixed) {
        a.attribs.href = fixed + u.search + u.hash;
        p.warnings.push("Normalized internal URL: " + u.pathname);
      }
    }
    p.data.importedHtml = html(doc);
    p.links = nodes(doc, "a")
      .map((a) => a.attribs.href)
      .filter(Boolean);
    for (const link of p.links) {
      if (!link.startsWith("/")) continue;
      const path = link.split(/[?#]/)[0].replace(/\/?$/, "/");
      if (terms.has(path))
        redirects[path] =
          "/blog/?category=" + encodeURIComponent(terms.get(path)!);
      else if (!known.has(path)) unmapped.add(path);
    }
  }
  return {
    posts,
    planned,
    assets,
    errors,
    unmapped: [...unmapped],
    redirects,
    known,
    hash: progress.hash,
  };
}
export async function audit(archive?: string, offline = false) {
  const { posts, planned, assets, errors, unmapped, redirects, known, hash } =
    await prepare();
  await store("assets", assets);
  const { ready, errors: mediaErrors } = await collect(
    assets,
    archive,
    offline,
  );
  const aliases: Record<string, string> = {
    "/contact-us/": "/contact/",
    "/portfolios/multilanguage-custom-theme-french-language/":
      "/portfolio-website/multilanguage-custom-theme-french-language/",
  };
  for (const [path, to] of Object.entries(aliases))
    if (unmapped.includes(path) && known.has(to)) redirects[path] = to;
  const checked: Record<string, number> = {};
  if (offline) {
    const prior = await jsonFile("dry-run").catch(() => null);
    if (prior?.hash === hash) {
      Object.assign(redirects, prior.redirects);
      for (const entry of prior.unmapped) checked[entry.path] = entry.status;
    }
  }
  for (const path of unmapped) {
    if (
      offline ||
      redirects[path] ||
      !/^\/[a-z0-9/-]+\/$/.test(path) ||
      path.startsWith("//")
    )
      continue;
    try {
      const { stdout } = await promisify(execFile)("curl", [
        "-q",
        "-sS",
        "--max-time",
        "12",
        "--retry",
        "1",
        "--head",
        "-o",
        "/dev/null",
        "-w",
        "%{http_code} %{redirect_url}",
        site + path,
      ]);
      const [code, location] = stdout.split(" ");
      checked[path] = Number(code);
      if ([301, 308].includes(+code) && location) {
        const u = new URL(location);
        if (
          u.origin === site &&
          u.pathname !== "/" &&
          known.has(u.pathname) &&
          !u.search &&
          !u.hash
        )
          redirects[path] = u.pathname;
      }
    } catch {
      checked[path] = 0;
    }
  }
  const records = planned.map((p) => {
    const failed = Object.keys(p.media).filter((k) => !ready[k]);
    return {
      id: p.id,
      path: p.path,
      issues: p.issues,
      warnings: p.warnings,
      failed,
      counts: p.counts,
      sourceHash: p.sourceHash,
      planHash: digest(JSON.stringify(p)),
      canonical: p.data.canonical || p.path,
      metaTitle: p.data.seoTitle,
      description: p.data.description,
    };
  });
  const summary = {
    discovered: posts.length,
    parsed: records.length,
    eligible: records.filter((p) => !p.issues.length && !p.failed.length)
      .length,
    duplicateIds: posts.length - new Set(posts.map((p) => p.id)).size,
    categories: new Set(posts.flatMap((p) => p.categories)).size,
    tags: new Set(posts.flatMap((p) => p.tags)).size,
    images: Object.values(assets).filter((x) => x.kind === "image").length,
    videos: Object.values(assets).filter((x) => x.kind === "video").length,
    verifiedFiles: Object.keys(ready).length,
    failedMedia: Object.keys(mediaErrors).length,
    links: planned.reduce((n, p) => n + p.links.length, 0),
    unmappedInternal: unmapped.filter((p) => !redirects[p]).length,
    brokenInternal: Object.values(checked).filter((c) => c === 404 || c === 410)
      .length,
    externalLinksUnchecked: new Set(
      planned.flatMap((p) => p.links.filter((l) => /^https?:/.test(l))),
    ).size,
    metaTitles: records.filter((p) => p.metaTitle).length,
    descriptions: records.filter((p) => p.description).length,
    originalCanonicals: records.filter((p) => p.canonical === p.path).length,
    youtube: planned.reduce(
      (n, p) => n + (p.data.importedHtml.match(/data-youtube=/g) || []).length,
      0,
    ),
  };
  const result = {
    phase: "dry-run",
    hash,
    mediaHash: digest(JSON.stringify(Object.entries(ready).sort())),
    summary,
    errors,
    records,
    redirects,
    unmapped: unmapped
      .filter((p) => !redirects[p])
      .map((path) => ({ path, status: checked[path] ?? null })),
    mediaErrors,
  };
  await store("dry-run", result);
  console.log(summary);
  if (summary.eligible !== posts.length) process.exitCode = 2;
}
