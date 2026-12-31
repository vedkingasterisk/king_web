import { createLibrary } from "./sora/library";
import { soraRoutes } from "./sora/api";
import { adminRoutes } from "./admin";
import compress from "@fastify/compress";
import fastify from "fastify";
import rateLimit from "@fastify/rate-limit";
import multipart from "@fastify/multipart";
import files from "@fastify/static";
import { resolve } from "node:path";
import { workerStop } from "./runtime";
import { ping, pool, tx, env, origin, prod, rows } from "./core";
import { postRoutes } from "./posts";
import { publicRoutes } from "./public";
import { mediaRoutes } from "./media";
import { security } from "./security";
import { blogArchive } from "../src/data/blogArchive";
import {catalogStatus} from "./wordpress/catalog";
import { mismatchedSnapshots } from "./legacy-target";
if (
  prod &&
  ["kingasterisk.com", "www.kingasterisk.com"].includes(
    new URL(origin).hostname,
  )
) {
  const migration = await catalogStatus(pool,origin,env.ASSET_URL!);
  const live = migration.total ? migration.paths : new Set(
    (
      await rows(
        "select l.path from legacy l join legacy_snapshots s using(path) join paths p using(path) where l.state='verified' and p.kind='legacy'",
      )
    ).map((r) => r.path),
  );
  if (migration.pending || blogArchive.some((post) => !live.has(new URL(post.url).pathname)) ||
      await mismatchedSnapshots(pool, origin))
    throw Error(
      "Domain cutover blocked until legacy content and assets are verified",
    );
}
const app = fastify({
  bodyLimit: 2000000,
  requestTimeout: 30000,
  routerOptions: { maxParamLength: 1024 },
});
// The limiter attaches at route registration, including auth endpoints.
await app.register(rateLimit, { global: false });
security(app);
await app.register(compress, {
  threshold: 1024,
  encodings: ["gzip", "deflate"],
});
await app.register(multipart, {
  limits: { files: 1, fileSize: 5242880, fields: 10, fieldSize: 12000, parts: 11 },
});
// Preserve the explicit per-asset cache policies set by publicRoutes.
await app.register(files, { root: resolve("dist"), serve: false, cacheControl: false });
app.get("/api/v1/health", async () => {
  await ping();
  return env.KING_HOSTINGER_DB === "1" ? {ok:true,mode:"staging",database:true} : { ok: true };
});
adminRoutes(app);
postRoutes(app);
mediaRoutes(app);
soraRoutes(app, createLibrary({ query: pool.query.bind(pool), transaction: tx }));
publicRoutes(app);
await app.listen({
  port: Number(env.PORT || 4178),
  host: env.HOST || "127.0.0.1",
});
console.log("KingAsterisk", origin);
const worker = env.KING_HOSTINGER_DB === "1"
  ? import("./worker").catch(() => console.error("Staging worker failed to start"))
  : undefined;
let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  workerStop.abort();
  // The embedded worker shares the pool. Drain its current job before closing it.
  await Promise.all([app.close(), worker]);
  await pool.end();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
