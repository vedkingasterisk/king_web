import { soraRoutes } from "./sora/api";
import { adminRoutes } from "./admin";
import compress from "@fastify/compress";
import fastify from "fastify";
import rateLimit from "@fastify/rate-limit";
import multipart from "@fastify/multipart";
import files from "@fastify/static";
import { resolve } from "node:path";
import { ping, pool, env, origin, prod, rows } from "./core";
import { postRoutes } from "./posts";
import { publicRoutes } from "./public";
import { mediaRoutes } from "./media";
import { security } from "./security";
import { blogArchive } from "../src/data/blogArchive";
if (
  prod &&
  ["kingasterisk.com", "www.kingasterisk.com"].includes(
    new URL(origin).hostname,
  )
) {
  const live = new Set(
    (
      await rows(
        "select l.path from legacy l join legacy_snapshots s using(path) join paths p using(path) where l.state='verified' and p.kind='legacy'",
      )
    ).map((r) => r.path),
  );
  if (blogArchive.some((post) => !live.has(new URL(post.url).pathname)))
    throw Error(
      "Domain cutover blocked until legacy content and assets are verified",
    );
}
const app = fastify({
  bodyLimit: 2000000,
  requestTimeout: 30000,
  routerOptions: { maxParamLength: 1024 },
});
security(app);
await app.register(compress, {
  threshold: 1024,
  encodings: ["gzip", "deflate"],
});
await app.register(rateLimit, { global: false });
await app.register(multipart, {
  limits: { files: 1, fileSize: 5242880, fields: 10, fieldSize: 5000 },
});
await app.register(files, { root: resolve("dist"), serve: false });
app.get("/api/v1/health", async () => {
  await ping();
  return { ok: true };
});
adminRoutes(app);
postRoutes(app);
mediaRoutes(app);
soraRoutes(app);
publicRoutes(app);
await app.listen({
  port: Number(env.PORT || 4178),
  host: env.HOST || "127.0.0.1",
});
console.log("KingAsterisk", origin);
process.on("SIGTERM", async () => {
  await app.close();
  await pool.end();
});
