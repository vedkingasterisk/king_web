import {createHash} from "node:crypto";
import { Worker } from "node:worker_threads";
import { stat } from "node:fs/promises";
import type { Database } from "../wordpress/importer";
import { type Entry, type Input } from "./types";
import { buildIndex } from "./search";

// Every request checks publication state, including unpublishes and rollbacks.
// Never query the staff, submissions, previews or non-live revision tables.
const migrated = "exists(select 1 from wordpress_imports where state='imported')";
async function revision(db: Database) {
  const hash=createHash("sha256");
  for(const query of [
   "select "+migrated+" as imported",
   "select name,live from sections order by name",
   "select path,id,live from published order by path",
   "select l.path,s.source_hash from legacy l join legacy_snapshots s using(path) join paths p using(path) where l.state='verified' and p.kind='legacy' order by l.path"
  ])hash.update(JSON.stringify((await db.query(query)).rows));
  const data={id:hash.digest("hex")};
  return data.id + ":" + (await stat("dist/sora-index.mjs")).mtimeMs;
}
async function snapshot(db: Database): Promise<Input> {
  const built = (await stat("dist/sora-index.mjs")).mtime;
  return db.transaction(async (c) => {

    const {
      rows: [catalog],
    } = await c.query(`select ${migrated} as imported`);
    const rows = async (sql: string) => (await c.query(sql)).rows;
    const live = await rows(
      "select s.name,h.created,h.data from sections s join section_history h on h.name=s.name and h.version=s.live where s.live>1",
    );
    const sections = Object.fromEntries(live.map((s) => [s.name, s.data]));
    const updated = new Date(Math.max(+built, ...live.map((s) => +s.created))).toISOString();
    const articles = catalog.imported
      ? []
      : await rows(
          `select l.path,json_unquote(json_extract(l.listing,'$.title')) title,json_unquote(json_extract(l.listing,'$.excerpt')) excerpt,s.body,coalesce(s.modified,l.source_date,s.verified) updated
     from legacy l join paths p using(path) join legacy_snapshots s using(path) where l.state='verified' and p.kind='legacy'`,
        );
    const managed = await rows(
      `select p.path,json_unquote(json_extract(p.data,'$.title')) title,json_unquote(json_extract(p.data,'$.excerpt')) excerpt,s.body,coalesce(p.modified,p.published,s.generated) updated,p.published
     from published p join snapshots s on s.post=p.id and s.version=p.live
     where coalesce(json_unquote(json_extract(p.data,'$.noindex')),'false')!='true' and coalesce(json_unquote(json_extract(p.data,'$.canonical')),'') in ('',p.path) order by p.published desc,p.id`,
    );
    return {
      databaseBlog: catalog.imported,
      updated,
      sections,
      posts: managed.map((a) => ({
        title: a.title,
        excerpt: a.excerpt,
        url: a.path,
        date: a.published.toISOString().slice(0, 10),
      })),
      articles: [...managed, ...articles].map((a) => ({ ...a, updated: a.updated.toISOString() })),
    };
  });
}
async function load(db: Database) {
  const workerData = await snapshot(db);
  if (workerData.sections.websiteGuide?.enabled === false) return buildIndex([]);
  const data = await new Promise<Entry[]>((resolve, reject) => {
    const worker = new Worker("./dist/sora-index.mjs", {
      workerData,
      execArgv: [],
      env: { NODE_ENV: "production" },
    });
    const timer = setTimeout(() => {
      void worker.terminate();
      reject(Error("Index timed out"));
    }, 30000);
    worker.once("message", resolve);
    worker.once("error", reject);
    worker.once("exit", (code) => {
      clearTimeout(timer);
      if (code) reject(Error("Index unavailable"));
    });
  });
  return buildIndex(data);
}
export function createLibrary(db: Database) {
  let cache: { key: string; index: ReturnType<typeof load> } | undefined;
  return async function library() {
    const key = await revision(db);
    if (cache?.key !== key) {
      const index = load(db).catch((error) => {
        if (cache?.index === index) cache = undefined;
        throw error;
      });
      cache = { key, index };
    }
    const result = await cache.index;
    if (cache?.key !== key || key !== (await revision(db))) throw Error("Publication changed");
    return result;
  };
}
