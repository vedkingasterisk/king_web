import { Worker } from "node:worker_threads";
import { stat } from "node:fs/promises";
import { one, rows, tx } from "../core";
import { type Entry, type Input } from "./types";
import { buildIndex } from "./search";

// Every request checks publication state, including unpublishes and rollbacks.
// Never query the staff, submissions, previews or non-live revision tables.
async function revision() {
  const data = await one(`select md5(concat_ws('|',
 (select string_agg(name||':'||live,',' order by name) from sections),
 (select string_agg(path||':'||id||':'||live,',' order by path) from published),
 (select string_agg(l.path||':'||s.source_hash,',' order by l.path) from legacy l join legacy_snapshots s using(path) join paths p using(path) where l.state='verified' and p.kind='legacy'))) as id`);
  return data.id + ":" + (await stat("dist/sora-index.mjs")).mtimeMs;
}
async function snapshot(): Promise<Input> {
  const built = (await stat("dist/sora-index.mjs")).mtime;
  return tx(async (c) => {
    await c.query("set transaction isolation level repeatable read read only");
    const live = await rows(
      "select s.name,h.created,h.data from sections s join section_history h on h.name=s.name and h.version=s.live where s.live>1",
      [],
      c,
    );
    const sections = Object.fromEntries(live.map((s) => [s.name, s.data]));
    const updated = new Date(Math.max(+built, ...live.map((s) => +s.created))).toISOString();
    const articles = await rows(
      `select l.path,l.listing->>'title' title,l.listing->>'excerpt' excerpt,s.body,coalesce(s.modified,l.source_date,s.verified) updated
     from legacy l join paths p using(path) join legacy_snapshots s using(path) where l.state='verified' and p.kind='legacy'`,
      [],
      c,
    );
    const managed = await rows(
      `select p.path,p.data->>'title' title,p.data->>'excerpt' excerpt,s.body,coalesce(p.modified,p.published,s.generated) updated,p.published
     from published p join snapshots s on s.post=p.id and s.version=p.live
     where coalesce(p.data->>'noindex','false')!='true' and coalesce(p.data->>'canonical','') in ('',p.path) order by p.published desc,p.id`,
      [],
      c,
    );
    return {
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
async function load() {
  const workerData = await snapshot();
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
let cache: { key: string; index: ReturnType<typeof load> } | undefined;
export async function library() {
  const key = await revision();
  if (cache?.key !== key) {
    const index = load().catch((error) => {
      if (cache?.index === index) cache = undefined;
      throw error;
    });
    cache = { key, index };
  }
  const result = await cache.index;
  if (cache?.key !== key || key !== (await revision())) throw Error("Publication changed");
  return result;
}
