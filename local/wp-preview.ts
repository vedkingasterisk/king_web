import fastify from "fastify";
import files from "@fastify/static";
import rateLimit from "@fastify/rate-limit";
import { resolve } from "node:path";
import { readFile } from "node:fs/promises";
import { routes } from "../server/import";
import { cleanHead, esc, json } from "../server/render";
import { browse, related } from "../server/blog";
import { digest, root } from "../server/wordpress/discover";
import type { Database } from "../server/wordpress/importer";
import { createLibrary } from "../server/sora/library";
import { soraRoutes } from "../server/sora/api";

// Only called by the isolated MySQL rehearsal. Never use a configured model or
// register the production API, analytics, staff routes or form handlers.
export async function preview(
  db: Database,
  cdn: string,
  published: Set<string>,
) {
  delete process.env.SORA_MODEL_URL;
  const app = fastify();
  app.addHook("onRequest", async (req, res) => {
    res.header("X-Robots-Tag", "noindex").header("Cache-Control", "no-store");
    if (
      req.hostname !== "127.0.0.1" ||
      (req.headers.origin && req.headers.origin !== "http://" + req.host)
    )
      return res.code(403).send();
  });
  await app.register(files, { root: resolve("dist"), serve: false });
  await app.register(rateLimit, { global: false });
  const library = createLibrary(db);
  soraRoutes(app, library);
  for (const path of ["/api/v1/guide-events", "/api/v1/events"])
    app.post(path, async (_, res) => res.code(204).send());
  const { pages, total } = await browse(db, cdn, 1);
  const shells = new Map<string, string>();
  for (const path of routes) {
    shells.set(path, await readFile("dist" + path + "index.html", "utf8"));
  }
  const aliases = new Map(
    (
      await db.query("select path,destination from wordpress_redirects")
    ).rows.map((r) => [r.path, r.destination]),
  );

  app.get("/api/v1/blog", async (req) => {
    const q = req.query as any;
    return browse(
      db,
      cdn,
      Number(q.page) || 1,
      String(q.q || "").slice(0, 200),
      String(q.category || "").slice(0, 360),
    );
  });
  app.get("/api/v1/health", async () => ({
    ok: true,
    mode: "in-memory preview",
    posts: total,
  }));
  app.get("/*", async (req, res) => {
    const path = req.url.split("?")[0];
    if (
      /^\/(images|videos|assets|documents)\/[\w./-]+$/.test(path) &&
      !path.includes("..")
    )
      return res.sendFile(path.slice(1));
    if (published.has(path)) {
      const key = path.slice(cdn.length + 1);
      const source = (
        await db.query(
          "select m.source from media m join variants v on v.media=m.id where v.key=$1",
          [key],
        )
      ).rows[0].source;
      return res.sendFile(
        digest(source) + "/" + key.split("/").at(-1),
        resolve(root, "variants"),
      );
    }
    if (path.startsWith("/api/"))
      return res.code(404).send({ error: "Unavailable in preview" });
    if (path.includes("//") || !/^\/[a-z0-9/-]*$/.test(path))
      return res.code(404).send("Not found");
    if (!path.endsWith("/")) return res.redirect(path + "/", 301);
    if (aliases.has(path))
      return res.redirect(aliases.get(path) as string, 301);
    const page =
      path === "/blog/"
        ? 1
        : Number(path.match(/^\/blog\/page\/(\d+)\/$/)?.[1]);
    const data: Record<string, unknown> = {
      databaseBlog: true,
      sections: {},
      posts: [],
      count: pages,
      private: false,
      consent: true,
    };
    let shell = shells.get(path);
    if (page >= 1 && page <= pages) {
      data.blog = await browse(db, cdn, page);
      shell = shells.get("/blog/");
    } else if (!shell) {
      const item = (
        await db.query(
          "select p.id,s.head,s.body from published p join snapshots s on s.post=p.id and s.version=p.live where p.path=$1",
          [path],
        )
      ).rows[0];
      if (!item)
        return res
          .code(404)
          .type("text/html")
          .send(
            '<h1>Unavailable in this preview</h1><a href="/blog/">Back to blog</a>',
          );
      const links = await related(db, item.id);
      const more = links.length
        ? '<aside class="reading"><h2>Related articles</h2><ul>' +
          links
            .map(
              (l) =>
                '<li><a href="' +
                esc(l.path) +
                '">' +
                esc(l.title) +
                "</a></li>",
            )
            .join("") +
          "</ul></aside>"
        : "";
      data.article = true;
      shell = cleanHead(shells.get("/blog/")!)
        .replace("</head>", () => item.head + "</head>")
        .replace(
          /<div id="root">.*?<\/div><\/div>/s,
          () =>
            '<div id="root"><main id="article-body">' +
            item.body +
            more +
            "</main></div>",
        );
    }
    if (!shell) return res.code(404).send("Not found");
    return res
      .type("text/html")
      .send(
        shell.replace(
          "</head>",
          () =>
            '<script type="application/json" id="snapshot">' +
            json(data) +
            "</script></head>",
        ),
      );
  });
  await app.ready();
  return { app, library };
}
