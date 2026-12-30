import { pool, rows, origin, env } from "../server/core";
import assert from "node:assert/strict";
import { readdir, writeFile, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { createLibrary } from "../server/sora/library";
import { tx } from "../server/core";
assert.equal(env.MYSQL_REHEARSAL, "1");
assert(["ka_app", "ka_current"].includes(env.MYSQL_DATABASE!));
const pages = (await readdir("dist", { recursive: true }))
  .filter((p) => p.endsWith("index.html"))
  .map((p) => "/" + p.slice(0, -10));
const legacy = await rows("select path,state from legacy order by position");
const results: Record<string, any> = {};
try {
  const check = async (path: string, status: number) => {
    const response = await fetch(new URL(path, origin), { redirect: "manual" });
    const body = await response.text();
    const redirect = response.headers.get("location");
    results[path] = {
      status: response.status,
      expected: status,
      ok:
        status === response.status &&
        (status === 302 ? redirect === "https://kingasterisk.com" + path : body.length > 0),
    };
  };
  const all = new Map(
    [...pages, "/", "/admin/", "/seo/", "/sitemap.xml", "/api/v1/health", "/api/v1/blog", "/feed.xml"].map(
      (path) => [path, 200],
    ),
  );
  for (const { path, state } of legacy) all.set(path, state === "verified" ? 200 : 302);
  const pending = Array.from(all);
  for (let i = 0; i < pending.length; i += 4)
    await Promise.all(pending.slice(i, i + 4).map(([path, status]) => check(path, status)));
  const failed = Object.entries(results).filter(([, r]) => !r.ok);
  const s = await fetch(origin + "/api/v1/sora", {
    method: "POST",
    headers: { "x-king": "1", origin, "content-type": "application/json" },
    body: JSON.stringify({ message: "How can I request a demo?", path: "/" }),
  });
  const answer = JSON.parse((await s.text()).trim().split("\n").at(-1)!);
  const index = await createLibrary({ query: pool.query, transaction: tx })();
  const media = await rows(
    "select v.key,v.bytes, d.id from variants v left join deliveries d on d.media=v.media",
  );
  let absent = 0,
    publicMissing = 0;
  for (const row of media) {
    for (const bucket of row.id ? ["king-public", "king-private"] : ["king-private"]) {
      const file = resolve(env.LAB_OBJECTS!, bucket, row.key + "._S3rver_object");
      assert(file.startsWith(env.LAB_OBJECTS! + "/"));
      if ((await stat(file).catch(() => null))?.size !== Number(row.bytes)) {
        if (bucket === "king-private") absent++;
        else publicMissing++;
      }
    }
  }
  const summary = {
    built: pages.length,
    legacy: legacy.length,
    checked: all.size,
    local: Object.values(results).filter((r) => r.status === 200).length,
    redirects: Object.values(results).filter((r) => r.status === 302).length,
    failed: failed.length,
    soraStatus: s.status,
    soraSources: answer.sources.length,
    entries: index.entries.length,
    variants: media.length,
    absent,
    publicMissing,
  };
  console.log(summary, failed.slice(0, 7));
  await writeFile(
    resolve(env.MIGRATION_ROOT || env.M!, "reports/pages.json"),
    JSON.stringify({ summary, results }, null, 2),
    { mode: 0o600 },
  );
  assert(!failed.length && answer.sources.length > 0 && s.status === 200 && !absent && !publicMissing);
} finally {
  await pool.end();
}
