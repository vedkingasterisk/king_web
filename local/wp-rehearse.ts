// A separate MySQL database for the previously in-memory WordPress rehearsal only.
import {pool,tx} from "../server/runtime";
import {
  readFile,
  mkdir,
  writeFile,
  stat,
  copyFile,
} from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import ffmpeg from "@ffmpeg-installer/ffmpeg";
import sharp from "sharp";
import assert from "node:assert/strict";
import { migrate, type Storage } from "../server/wordpress/importer";

import { root, store, digest } from "../server/wordpress/discover";
import { browse, related } from "../server/blog";
import { catalogStatus } from "../server/wordpress/catalog";
import { routes } from "../server/import";
import { parse, nodes, plain } from "../server/wordpress/html";

assert.equal(process.env.MYSQL_DATABASE,"ka_preview");
assert.equal(process.env.MYSQL_REHEARSAL,"1");
assert.equal(process.env.NODE_ENV,"development");
const db={query:pool.query,transaction:tx};
const target = { origin: "https://kingasterisk.com", cdn: "/wp-preview-media" };
const published = new Set<string>();
const storage: Storage = {
  async stage(key, asset, bytes, mime) {
    const checksum = digest(bytes);
    const path = root + "/variants/" + key;
    // Derive a stable UUID from the source URL solely for repeatable test object keys.
    const id =
      key.slice(0, 8) +
      "-" +
      key.slice(8, 12) +
      "-4" +
      key.slice(13, 16) +
      "-a" +
      key.slice(17, 20) +
      "-" +
      key.slice(20, 32);
    const prior = (await db.query("select * from media where id=$1", [id]))
      .rows[0];
    if (prior) {
      assert.equal(prior.checksum, checksum);
      const files=(await db.query("select * from variants where media=$1",[id])).rows;
      assert.equal(files.length,asset.kind==="video"?2:1);
      for(const f of files){
       assert.equal(f.bytes,(await stat(path+"/"+f.key.split("/")[1])).size);
       published.add(target.cdn+"/"+f.key);
      }
      return {...prior,files};
    }
    await mkdir(path, { recursive: true, mode: 0o700 });
    const files: any[] = [];
    const file = async (
      name: string,
      mime: string,
      width: number,
      height: number,
    ) => {
      files.push({
        media: id,
        version: 1,
        key: id + "/" + name,
        width,
        height,
        mime,
        bytes: (await stat(path + "/" + name)).size,
      });
    };
    const video = asset.kind === "video";
    const original = root + "/files/" + key;
    const variant = path + "/1-image.webp";
    const previous = await readFile(path + "/checksum", "utf8").catch(() => "");
    if (previous !== checksum) {
      if (video) {
        await promisify(execFile)(ffmpeg.path, [
          "-nostdin",
          "-loglevel",
          "error",
          "-y",
          "-protocol_whitelist",
          "file",
          "-f",
          "mov",
          "-i",
          original,
          "-frames:v",
          "1",
          path + "/poster.jpg",
        ]);
        await copyFile(original, path + "/1-stream.mp4");
      }
      await sharp(video ? path + "/poster.jpg" : bytes)
        .rotate()
        .resize({ width: 1920, withoutEnlargement: true })
        .webp({ quality: 90 })
        .toFile(variant);
      await writeFile(path + "/checksum", checksum);
    }
    const { width, height } = await sharp(variant).metadata();
    await file("1-image.webp", "image/webp", width, height);
    if (video) await file("1-stream.mp4", "video/mp4", width, height);
    const alt = asset.alt || "";
    await db.query(
      "insert into media(id,source,name,bytes,mime,alt,checksum,state) values($1,$2,$3,$4,$5,$6,$7,'ready')",
      [id, asset.url, key, bytes.length, mime, alt, checksum],
    );
    for (const v of files)
      await db.query("insert into variants values($1,1,$2,$3,$4,$5,$6)", [
        id,
        v.key,
        width,
        height,
        v.bytes,
        v.mime,
      ]);
    return { id, files, mime, alt };
  },
  async release(assets) {
    for (const m of Object.values(assets))
      for (const f of m.files) published.add(target.cdn + "/" + f.key);
  },
};
try {
  for(const path of routes)
    await db.query("insert into paths(path,kind) values($1,'static') /* deduplicate */",[path]);
  const result = await migrate(db, storage, target);
  console.log(result.summary);
  const records = await db.query(
    "select w.wp_id,w.source,p.data,p.published,p.modified,p.path,s.head,s.body from wordpress_imports w join published p on p.id=w.post join snapshots s on s.post=p.id and s.version=p.live",
  );
  const aliases = await db.query(
    "select path,destination from wordpress_redirects",
  );
  const publicPaths = new Set([
    ...routes,
    ...records.rows.map((row) => row.path),
    ...aliases.rows.map((row) => row.path),
  ]);
  const missing = new Map<string, Set<string>>();
  const checks: Record<string, number> = {
    verified: 0,
    urls: 0,
    metadata: 0,
    dates: 0,
    assets: 0,
    unresolved: 0,
  };

  for (const r of records.rows) {
    const wp = r.source;
    assert.equal(r.path, new URL(wp.link).pathname);
    assert.equal(r.data.title, plain(wp.title.rendered));
    assert.equal(
      r.data.author,
      wp._embedded?.author?.[0]?.name || wp.yoast_head_json.author,
    );
    assert.equal(+r.published, +new Date(wp.date_gmt + "Z"));
    assert.equal(+r.modified, +new Date(wp.modified_gmt + "Z"));
    checks.dates++;
    const head = parse(r.head),
      body = parse(r.body);
    assert.equal(
      nodes(head, "link").find((n) => n.attribs.rel === "canonical")?.attribs
        .href,
      wp.yoast_head_json.canonical,
    );
    checks.urls++;
    assert.equal(
      plain(
        nodes(head, "title")[0]
          .children.map((n) => ("data" in n ? n.data : ""))
          .join(""),
      ),
      plain(wp.yoast_head_json.title),
    );
    assert.equal(
      nodes(head, "meta").find((n) => n.attribs.name === "description")?.attribs
        .content,
      wp.yoast_head_json.description.trim(),
    );
    assert(r.head.includes("BlogPosting"));
    checks.metadata++;
    assert(!nodes(body, "script").length && !nodes(body, "iframe").length);
    for (const tag of ["img", "video", "source"])
      for (const node of nodes(body, tag)) {
        assert(published.has(node.attribs.src));
        checks.assets++;
      }
    for (const a of nodes(body, "a")) {
      const href = a.attribs.href;
      if (!href?.startsWith("/")) continue;
      const path = href.split(/[?#]/)[0].replace(/\/?$/, "/");
      if (!publicPaths.has(path)) {
        if (!missing.has(path)) missing.set(path, new Set());
        missing.get(path)!.add(r.path);
      }
    }
    checks.verified++;
  }
  checks.unresolved = missing.size;
  await store(
    "link-review",
    Object.fromEntries([...missing].map(([path, from]) => [path, [...from]])),
  );
  const first = await browse(db, target.cdn, 1);
  assert.equal(first.total, records.rows.length);
  assert.equal(first.categories.length, result.summary.categories);
  assert.equal(first.posts.length, 6);
  const last = await browse(db, target.cdn, first.pages);
  assert.equal(last.start + last.posts.length, first.available);
  assert(
    !last.posts.some((p: any) => first.posts.some((f: any) => p.url === f.url)),
  );
  const filtered = await browse(db, target.cdn, 1, "", first.categories[0]);
  assert(filtered.total > 0 && filtered.total < first.total);
  const search = await browse(db, target.cdn, 1, "VICIdial agent");
  assert(search.total > 0 && search.total < first.total);
  const current = (
    await db.query(
      "select id,path from published order by published desc limit 1",
    )
  ).rows[0];
  const suggestions = await related(db, current.id);
  assert(
    suggestions.length > 0 && suggestions.every((p) => p.path !== current.path),
  );
  const status = await catalogStatus(db, target.origin, target.cdn);
  assert.equal(status.pending, result.summary.review);
  console.log(
    "Search, categories, pagination, related and launch checks passed",
  );
  assert.equal(checks.verified, result.summary.imported+result.summary.duplicates);
  assert.equal(result.summary.failed, 0);
  const serve = process.argv.includes("--preview");
  if (serve || process.argv.includes("--browser") || process.argv.includes("--index")) {
    const { app, library } = await (
      await import("./wp-preview")
    ).preview(db, target.cdn, published);
    try {
      const index = await library();
      const blogPages = new Set(
        index.entries
          .filter((e) => e.url.startsWith("/blog/") && e.kind === "overview")
          .map((e) => e.url),
      );
      assert.equal(blogPages.size, first.pages);
      const articles = new Set(
        index.entries.filter((e) => e.kind === "article").map((e) => e.url),
      );
      const indexable = records.rows.filter(
        (r) =>
          !r.data.noindex && (!r.data.canonical || r.data.canonical === r.path),
      );
      assert.deepEqual(articles, new Set(indexable.map((r) => r.path)));
      const held = result.records.filter((r) => r.status === "review");
      for (const item of held) {
        assert(!articles.has(item.path));
        assert.equal(
          (await app.inject({ url: item.path, headers: { host: "127.0.0.1" } }))
            .statusCode,
          404,
        );
      }
      checks.soraArticles = articles.size;
      checks.soraPages = blogPages.size;
      checks.heldExcluded = held.length;
      console.log(
        "Sora indexed",
        articles.size,
        "articles and",
        blogPages.size,
        "archive pages. Held paths excluded.",
      );
      if (process.argv.includes("--browser"))
        await (await import("./wp-browser")).checkBrowser(app);
      if (serve) {
        const base = await app.listen({ host: "127.0.0.1", port: 5193 });
        console.log("MySQL WordPress preview", base + "/blog/");
        await new Promise<void>((done) => {
          process.once("SIGINT", done);
          process.once("SIGTERM", done);
        });
      }
    } finally {
      await app.close();
    }
  }
  if (!serve) {
    const replay = await migrate(db, storage, target);
    const ledger = (await db.query("select * from wordpress_imports")).rows
      .length;
    console.log("Verified", checks, "Replay", replay.summary);
    await store("rehearsal", {
      ...result,
      checks,
      replay: replay.summary,
      ledger,
    });
    assert.equal(ledger, result.summary.discovered);
    assert.equal(replay.summary.duplicates, checks.verified);
    assert.equal(replay.summary.imported, 0);

    if (result.summary.review) process.exitCode = 2;
  }
} finally {
  await pool.end();
}
