// Loopback-only fixture for the object operations used by the local MySQL lab.
// Keep historical filenames so the offline migration and backup checks still work.
import Fastify from "fastify";
import files from "@fastify/static";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { mkdir, rename, rm, writeFile, copyFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const variant = /^[a-f0-9-]{36}\/\d+-(?:image\.webp|\d+\.webp|stream\.mp4)$/;
const internal = /^(?:staging\/[a-f0-9-]+|resumes\/[a-f0-9-]+|original\/[a-f0-9-]+\/\d+)$/;
const suffix = "._S3rver_object";

function signedUpload(req, gate) {
  const { size, until, signature } = req.query;
  const path = req.url.split("?")[0];
  if (req.method !== "PUT" || !/^\/king-private\/staging\/[a-f0-9-]+$/.test(path) ||
      typeof signature !== "string" || !/^[a-f0-9]{64}$/.test(signature) ||
      typeof until !== "string" || !(Number(until) > Date.now()) ||
      typeof size !== "string" || size !== req.headers["content-length"] ||
      !(Number(size) > 0 && Number(size) <= 8 * 1024 * 1024)) return false;
  const expected = createHmac("sha256", gate).update([path, until, size, "", ""].join("|")).digest();
  return timingSafeEqual(expected, Buffer.from(signature, "hex"));
}

export async function objectStore({ directory, origins, gate }) {
  if (process.env.NODE_ENV === "production" || !directory || !gate ||
      !origins.length || !origins.every(o => /^http:\/\/127\.0\.0\.1:\d+$/.test(o)))
    throw Error("Use only the isolated storage fixture");
  const root = resolve(directory);
  await mkdir(root, { recursive: true, mode: 0o700 });
  const app = Fastify({ bodyLimit: 256 * 1024 * 1024, requestTimeout: 60000 });
  await app.register(files, { root, serve: false, cacheControl: false, contentType: false });
  app.removeAllContentTypeParsers();
  app.addContentTypeParser("*", { parseAs: "buffer" }, (_req, body, done) => done(null, body));
  app.setNotFoundHandler((_req, reply) => reply.code(404).send());
  app.setErrorHandler((err, _req, reply) =>
    reply.code(err.code === "ENOENT" ? 404 : err.statusCode || 500).send());
  app.addHook("onRequest", async (req, res) => {
    const origin = req.headers.origin;
    if (origin) {
      if (!origins.includes(origin)) return res.code(403).send();
      res.header("Access-Control-Allow-Origin", origin)
        .header("Access-Control-Allow-Headers", "content-type")
        .header("Access-Control-Allow-Methods", "PUT, GET, HEAD")
        .header("Access-Control-Expose-Headers", "ETag");
      if (req.method === "OPTIONS") return res.code(204).send();
    }
    const { bucket, "*": key } = req.params;
    if (bucket === "king-public" && variant.test(key)) {
      if (req.method === "GET" || req.method === "HEAD") return;
      if (req.method === "PUT" && req.headers["x-local-gate"] === gate &&
          req.headers["x-amz-copy-source"] === "king-private/" + key) return;
    }
    if (bucket === "king-private" && (internal.test(key) || variant.test(key)) &&
        (req.headers["x-local-gate"] === gate || signedUpload(req, gate))) return;
    return res.code(403).send();
  });
  const route = "/:bucket/*";
  app.options(route, async (_req, reply) => reply.code(403).send());
  app.get(route, async (req, reply) => {
    const { bucket, "*": key } = req.params;
    const published = bucket === "king-public";
    if (published) reply.header("Timing-Allow-Origin", "*");
    return reply.header("Cache-Control", published ? "public,max-age=31536000,immutable" : "private,no-store")
      .type(!published ? "application/octet-stream" : key.endsWith(".mp4") ? "video/mp4" : "image/webp")
      .sendFile(bucket + "/" + key + suffix);
  });
  app.put(route, async (req, reply) => {
    const { bucket, "*": key } = req.params;
    const file = resolve(root, bucket, key + suffix);
    const temp = file + "." + randomUUID();
    await mkdir(dirname(file), { recursive: true, mode: 0o700 });
    try {
      if (bucket === "king-public") await copyFile(resolve(root, "king-private", key + suffix), temp);
      else {
        if (!Buffer.isBuffer(req.body) || !req.body.length) return reply.code(400).send();
        await writeFile(temp, req.body, { flag: "wx", mode: 0o600 });
      }
      await rename(temp, file);
    } finally {
      await rm(temp, { force: true });
    }
    if (bucket === "king-public") return reply.type("application/xml").send("<CopyObjectResult/>");
    return reply.code(200).send();
  });
  app.delete(route, async (req, reply) => {
    await rm(resolve(root, "king-private", req.params["*"] + suffix), { force: true });
    return reply.code(204).send();
  });
  return app;
}
