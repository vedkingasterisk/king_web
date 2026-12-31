import { browserPolicy, publicAsset } from "./browser-policy.ts";
import Fastify from "fastify";
import files from "@fastify/static";
import compress from "@fastify/compress";
import rateLimit from "@fastify/rate-limit";
import { readdirSync, readFileSync } from "node:fs";
import { relative, resolve, sep } from "node:path";
import { soraRoutes } from "./sora/api.ts";
import { buildIndex } from "./sora/search.ts";

// Opt-in staging server. Never import the database, authentication or worker.
export async function publicPreview(origin) {
  if (process.env.NODE_ENV !== "production" || !/^https:\/\/[a-z0-9-]+\.hostingersite\.com$/.test(origin))
    throw Error("Public preview requires a temporary Hostinger HTTPS origin and NODE_ENV=production");
  if (process.env.SORA_MODEL_URL || process.env.MYSQL_HOST || (process.env.DATABASE_URL && !/^mysql:\/\/u\d+_kastageapp:[^@]+@(?:localhost|127\.0\.0\.1)(?::3306)?\/u\d+_kastage$/.test(process.env.DATABASE_URL)))
    throw Error("Remove backend connections before starting a public preview");

  const app = Fastify({ bodyLimit: 5000, requestTimeout: 30000 });
  const hostname = new URL(origin).hostname;
  const root = resolve("dist");
  const paths = new Map();
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const file = relative(root, resolve(entry.parentPath, entry.name)).split(sep).join("/");
    if (file.split("/").some(part => part.startsWith("."))) continue;
    if (entry.name === "index.html") {
      const page = file.slice(0, -"index.html".length);
      paths.set(page, file);
      paths.set(page.replace(/\/$/, ""), file);
      paths.set(file, file);
    } else if (publicAsset(file)) {
      paths.set(file, file);
    }
  }
  const index = buildIndex(JSON.parse(readFileSync(resolve(root, "assets/sora-public.json"), "utf8")));
  app.addHook("onRequest", async (req, reply) => {
    reply.header("X-Robots-Tag", "noindex, nofollow, noarchive");
    const path = req.url.split("?")[0];
    browserPolicy(reply, path, true);
    if (path.startsWith("/api/")) reply.header("Cache-Control", "private, no-store");
    if (req.hostname !== hostname)
      return reply.code(404).send({ error: "Unknown preview domain" });
    if (req.method !== "GET" && req.method !== "HEAD" &&
        !(req.method === "POST" && req.url === "/api/v1/sora" && req.headers.origin === origin))
      return reply.code(503).send({ error: "Submissions are disabled in public preview" });
  });
  await app.register(compress, { encodings: ["gzip", "deflate"] });
  await app.register(files, { root, serve: false });
  await app.register(rateLimit, { global: false });
  app.get("/api/v1/health", async () => ({ ok: true, mode: "public-preview", database: false }));
  soraRoutes(app, async () => index);
  app.get("/*", (req, reply) => {
    const file = paths.get(req.params["*"]);
    if (!file) return reply.code(404).send({ error: "Unavailable in public preview" });
    return reply.sendFile(file);
  });
  return app;
}
