import { writeFile } from "node:fs/promises";
import { root, jsonFile, site, store } from "./discover";
import { plain } from "./html";
import type { migrate } from "./importer";

export async function report(
  run: Awaited<ReturnType<typeof migrate>>,
  checks: Record<string, number>,
  replay: Record<string, number>,
) {
  const dry = await jsonFile("dry-run"),
    assets = await jsonFile("assets");
  const posts = new Map<number, any>(
    (await jsonFile("posts")).map((p: any) => [p.id, p]),
  );
  const held = run.records.filter((r) => r.status === "review");
  const failures = run.records.filter((r) => r.status === "failed");
  const missing = dry.records
    .filter((p: any) => p.failed.length)
    .map((r: any) => ({
      id: r.id,
      path: r.path,
      files: r.failed.map((key: string) => ({
        key,
        host: new URL(assets[key].url).hostname,
        alt: assets[key].alt,
        reason: dry.mediaErrors[key],
      })),
    }));
  await store("missing-media", missing);
  const safe = (s: string) => s.replace(/[<>()\[\]*|]/g, " ");
  const detail = held.map((r) => {
    const p = posts.get(r.id);
    const count = missing.find((m: any) => m.id === r.id)?.files.length || 0;
    return (
      "| " +
      r.id +
      " | [" +
      safe(plain(p.title.rendered)) +
      "](" +
      p.link +
      ") | " +
      count +
      " |"
    );
  });
  const s = run.summary,
    d = dry.summary;
  const lines = [
    "# KingAsterisk WordPress migration rehearsal",
    "",
    "The [WordPress REST API](" +
      site +
      "/wp-json/wp/v2/posts) was checked twice for IDs, URLs and modification times. The source and live database were unchanged. PostgreSQL ran in memory and closed after verification. Media copies are private rehearsal files. No production bucket was used.",
    "",
    "| Check | Result |",
    "|---|---:|",
    ...Object.entries({
      "Published posts discovered": s.discovered,
      "Source duplicate IDs": d.duplicateIds,
      "Imported and rendered": s.imported,
      "Held for review": s.review,
      "Unexpected import failures": s.failed,
      "Unchanged IDs skipped on replay": replay.duplicates,
      "New copies on replay": replay.imported,
      "Unique source images": d.images,
      "Images staged": s.images,
      "Videos staged": s.videos,
      "Failed media downloads": d.failedMedia,
      "Supported YouTube embeds in source": d.youtube,
      "Categories imported": s.categories,
      "Tags imported": s.tags,
      "Verified original paths": checks.urls,
      "Verified publication and modification dates": checks.dates,
      "Verified title, description and schema": checks.metadata,
      ...(checks.soraArticles !== undefined
        ? {
            "Articles indexed by Sora": checks.soraArticles,
            "Archive pages indexed by Sora": checks.soraPages,
            "Held URLs excluded from Sora and verified unavailable in preview":
              checks.heldExcluded,
          }
        : {}),
      "301 aliases recorded": s.redirects,
      "Unresolved internal destinations in rendered posts, including held targets":
        checks.unresolved,
      "Internal destinations requiring mapping": d.unmappedInternal,
      "Source internal links returning HTTP 404 or 410": d.brokenInternal,
      "Unique external links not tested": d.externalLinksUnchecked,
    }).map(([label, n]) => "| " + label + " | " + n + " |"),
    "",
    "All " +
      d.originalCanonicals +
      " source canonical paths were captured. Checks cover the rendered imports only. Held articles are excluded from publication and search. The old server may still return a successful response or redirect for links the new site cannot resolve.",
    "",
    "## Articles awaiting review",
    "",
    "| WordPress ID | Original article | Missing files |",
    "|---|---|---:|",
    ...detail,
    ...failures.map((f) => "- " + f.id + " " + safe(f.reason || "")),
    "",
    "## Internal links without a matching destination",
    "",
    "| Source path | Old host response |",
    "|---|---:|",
    ...dry.unmapped.map(
      (v: any) =>
        "| " + safe(v.path) + " | " + (v.status || "Unchecked") + " |",
    ),
    "",
    "## Evidence",
    "",
    "The private workspace contains [the complete ledger](rehearsal.json), [source comparison](dry-run.json), [missing media by article](missing-media.json) and [unresolved links by source](link-review.json). Each missing file has a SHA-256 URL key. Match it to the private assets.json manifest without publishing the source URL parameters.",
    "",
    "Production remains blocked until missing images, unresolved destinations and deployment checks are reviewed.",
  ];
  await writeFile(root + "/REPORT.md", lines.join("\n") + "\n", {
    mode: 0o600,
  });
}
