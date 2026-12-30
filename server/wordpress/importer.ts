import { article } from "../contract";
import { render, mediaIds } from "../render";
import { rewriteAssets, nodes, parse, plain } from "./html";
import { prepare } from "./audit";
import { digest, jsonFile, store, root } from "./discover";
import { readFile } from "node:fs/promises";
import type { Asset } from "./plan";

export type Query = {
  query: (sql: string, params?: any[]) => Promise<{ rows: any[] }>;
};
export type Database = Query & {
  transaction: <T>(fn: (tx: Query) => Promise<T>) => Promise<T>;
};
type Media = { id: string; files: any[]; alt: string; mime: string };
export type Storage = {
  stage: (
    key: string,
    asset: Asset,
    bytes: Buffer,
    mime: string,
  ) => Promise<Media>;
  release: (assets: Record<string, Media>) => Promise<void>;
};
const one = async (db: Query, sql: string, args: any[] = []) =>
  (await db.query(sql, args)).rows[0];
const error = (e: unknown) =>
  e instanceof Error ? e.message.slice(0, 200) : "Import failed";
export async function migrate(
  db: Database,
  storage: Storage,
  target: { origin: string; cdn: string },
  batch = 20,
) {
  const { posts, planned, assets, errors, hash } = await prepare();
  const dry = await jsonFile("dry-run");
  const checks = await jsonFile("media-checks");
  if (
    !Number.isSafeInteger(batch) ||
    batch < 1 ||
    batch > 100 ||
    dry.hash !== hash ||
    dry.phase !== "dry-run" ||
    dry.mediaHash !==
      digest(JSON.stringify(Object.entries(checks.ready).sort())) ||
    planned.length !== dry.records.length ||
    planned.some(
      (p, i) => dry.records[i].planHash !== digest(JSON.stringify(p)),
    ) ||
    errors.length
  )
    throw Error(
      "Unverified or incomplete source. Re-run discovery and dry run.",
    );
  const byId = new Map(posts.map((p) => [p.id, p]));
  const staged = new Map<string, Media>(),
    failed: Record<string, string> = {};
  const records: {
    id: number;
    path: string;
    status: string;
    reason?: string;
  }[] = [];
  for (const [key, asset] of Object.entries(assets)) {
    const check = checks.ready[key];
    if (!check) {
      failed[key] = checks.errors[key] || "Unchecked";
      continue;
    }
    try {
      const bytes = await readFile(root + "/files/" + key);
      if (check.checksum !== digest(bytes)) throw Error("Source bytes changed");
      staged.set(key, await storage.stage(key, asset, bytes, check.mime));
    } catch (e) {
      failed[key] = error(e);
    }
  }
  for (let i = 0; i < planned.length; i += batch) {
    for (const item of planned.slice(i, i + batch)) {
      const { id, path, sourceHash, cover } = item,
        source = byId.get(id);
      const issues = [
        ...item.issues,
        ...Object.keys(item.media)
          .filter((k) => !staged.has(k))
          .map((k) => "Media unavailable " + k),
      ];
      try {
        const status = await db.transaction(async (c) => {
          const prior = await one(
            c,
            "select * from wordpress_imports where wp_id=$1 for update",
            [id],
          );
          if (prior && prior.source_hash !== sourceHash)
            throw Error("WordPress source changed. Compare before replacing.");
          if (prior?.post) return "duplicate";
          if (issues.length) {
            if(prior)await c.query("update wordpress_imports set issues=$2,updated=now() where wp_id=$1 and state='review' and source_hash=$3",[id,issues,sourceHash]);
            else await c.query(
              "insert into wordpress_imports(wp_id,path,source_hash,source,state,issues) values($1,$2,$3,$4,'review',$5)",
              [
                id,
                path,
                sourceHash,
                JSON.stringify(source),
                JSON.stringify(issues),
              ],
            );
            return "review";
          }
          const existing = await one(
            c,
            "select p.kind,p.post,l.wp_id,l.body,l.state from paths p left join legacy l using(path) where p.path=$1 for update of p",
            [path],
          );
          if (existing) {
            if (
              existing.post ||
              existing.kind !== "legacy" ||
              Number(existing.wp_id) !== id ||
              existing.state === "verified"
            )
              throw Error(
                "Existing path or verified legacy article requires comparison",
              );
            const { cleanWP, normalizeWP } = await import("../import");
            if (existing.body !== cleanWP(normalizeWP(source.content.rendered)))
              throw Error("Existing legacy body differs");
          }
          const content = rewriteAssets(
            item.data.importedHtml,
            (k) => "/wp-media/" + staged.get(k)!.id,
          );
          const a = article.parse({
            ...item.data,
            importedHtml: content,
            cover: cover ? staged.get(cover)!.id : "",
          });
          const selected = Object.fromEntries(
            Object.keys(item.media).map((k) => {
              const m = staged.get(k)!;
              return [m.id, m];
            }),
          );
          const published = new Date(source.date_gmt + "Z"),
            modified = new Date(source.modified_gmt + "Z");
          const output = render(
            a,
            selected,
            false,
            published,
            modified,
            source.date.slice(0, 10),
            target,
          );
          const dom = parse(output.html);
          if (
            !plain(output.html).includes(plain(content)) ||
            [
              ...nodes(dom, "img"),
              ...nodes(dom, "video"),
              ...nodes(dom, "source"),
            ].some(
              (e) =>
                e.attribs.src && !e.attribs.src.startsWith(target.cdn + "/"),
            )
          )
            throw Error("Rendered content or media mismatch");
          const post=crypto.randomUUID();
          await c.query("insert into posts(id,version,published,modified,updated) values($3,1,$1,$2,$2)",[published,modified,post]);
          if (existing)
            await c.query(
              "update paths set post=$2,kind='article' where path=$1",
              [path, post],
            );
          else
            await c.query(
              "insert into paths(path,post,kind) values($1,$2,'article')",
              [path, post],
            );
          await c.query(
            "insert into revisions(post,version,data,created) values($1,1,$2,$3)",
            [post, JSON.stringify(a), modified],
          );
          await c.query(
            "insert into media_refs select item,$2,1 from json_table($1,'$[*]' columns(item char(36) path '$')) j",
            [mediaIds(a), post],
          );
          const terms = [
            ["author", a.author],
            ["category", a.category],
            ...(a.additionalCategories || []).map((t) => ["category", t]),
            ...a.tags.map((t) => ["tag", t]),
          ];
          for (const [kind, name] of terms)
            if (name) {
              await c.query(
                "insert into terms(kind,name) values($1,$2) /* deduplicate */",
                [kind, name],
              );
              await c.query(
                "insert into post_terms select $1,1,id from terms where kind=$2 and name=$3 /* deduplicate */",
                [post, kind, name],
              );
            }
          await c.query(
            "insert into snapshots(post,version,head,body) values($1,1,$2,$3)",
            [post, output.head, output.html],
          );
          if (prior)
            await c.query(
              "update wordpress_imports set post=$2,state='imported',issues='[]',updated=now() where wp_id=$1",
              [id, post],
            );
          else
            await c.query(
              "insert into wordpress_imports(wp_id,path,source_hash,source,post,state) values($1,$2,$3,$4,$5,'imported')",
              [id, path, sourceHash, JSON.stringify(source), post],
            );
          await storage.release(selected);
          await c.query(
            "update posts set live=1,status='published' where id=$1",
            [post],
          );
          return "imported";
        });
        records.push({
          id,
          path,
          status,
          reason: issues.join(", ") || undefined,
        });
      } catch (e) {
        records.push({ id, path, status: "failed", reason: error(e) });
      }
    }
    await store("import-progress", {
      hash,
      processed: records.length,
      total: planned.length,
      records,
    });
    console.log("Processed", records.length, "of", planned.length);
  }
  for (const [path, destination] of Object.entries<string>(dry.redirects)) {
    if (
      !/^\/[a-z0-9/-]+\/$/.test(path) ||
      !/^\/(?!\/)[a-z0-9/?=%&+._-]+$/i.test(destination) ||
      destination === path
    )
      continue;
    if (
      !destination.startsWith("/blog/?category=") &&
      !(await one(
        db,
        "select 1 from paths where path=$1 and kind in ('static','article')",
        [destination],
      ))
    )
      continue;
    await db.query(
      "insert into wordpress_redirects(path,destination) select $1,$2 where not exists(select 1 from paths where path=$1) /* deduplicate */",
      [path, destination],
    );
  }
  const summary = {
    discovered: posts.length,
    imported: records.filter((r) => r.status === "imported").length,
    duplicates: records.filter((r) => r.status === "duplicate").length,
    review: records.filter((r) => r.status === "review").length,
    failed: records.filter((r) => r.status === "failed").length,
    images: [...staged.values()].filter((m) => m.mime.startsWith("image/"))
      .length,
    videos: [...staged.values()].filter((m) => m.mime === "video/mp4").length,
    ...(await one(
      db,
      `select count(case when kind='category' then 1 end) categories,count(case when kind='tag' then 1 end) tags,
 (select count(*) from wordpress_redirects) redirects from terms`,
    )),
  };
  return { summary, records, failed };
}
