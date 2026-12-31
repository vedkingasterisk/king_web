import {randomUUID} from "node:crypto";
import type { FastifyInstance } from "fastify";
import {
  pool,
  one,
  rows,
  hash,
  secret,
  tx,
  check,
  can,
  log,
  enqueue,
  type Client,
  type Actor,
} from "./core";
import { cleanArticle } from "./wordpress/html";
import { guard } from "./security";
import { article, move, preflight, term, type Article } from "./contract";
import { render, mediaIds } from "./render";
import { assetsFor, release } from "./media";
import { z } from "zod";
const postJoin =
  " from posts p join revisions r on r.post=p.id and r.version=p.version left join paths a on a.post=p.id and a.kind='article'";
const select = "select p.*,r.data,a.path as public_path" + postJoin;
async function lock(c: Client, id: string, version: number) {
  const p = await one(select + " where p.id=$1 for update of p", [id], c);
  check(p, "Unknown post", 404);
  check(
    p.version === version,
    "A newer revision exists. Copy your edits before reloading.",
    409,
  );
  return p;
}
export function safePath(path: string) {
  check(
    !/^\/(?:seo|admin|api|preview|assets|documents|images|videos|services|solutions|wp-admin|wp-content|wp-json|blog\/page)(?:\/|$)/.test(
      path,
    ),
    "Reserved path",
  );
}
async function save(c: Client, u: Actor, id: string, p: any, a: Article) {
  safePath(a.path);
  if(a.importedHtml!==undefined) {
    if(p.data?.importedHtml===undefined){
      const source=await one("select 1 from revisions where json_unquote(json_extract(data,'$.importedHtml'))=$1 limit 1",[a.importedHtml],c);
      check(source,"Use a migrated revision as the source of an HTML copy");
    }
    a.importedHtml=cleanArticle(a.importedHtml);
  }
  if (!/^\/blog\/[a-z0-9-]+\/$/.test(a.path) && a.path !== p.data?.path)
    can(u, "admin");
  const ids = mediaIds(a);
  render(a);
  if (ids.length)
    await c.query("select id from media where id in (select item from json_table($1,'$[*]' columns(item char(36) path '$')) j) for share", [ids]);
  const assets = await assetsFor(ids, c);
  check(
    ids.every((id) => assets[id]),
    "Wait until media is ready",
  );
  render(a, assets, true);
  for (const id of [a.cover, a.socialImage].filter(Boolean))
    check(
      assets[id]?.mime.startsWith("image/"),
      "Choose an image for the cover and social card",
    );
  const version = p.version + 1;
  await c.query(
    "insert into paths(path,post,kind) values($1,$2,'reserved') /* deduplicate */",
    [a.path, id],
  );
  check(
    await one("select 1 from paths where path=$1 and post=$2", [a.path, id], c),
    "URL is already taken",
    409,
  );
  await c.query(
    "delete from paths where post=$1 and kind='reserved' and path<>$2",
    [id, a.path],
  );
  await c.query(
    "insert into revisions(post,version,editor,data) values($1,$2,$3,$4)",
    [id, version, u.id, a],
  );
  await c.query(
    "update posts set version=$2,status='draft',scheduled=null,due=null,updated=now() where id=$1",
    [id, version],
  );
  await c.query("insert into media_refs select item,$2,$3 from json_table($1,'$[*]' columns(item char(36) path '$')) j", [
    ids,
    id,
    version,
  ]);
  for (const [kind, name] of [
    ["author", a.author],
    ["category", a.category],
    ...(a.additionalCategories || []).map(t=>["category",t]),
    ...a.tags.map((t) => ["tag", t]),
  ])
    if (name) {
      await c.query(
        "insert into terms(kind,name) values($1,$2) /* deduplicate */",
        [kind, name],
      );
      await c.query(
        "insert into post_terms select $1,$2,id from terms where kind=$3 and name=$4 /* deduplicate */",
        [id, version, kind, name],
      );
    }
  await log(c, u.id, "save v" + version, id);
  return { id, version, status: "draft" };
}
async function validate(c: Client, a: Article) {
  check(
    !(await one(
      "select id from published where lower(json_unquote(json_extract(data,'$.title')))=lower($1) and id<>(select post from paths where path=$2)",
      [a.title, a.path],
      c,
    )),
    "A published post already has this title",
  );
  const { errors } = preflight(a);
  check(!errors.length, errors.join(". "));
  const ids = mediaIds(a),
    assets = await assetsFor(ids, c);
  check(
    ids.every((id) => assets[id] && assets[id].alt.trim()),
    "Every asset needs alternative text",
  );
  if (a.canonical && a.canonical !== a.path)
    check(
      await one(
        "select 1 from paths where path=$1 and kind in ('article','static') and (kind='static' or post in (select id from published))",
        [a.canonical],
        c,
      ),
      "Canonical URL must be public",
    );
  render(a, assets);
  return assets;
}
export async function publish(c: Client, p: any, actor: string) {
  const a = article.parse(p.data),
    assets = await validate(c, a);
  await release(assets);
  await c.query(
    "update paths set kind='redirect' where post=$1 and kind='article'",
    [p.id],
  );
  check(
    (
      await c.query(
        "update paths set kind='article' where post=$1 and path=$2",
        [p.id, a.path],
      )
    ).rowCount,
    "URL unavailable",
  );
  await c.query(
    "update posts set live=version,scheduled=null,due=null,status='published',published=coalesce(published,now()),modified=now(),updated=now() where id=$1",
    [p.id],
  );
  const times = await one(
    "select published,modified from posts where id=$1",
    [p.id],
    c,
  );
  const snapshot = render(a, assets, false, times.published, times.modified);
  await c.query(
    "insert into snapshots(post,version,head,body) values($1,$2,$3,$4) /* deduplicate */",
    [p.id, p.version, snapshot.head, snapshot.html],
  );
  await log(c, actor, "publish v" + p.version, p.id);
  await enqueue(c, "invalidate", { id: p.id });
}
export async function scheduled({
  id,
  version,
  actor,
}: {
  id: string;
  version: number;
  actor: string;
}) {
  await tx(async (c) => {
    const p = await one(
      select +
        " where p.id=$1 and scheduled=$2 and due<=now() and status='scheduled' for update of p",
      [id, version],
      c,
    );
    if (p) await publish(c, p, actor);
  });
}
const routeId = (req: any) => z.uuid().parse(req.params.id);
export function postRoutes(app: FastifyInstance) {
  app.get("/api/v1/posts", async (req) => {
    await guard(req);
    const {view, id} = req.query as Record<string, string>;
    if (view === "detail") {
      const post = await one(select + " where p.id=$1", [z.uuid().parse(id)]);
      check(post, "Article no longer exists", 404);
      return post;
    }
    // Only the selected editor needs a full body. Keep the original API for
    // validation, which reads the complete document, and for older clients.
    const projection = view === "write"
      ? "case when p.id=$1 then r.data else json_object('title',json_unquote(json_extract(r.data,'$.title')),'seoTitle',json_unquote(json_extract(r.data,'$.seoTitle'))) end"
      : "json_remove(r.data,'$.importedHtml','$.blocks','$.doc','$.theme')";
    const query = view === "summary" || view === "write"
      ? "select p.*,a.path public_path," + projection + " data" + postJoin
      : select;
    const posts = await rows(query + " order by p.updated desc,p.id", [id || ""]);
    const links = await rows(
      "select a.path,a.post,a.kind,r.destination from paths a left join redirects r on r.path=a.path where a.kind in ('article','redirect','static','legacy')",
    );
    const settings = await one(
      "select h.data from sections s join section_history h on h.name=s.name and h.version=s.live where s.name='settings'",
    );
    return {
      posts,
      wordpress: await rows("select wp_id,path,state,issues from wordpress_imports where state='review' order by wp_id"),
      links,
      timezone: settings?.data.timezone || "Asia/Kolkata",
      terms: await rows("select * from terms order by name"),
    };
  });
  app.post("/api/v1/terms", async (req) => {
    const u = await guard(req),
      t = term.parse(req.body);
    return tx(async c=>{
     await c.query("insert into terms(kind,name,theme) values($1,$2,$3) as fresh on duplicate key update theme=fresh.theme,version=terms.version+1",[t.kind,t.name,t.theme]);
     const saved=await one("select * from terms where kind=$1 and name=$2",[t.kind,t.name],c);
     await log(c,u.id,"term "+t.kind,saved.id);
     return saved;
    });
  });
  app.post("/api/v1/posts", async (req) => {
    const u = await guard(req),
      { id, version, data } = z
        .object({ id: z.uuid().optional(), version: z.int(), data: article })
        .parse(req.body);
    return tx(async (c) => {
      const key=id??randomUUID();
      if(!id) await c.query("insert into posts(id,creator) values($1,$2)",[key,u.id]);
      const p=id?await lock(c,id,version):await one("select * from posts where id=$1",[key],c);
      check(
        !["scheduled", "archived"].includes(p.status),
        "Cancel scheduling or restore the post before editing",
        409,
      );
      return save(c, u, p.id, p, data);
    });
  });
  app.get("/api/v1/posts/:id/history", async (req) => {
    await guard(req);
    return {
      revisions: await rows(
        "select version,data,created from revisions where post=$1 order by version desc",
        [routeId(req)],
      ),
      comments: await rows(
        "select version,comment,created from comments where post=$1 order by created desc",
        [routeId(req)],
      ),
    };
  });
  app.post("/api/v1/posts/:id/preview", async (req) => {
    const u = await guard(req),
      token = secret();
    await pool.query(
      "insert into previews select $1,id,version,now()+interval 15 minute,$2 from posts where id=$3",
      [hash(token), u.id, routeId(req)],
    );
    return { url: "/preview/" + token + "/" };
  });
  app.post("/api/v1/posts/:id/workflow", async (req) => {
    const u = await guard(req),
      id = routeId(req),
      { action, comment, when, from, version } = move.parse(req.body);
    if (!["submit", "revoke"].includes(action)) can(u, "publisher");
    return tx(async (c) => {
      const p = await lock(c, id, version);
      const allowed: Record<string, string[]> = {
        submit: ["draft", "changes", "unpublished"],
        request: ["review", "approved"],
        approve: ["review"],
        schedule: ["approved", "scheduled"],
        cancel: ["scheduled"],
        publish: ["approved", "scheduled"],
        archive: ["draft", "unpublished", "changes", "approved", "review"],
      };
      if (allowed[action])
        check(
          allowed[action].includes(p.status),
          "Invalid workflow transition",
          409,
        );
      if (action === "revoke") {
        await c.query("delete from previews where post=$1", [id]);
        await log(c, u.id, "revoke previews", id);
        return { id };
      }
      if (action === "restore") {
        check(p.status !== "scheduled", "Cancel schedule first");
        const old = await one(
          "select data from revisions where post=$1 and version=$2",
          [id, from || version],
          c,
        );
        check(old, "Unknown revision");
        return save(c, u, id, p, article.parse(old.data));
      }
      if (action === "publish") {
        await publish(c, p, u.id);
        return { id, status: "published" };
      }
      if (action === "archive")
        check(!p.live, "Withdraw the live article first");
      if (action === "withdraw") check(p.live, "No live revision");
      if (action === "request") {
        check(comment, "Add feedback");
        await c.query(
          "insert into comments(post,version,editor,comment) values($1,$2,$3,$4)",
          [id, version, u.id, comment],
        );
      }
      if (["approve", "schedule"].includes(action)) await validate(c, p.data);
      if (action === "schedule") {
        check(when && Date.parse(when) > Date.now(), "Select a future time");
        await enqueue(
          c,
          "publish",
          { id, version, actor: u.id },
          undefined,
          new Date(when),
        );
      }
      const status = {
        submit: "review",
        approve: "approved",
        request: "changes",
        schedule: "scheduled",
        cancel: "approved",
        withdraw: "unpublished",
        archive: "archived",
      }[action];
      await c.query(
        "update posts set status=$2,live=case when $3 then null else live end,scheduled=$4,due=$5,updated=now() where id=$1",
        [
          id,
          status,
          action === "withdraw",
          action === "schedule" ? version : null,
          action === "schedule" ? new Date(when!) : null,
        ],
      );
      if (action === "withdraw") await enqueue(c, "invalidate", { id });
      await log(c, u.id, action, id);
      return { id, status };
    });
  });
}
