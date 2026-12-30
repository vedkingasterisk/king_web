import S3rver from "../local/store/node_modules/s3rver/lib/s3rver.js";
import { createHmac } from "node:crypto";
import { lab } from "../server/mysql.ts";
const env = process.env,
  host = "127.0.0.1";
lab(env);
if (!env.LAB_OBJECTS) throw Error("Dedicated storage directory required");
const store = new S3rver({
  address: host,
  port: Number(new URL(env.S3_ENDPOINT).port),
  directory: env.LAB_OBJECTS,
  silent: true,
  configureBuckets: ["king-private", "king-public"].map((name) => ({ name })),
});
// The emulator alone accepts unsigned requests. Gate every private operation.
store.middleware.unshift(async (ctx, next) => {
  const { path, method, query } = ctx;
  if ([env.ORIGIN].includes(ctx.get("origin"))) {
    ctx.set("Access-Control-Allow-Origin", ctx.get("origin"));
    ctx.set("Access-Control-Allow-Headers", "content-type");
    ctx.set("Access-Control-Allow-Methods", "PUT, GET, HEAD");
    ctx.set("Access-Control-Expose-Headers", "ETag");
    if (method === "OPTIONS") {
      ctx.status = 204;
      return;
    }
  }
  if (ctx.get("x-local-gate") !== env.S3_GATE) {
    const publicRead =
      ["HEAD", "GET"].includes(method) && /^\/king-public\/[a-z0-9-]+\/[a-z0-9.-]+$/.test(path);
    const valid =
      method === "PUT" &&
      /^\/king-private\/staging\/[a-f0-9-]+$/.test(path) &&
      +query.until > Date.now() &&
      +query.size === +ctx.get("content-length") &&
      query.signature ===
        createHmac("sha256", env.S3_GATE)
          .update([path, query.until, query.size, query.partNumber, query.uploadId].join("|"))
          .digest("hex");
    if (!publicRead && !valid) {
      ctx.status = 403;
      return;
    }
    if (publicRead) ctx.set("Timing-Allow-Origin", "*");
    if (valid) {
      const { uploadId, partNumber } = query;
      ctx.query = uploadId ? { uploadId, partNumber } : {};
    }
  }
  await next();
});
await store.run();
