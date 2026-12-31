import { publicAsset } from "./browser-policy";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import type { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { z } from "zod";
import { fromNodeHeaders } from "better-auth/node";
import {
  one,
  rows,
  check,
  hash,
  origin,
  env,
  tx,
  enqueue,
  identify,
  pool,
  prod,
} from "./core";
import { browse,related } from "./blog";
import { guard } from "./security";
import { assetsFor, put } from "./media";
import { render, mediaIds, esc, json, cleanHead } from "./render";
import { routes } from "./import";
import { SITE_META } from "../src/data/siteData";
import { jobs, originals } from "../src/data/companyDetails";
import { blogArchive } from "../src/data/blogArchive";
import { guideEvent } from "./guide";
import { event } from "./contract";
import { randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
const root = resolve("dist"),
  cache = new Map<string, string>();
function shell(path: string) {
  if (!cache.has(path)) cache.set(path, readFileSync(root + path, "utf8"));
  return cache.get(path)!;
}
async function archiveCovers() {
  const covers =
    await rows(`select l.position, m.id, m.version, concat('[',group_concat(v.width order by v.width),']') widths
 from legacy l join media m on m.source=json_unquote(json_extract(l.listing,'$.image')) collate utf8mb4_0900_bin join deliveries d on d.media=m.id
 join variants v on v.media=m.id and v.version=m.version where v.mime='image/webp' and m.state='ready'
 group by l.position,m.id,m.version order by l.position`);
  return Object.fromEntries(
    covers.map((p) => [p.position, [p.id + "/" + p.version + "-", p.widths]]),
  );
}
const admin = /^\/(seo|admin)(\/|$)/;
const inquiry = z
  .object({
    name: z.string().trim().min(1).max(120),
    email: z.email().max(254),
    phone: z.string().max(32).regex(/\d/),
    message: z.string().max(3000),
    website: z.literal("").optional(),
    source: z.enum(["/", "/contact/", "/career/"]),
    role: z.string().max(150).optional(),
  })
  .strict();
async function submit(req: FastifyRequest, application: boolean) {
  let data = req.body,
    attachment;
  if (application) {
    const fields: Record<string, string> = Object.create(null);
    const allowed = new Set(["your-name", "your-email", "phone", "role", "message", "website"]);
    for await (const p of req.parts()) {
      if (p.type === "file") {
        check(p.fieldname === "your-file" || p.fieldname === "resume", "Unexpected attachment field");
        const bytes = await p.toBuffer();
        if (!bytes.length) continue;
        check(!attachment && bytes.length <= 5 * 1024 * 1024);
        const pdf =
          /\.pdf$/i.test(p.filename) &&
          bytes.subarray(0, 5).toString() === "%PDF-" &&
          bytes.subarray(-1024).includes("%%EOF") &&
          !/\/(?:JavaScript|Launch|OpenAction|EmbeddedFile|JS)\b/i.test(
            bytes.toString("latin1"),
          );
        const txt = !bytes.includes(0) && !bytes.toString().includes("\uFFFD");
        check(
          pdf ||
            (txt && /\.txt$/i.test(p.filename) && !bytes.includes("%PDF-")),
          "Use a valid PDF or text file",
        );
        if (prod || env.SCANNER) {
          check(env.SCANNER, "Attachment scan unavailable", 503);
          const dir = await mkdtemp(tmpdir() + "/resume-");
          try {
            await writeFile(dir + "/file", bytes);
            await promisify(execFile)(env.SCANNER, [dir + "/file"], {
              timeout: 30000,
            });
          } finally {
            await rm(dir, { recursive: true, force: true });
          }
        }
        attachment = { bytes, mime: pdf ? "application/pdf" : "text/plain" };
      } else {
        check(allowed.has(p.fieldname) && !(p.fieldname in fields) && !p.valueTruncated,
          "Invalid application field");
        fields[p.fieldname] = String(p.value);
      }
    }
    const openings =
      (
        await one(
          "select h.data from sections s join section_history h on h.name=s.name and h.version=s.live where s.name='jobs'",
        )
      )?.data || jobs;
    check(
      openings.some((j: any) => j.title === fields.role) &&
        /^\d{10}$/.test(fields.phone),
      "Check the role and phone",
    );
    data = {
      name: fields["your-name"],
      email: fields["your-email"],
      phone: fields.phone,
      message: fields.message,
      role: fields.role,
      website: fields.website,
      source: "/career/",
    };
  }
  const b = inquiry.parse(data),
    kind = application ? "application" : "inquiry";
  check(application || (!b.role && b.source !== "/career/"));
  const dedupe = hash(
    JSON.stringify(b) +
      (attachment ? hash(attachment.bytes) : "") +
      new Date().toISOString().slice(0, 10),
  );
  await tx(async (c) => {
    const record={id:crypto.randomUUID()};
    const inserted=await c.query("insert into submissions(id,kind,dedupe,source,details) values($5,$1,$2,$3,$4) /* deduplicate */",[kind,dedupe,b.source,b,record.id]);
    if(!inserted.rowCount)return;
    if (attachment) {
      const key = "resumes/" + record.id;
      await put(key, attachment.bytes, attachment.mime);
      await c.query("insert into attachments values($1,$2,$3,$4)", [
        record.id,
        key,
        attachment.mime,
        attachment.bytes.length,
      ]);
    }
    await enqueue(c, "notify", { id: record.id }, record.id);
  });
  return { status: "received" };
}
const blogQuery=z.object({
  page:z.coerce.number().int().positive().max(100000).default(1),
  q:z.string().max(200).default(""),category:z.string().max(360).default("")
});
function revalidate(req: FastifyRequest, res: FastifyReply, body: string) {
  const tag = '"' + hash(body) + '"';
  res.header("Cache-Control", "public, no-cache").header("ETag", "W/" + tag);
  const matches = req.headers["if-none-match"]?.split(",")
    .some(value => value.trim() === "*" || value.trim().replace(/^W\//, "") === tag);
  return matches ? res.code(304).send() : res.send(body);
}

// Immutable revisions identify the featured flag. Keep one catalog per app.
// Even 200k UUID/version pairs fit the connection's 16 MiB GROUP_CONCAT limit.
const revisionStamp = "if(count(*)<200000,sha2(group_concat(concat(p.id,':',p.live) order by p.id),256),null)";
const featured = "json_unquote(json_extract(data,'$.featured'))='true'";
export function publicRoutes(app: FastifyInstance) {
  let catalog: { stamp: string; ids: string[] } | undefined;
  let sectionCache: { stamp: string; value: Record<string, any> } | undefined;
  async function liveSections() {
    const versions = (items: any[]) => JSON.stringify(items.map(s => [s.name, s.live]));
    const current = await rows("select name,live from sections where live>1 order by name");
    if (sectionCache?.stamp === versions(current)) return { ...sectionCache.value };
    const entries = await rows(
      "select s.name,s.live,h.data from sections s join section_history h on h.name=s.name and h.version=s.live where s.live>1 order by s.name",
    );
    const value = Object.fromEntries(entries.map(s => [s.name, s.data]));
    sectionCache = { stamp: versions(entries), value };
    return { ...value }; // A private preview may override one key.
  }
  async function listing(all: boolean, stamp: string | null) {
    if (!all && stamp && stamp !== catalog?.stamp) {
      // Derive the key and the IDs in one snapshot even during concurrent publication.
      const result = await one("select " + revisionStamp + " stamp,group_concat(if(" +
        featured + ",p.id,null)) ids from published p");
      if (result.stamp) catalog = { stamp: result.stamp, ids: result.ids?.split(",") ?? [] };
    }
    const ids = !all && catalog?.stamp === stamp ? catalog?.ids : undefined;
    if (ids?.length === 0) return [];
    const filter = ids ? " and id in (select convert(item using ascii) collate ascii_bin from json_table($1,'$[*]' columns(item char(36) path '$')) j)" : "";
    return rows(
      "select id,path,published,modified,json_remove(data,'$.blocks','$.doc','$.theme','$.importedHtml') data," +
      "(select variants.key from variants where media=nullif(json_unquote(json_extract(data,'$.cover')),'') and mime='image/webp' order by abs(width-768) limit 1) as cover " +
      "from published" + (all ? "" : " where " + featured + filter) + " order by published desc,id",
      ids ? [ids] : [],
    );
  }
  app.get("/api/v1/blog", async (req, res) => {
    const {page,q,category}=blogQuery.parse(req.query);
    const result = await browse(pool,env.ASSET_URL!,page,q,category);
    return revalidate(req, res.type("application/json; charset=utf-8"), JSON.stringify(result));
  });
  for (const kind of ["inquiries", "applications"])
    app.post(
      "/api/v1/" + kind,
      { bodyLimit: kind === "inquiries" ? 32768 : 6 * 1024 * 1024, config: { rateLimit: { max: 8, timeWindow: 60000 } } },
      (req) => submit(req, kind === "applications"),
    );
  app.post(
    "/api/v1/guide-events",
    { config: { rateLimit: { max: 60, timeWindow: 60000 } } },
    async (req, res) => {
      const { kind, family, target } = guideEvent.parse(req.body);
      if (
        !/bot|spider|crawl|headless/i.test(req.headers["user-agent"] || "") &&
        req.headers.dnt !== "1" && req.headers["sec-gpc"] !== "1" &&
        !(await identify(fromNodeHeaders(req.headers)))
      ) {
        await pool.query(
          "insert into events(id,kind,path) values($1,$2,$3)",
          [randomUUID(), "guide-" + kind, family + "/" + (target ?? "guide")],
        );
      }
      return res.code(204).send();
    },
  );
  app.post(
    "/api/v1/events",
    { config: { rateLimit: { max: 100, timeWindow: 60000 } } },
    async (req, res) => {
      const b = event.parse(req.body);
      if (
        /bot|spider|crawl|headless/i.test(req.headers["user-agent"] || "") ||
        req.headers.dnt === "1" ||
        req.headers["sec-gpc"] === "1" ||
        (await identify(fromNodeHeaders(req.headers)))
      )
        return res.code(204).send();
      const p = await one(
        "select 1 from published where path=$1 union all select 1 from legacy l join legacy_snapshots s using(path) where l.state='verified' and path=$1",
        [b.path],
      );
      if (
        p ||
        routes.includes(b.path) ||
        /^\/blog\/page\/\d{1,4}\/$/.test(b.path)
      )
        await pool.query(
          "insert into events(id,kind,path,visitor,session,channel,device) values($1,$2,$3,$4,$5,$6,$7) /* deduplicate */",
          [
            b.id,
            p && b.kind === "view" ? "article" : b.kind,
            b.path,
            b.visitor,
            b.session,
            b.channel,
            b.device,
          ],
        );
      return res.code(204).send();
    },
  );
  app.get("/*", async (req, res) => {
    let path = req.url.split("?")[0];
    if (/^\/api(\/|$)/.test(path))
      return res.code(404).send({ error: "Unknown endpoint" });
    if (/^\/(assets|videos|images|documents)\//.test(path)) {
      if (!publicAsset(path.slice(1)))
        return res.code(404).send();
      return res
        .header(
          "Cache-Control",
          path === "/assets/sora-public.json"
            ? "public,no-cache"
            : path.startsWith("/assets/")
            ? "public,max-age=31536000,immutable"
            : "public,max-age=3600",
        )
        .sendFile(path.slice(1));
    }
    if (path === "/favicon.ico")
      return res.redirect(
        "/images/kingasterisk/king-logo-with-out-bg.webp",
        302,
      );
    if (admin.test(path)) {
      if (
        path.startsWith("/admin") &&
        (await identify(fromNodeHeaders(req.headers)))
      )
        await guard(req, "admin");
      return res.type("text/html").send(shell("/staff.html"));
    }
    if (path === "/robots.txt" && new URL(origin).hostname.endsWith(".hostingersite.com")) return res.type("text/plain").send("User-agent: *\nDisallow: /\n");
    if (path === "/robots.txt")
      return res
        .type("text/plain")
        .send(
          "User-agent: *\nDisallow: /api/\nDisallow: /preview/\nDisallow: /admin/\nDisallow: /seo/\nSitemap: " +
            origin +
            "/sitemap.xml",
        );
    if (
      !/^\/[a-z0-9./-]*$/.test(path) ||
      path.includes("..") ||
      path.includes("//")
    )
      return res.code(404).send("Not found");
    path = path.replace(/index\.html$/, "");
    const preview = path.match(/^\/preview\/([0-9a-f]{64})\/$/);
    let post: any;
    if (preview) {
      await guard(req);
      post = await one(
        "select r.data from previews v join revisions r on r.post=v.post and r.version=v.version where token=$1 and expires>now()",
        [hash(preview[1])],
      );
      if (!post) return res.code(410).send("Preview expired");
    }
    const sections = await liveSections();
    const pagePreview = (req.query as any).sectionPreview;
    if (pagePreview) {
      res.header("Referrer-Policy", "no-referrer").header("Cache-Control", "private, no-store");
      await guard(req, "admin");
      const s = await one(
        "select h.data from sections s join section_history h on h.name=s.name and h.version=s.version where s.name=$1",
        [pagePreview],
      );
      check(s, "Unknown section", 404);
      sections[pagePreview] = s.data;
      res
        .header("Cache-Control", "private,no-store")
        .header("X-Robots-Tag", "noindex");
    }
    const meta = await one(
      "select exists(select 1 from wordpress_imports where state='imported') imported," +
      "(select destination from wordpress_redirects where path=$1 and not exists(select 1 from paths where path=$1)) destination," +
      "count(*) n," + revisionStamp + " stamp from posts p join paths a on a.post=p.id and a.kind='article' where p.live is not null",
      [path.endsWith("/") ? path : path + "/"],
    );
    const migrated = !!meta.imported;
    const siteIndex = ["/sitemap.xml","/feed.xml","/rss.xml"].includes(path);
    const list = await listing(!migrated || siteIndex, meta.stamp);
    const verified = migrated ? [] : await rows(
      "select position,l.path from legacy l join legacy_snapshots s using(path) where l.state='verified' order by position",
    );
    const count = migrated ? Math.ceil(meta.n/6) : Math.ceil((blogArchive.length + list.length) / 6);
    const indexable = list.filter(
      (p) =>
        !p.data.noindex && (!p.data.canonical || p.path === p.data.canonical),
    );
    if (path === "/sitemap.xml") {
      const paths = [
        ...routes.filter(
          (p) => p !== "/clients-reviews/" && !sections["seo:" + p]?.noindex,
        ),
        ...Array.from(
          { length: count - 1 },
          (_, i) => "/blog/page/" + (i + 2) + "/",
        ),
        ...indexable.map((p) => p.path),
        ...verified.map((p) => p.path),
      ];
      return res
        .type("application/xml")
        .send(
          '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
            paths
              .map((p) => "<url><loc>" + esc(origin + p) + "</loc></url>")
              .join("") +
            "</urlset>",
        );
    }
    if (path === "/feed.xml" || path === "/rss.xml")
      return res.type("application/rss+xml").send(
        '<?xml version="1.0"?><rss version="2.0"><channel><title>KingAsterisk</title><link>' +
          origin +
          "/blog/</link><description>Latest articles</description>" +
          indexable
            .concat(
              migrated ? [] : await rows(
                "select l.path,l.listing as data,l.source_date as published from legacy l join legacy_snapshots s using(path) where l.state='verified' order by position limit 30",
              ),
            )
            .slice(0, 30)
            .map(
              (p) =>
                "<item><title>" +
                esc(p.data.title) +
                "</title><link>" +
                origin +
                p.path +
                "</link><description>" +
                esc(p.data.excerpt) +
                "</description><pubDate>" +
                p.published.toUTCString() +
                "</pubDate></item>",
            )
            .join("") +
          "</channel></rss>",
      );
    if (migrated && meta.destination) return res.redirect(meta.destination, 301);
    if (!path.endsWith("/")) {
      if (
        !routes.includes(path + "/") &&
        !(await one("select 1 from paths where path=$1", [path + "/"])) &&
        !/^\/blog\/page\/\d+$/.test(path)
      )
        return res.code(404).send("Not found");
      return res.redirect(path + "/", 301);
    }
    const page = Number(path.match(/^\/blog\/page\/([1-9]\d*)\/$/)?.[1]);
    if (!routes.includes(path) && !(page >= 2 && page <= count) && !preview) {
      const route = await one(
        "select a.kind,p.* from paths a left join published p on p.id=a.post where a.path=$1",
        [path],
      );
      if (route?.kind === "legacy" && verified.some((r) => r.path === path)) {
        const snapshot = await one(
          "select s.head,s.body as html from legacy_snapshots s join legacy l using(path) where l.state='verified' and s.path=$1",
          [path],
        );
        if (snapshot) {
          // Archived HTML contains the previous emulator origins. Keep the stored snapshot exact.
          if (!prod && env.MYSQL_REHEARSAL==="1"){
            for (const part of ["head","html"])snapshot[part]=snapshot[part]
              .replaceAll("http://127.0.0.1:4578/king-public/",env.ASSET_URL+"/")
              .replaceAll("http://127.0.0.1:4178/",origin+"/");
          }
          post = { legacy: snapshot };
        }
      }
      if (
        !post && !migrated &&
        route?.kind === "legacy" &&
        !["kingasterisk.com", "www.kingasterisk.com"].includes(
          new URL(origin).hostname,
        )
      )
        return res.redirect("https://kingasterisk.com" + path, 302);
      if (route?.kind === "redirect" && !route.path) {
        const custom = await one(
          "select destination from redirects where path=$1",
          [path],
        );
        if (custom) return res.redirect(custom.destination, 301);
      }
      if (route?.kind === "redirect" && route.path)
        return res.redirect(route.path, 301);
      if (route?.kind === "article" && route.path) post = route;
      if (!post) {
        if (!route && /^\/[a-z-]{2,40}\/$/.test(path))
          await pool.query(
            "insert into events(id,kind,path) values($1,'missing',$2)",
            [randomUUID(), path],
          );
        return res
          .code(["article", "redirect"].includes(route?.kind) ? 410 : 404)
          .type("text/html")
          .send('<h1>Page unavailable</h1><a href="/">KingAsterisk home</a>');
      }
    }
    const dynamicPage = page && !existsSync(root + path + "index.html");
    let html = shell((post || dynamicPage ? "/blog/" : path) + "index.html");
    if (post) {
      const saved =
        post.legacy ||
        (!preview &&
          (await one(
            "select head,body as html from snapshots where post=$1 and version=$2",
            [post.id, post.live],
          )));
      const { html: body, head } =
        saved ||
        render(
          post.data,
          await assetsFor(mediaIds(post.data)),
          !!preview,
          post.published,
          post.modified,
        );
      const hrefs = [...new Set(Array.from(String(body).matchAll(/href="(?:https:\/\/kingasterisk\.com)?(\/[^"]+)"/g), m => m[1]))];
      const links = hrefs.length ? await rows(
        "select a.path,a.kind,p.path destination from paths a join published p on p.id=a.post " +
        "where a.kind in ('redirect','article') and a.path in (select item collate utf8mb4_0900_bin from json_table($1,'$[*]' columns(item varchar(700) path '$')) j)",
        [hrefs.filter(url => url.length <= 700)],
      ) : [];
      const redirects = new Map(links.filter(r => r.kind === "redirect").map(r => [r.path, r.destination]));
      const known = new Set([
        ...routes,
        ...verified.map((v) => v.path),
        ...(migrated ? links.filter(r => r.kind === "article").map(v => v.path) : []),
        ...list.map((v) => v.path),
      ]);
      const recommendations = post.id && !preview && post.data?.theme?.related !== false ? await related(pool,post.id) : [];
      const more = recommendations.length ? '<aside class="reading"><h2>Related articles</h2><ul>'+
        recommendations.map(r=>'<li><a href="'+esc(r.path)+'">'+esc(r.title)+'</a></li>').join("")+'</ul></aside>' : "";
      const linked = body
        .replace(
          /href="https:\/\/kingasterisk\.com(\/[a-z0-9-\/]+)"/g,
          (match: string, p: string) =>
            known.has(p) ? 'href="' + p + '"' : match,
        )
        .replace(/href="(\/[^"]+)"/g, (match: string, p: string) => {
          const to = redirects.get(p);
          return to ? 'href="' + to + '"' : match;
        });
      html = cleanHead(html)
        .replace("</head>", () => head + "</head>")
        .replace(
          /<div id="root">.*?<\/div><\/div>/s,
          () =>
            '<div id="root"><main id="article-body">' +
            linked + more +
            "</main></div>",
        );
    } else {
      const seo = sections["seo:" + path] || {};
      if (seo.title || dynamicPage)
        html = html.replace(
          /<title>.*?<\/title>/s,
          () =>
            "<title>" +
            esc(
              seo.title || "Blog Page " + page + " | KingAsterisk Technologies",
            ) +
            "</title>",
        );
      const desc = seo.description || sections.settings?.defaultDescription;
      if (desc)
        html = html.replace(
          /<meta\s+name="description"[^>]*>/,
          () => '<meta name="description" content="' + esc(desc) + '">',
        );
      if (dynamicPage)
        html = html.replace(/<link rel="canonical"[^>]*>/g, "");
      if (!html.includes('rel="canonical"'))
        html = html.replace(
          "</head>",
          '<link rel="canonical" href="' + origin + path + '"></head>',
        );
      if (seo.noindex || (req.query as any).q || (req.query as any).category)
        html = html.replace(
          "</head>",
          '<meta name="robots" content="noindex,follow"></head>',
        );
    }
    // Client-side navigation uses the default description, never the
    // server's retention policy, notification settings or reporting zone.
    if (sections.settings) sections.settings = { defaultDescription: sections.settings.defaultDescription };
    const blog = migrated && !post && path.startsWith("/blog/") ? await browse(pool,env.ASSET_URL!,page||1,"","",meta.n) : undefined;
    const covers =
      !migrated && path.startsWith("/blog/") && !post ? await archiveCovers() : undefined;
    let gallery: Record<string,string> | undefined;
    if (path === "/our-culture/" && env.KING_HOSTINGER_DB === "1") {
      const images = await rows(
        "select m.source,v.key from media m join variants v on v.media=m.id and v.version=m.version join deliveries d on d.media=m.id join site_objects o on o.object_key=v.key where d.id like 'gallery-%' and o.is_public=1 and v.mime='image/webp' and m.state='ready'",
      );
      const urls = new Map(images.map(image => [image.source, image.key]));
      gallery = {};
      for (const [path, source] of Object.entries(originals)) {
        const key = urls.get(source);
        if (key) gallery[path] = env.ASSET_URL + "/" + key;
      }
    }
    const presentation =
      path === "/"
        ? await one(
            "select v.key from media m join variants v on v.media=m.id and v.version=m.version join deliveries d on d.media=m.id where m.source=$1 and m.state='ready' and v.mime='video/mp4'",
            [SITE_META.videoUrl],
          )
        : null;
    const posts = list.map((p) => ({
      title: p.data.title,
      url: p.path,
      image: p.cover ? env.ASSET_URL + "/" + p.cover : undefined,
      excerpt: p.data.excerpt,
      date: p.published.toISOString().slice(0, 10),
      featured: p.data.featured,
      id: p.id,
      category: p.data.category,
    }));
    html = html.replace(
      "</head>",
      () =>
        '<script type="application/json" id="snapshot">' +
        json({
          sections,
          blog,
          databaseBlog:migrated,
          posts,
          count,
          verified: verified.map((r) => r.position),
          covers,
          cdn: env.ASSET_URL,
          gallery,
          presentation: presentation
            ? env.ASSET_URL + "/" + presentation.key
            : undefined,
          consent: prod,
          private: !!preview || !!pagePreview,
          article: !!post,
          articleOutline: post?.data?.theme?.sidebar,
        }) +
        "</script></head>",
    );
    if (!preview && !pagePreview) return revalidate(req, res.type("text/html"), html);
    return res.type("text/html").send(html);
  });
}
