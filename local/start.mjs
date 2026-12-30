import "./database-disabled.mjs";
import EmbeddedPostgres from "embedded-postgres";
import { SMTPServer } from "smtp-server";
import S3rver from "./store/node_modules/s3rver/lib/s3rver.js";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import { randomBytes, createHmac, randomUUID } from "node:crypto";
import { resolve } from "node:path";
import ffmpeg from "@ffmpeg-installer/ffmpeg";
const host = "127.0.0.1",
  secret = () => randomBytes(32).toString("hex");
for (const dir of [".local", ".local/mail", ".local/objects"])
  mkdirSync(dir, { mode: 0o700, recursive: true });
if (!existsSync(".local/env"))
  writeFileSync(
    ".local/env",
    [
      "DATABASE_URL=postgresql://postgres:" +
        secret() +
        "@127.0.0.1:55474/postgres",
      "AUTH_SECRET=" + secret(),
      "ORIGIN=http://127.0.0.1:4178",
      "SMTP_URL=smtp://127.0.0.1:10278",
      "S3_ENDPOINT=http://127.0.0.1:4578",
      "S3_ACCESS=S3RVER",
      "S3_SECRET=S3RVER",
      "S3_GATE=" + secret(),
      "PRIVATE_BUCKET=king-private",
      "PUBLIC_BUCKET=king-public",
      "ASSET_URL=http://127.0.0.1:4578/king-public",
      "FFMPEG=" + JSON.stringify(ffmpeg.path),
      "NOTIFY_TO=inbox@example.test",
    ].join("\n"),
    { mode: 0o600 },
  );
process.loadEnvFile(".local/env");
const env = process.env;
if (
  !env.DATABASE_URL.match(
    /^postgresql:\/\/postgres:[a-f0-9]+@127\.0\.0\.1:55474\/postgres$/,
  ) ||
  env.S3_ENDPOINT !== "http://127.0.0.1:4578" ||
  env.SMTP_URL !== "smtp://127.0.0.1:10278" ||
  env.MIGRATION_URL ||
  env.NODE_ENV === "production"
)
  throw Error("Local stack requires isolated environment");
const db = new EmbeddedPostgres({
  databaseDir: resolve(".local/db"),
  port: 55474,
  password: new URL(env.DATABASE_URL).password,
  authMethod: "scram-sha-256",
  persistent: true,
  autoRehydrateSymlinks: true,
  postgresFlags: ["-h", host, "-c", "timezone=UTC"],
  onLog: () => {},
});
if (!existsSync(".local/db/PG_VERSION")) await db.initialise();
await db.start();
const store = new S3rver({
  address: host,
  port: 4578,
  directory: resolve(".local/objects"),
  silent: true,
  configureBuckets: ["king-private", "king-public"].map((name) => ({ name })),
});
// The emulator alone accepts unsigned requests. Gate every private operation.
store.middleware.unshift(async (ctx, next) => {
  const { path, method, query } = ctx;
  if ([env.ORIGIN, "http://127.0.0.1:4180"].includes(ctx.get("origin"))) {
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
      ["HEAD", "GET"].includes(method) &&
      /^\/king-public\/[a-z0-9-]+\/[a-z0-9.-]+$/.test(path);
    const valid =
      method === "PUT" &&
      /^\/king-private\/staging\/[a-f0-9-]+$/.test(path) &&
      +query.until > Date.now() &&
      +query.size === +ctx.get("content-length") &&
      query.signature ===
        createHmac("sha256", env.S3_GATE)
          .update(
            [
              path,
              query.until,
              query.size,
              query.partNumber,
              query.uploadId,
            ].join("|"),
          )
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
const mail = new SMTPServer({
  disabledCommands: ["STARTTLS", "AUTH"],
  onData(stream, _, done) {
    let data = "";
    stream.on("data", (chunk) => (data += chunk));
    stream.on("end", () => {
      writeFileSync(
        ".local/mail/" + Date.now() + "-" + randomUUID() + ".eml",
        data,
        { mode: 0o600 },
      );
      done();
    });
  },
});
await new Promise((r) => mail.listen(10278, host, r));
console.log("Postgres, private mail capture and object storage ready");
const children = [];
if (!process.argv.includes("--infra")) {
  for (const action of ["migrate", "seed"])
    if (
      spawnSync(
        process.execPath,
        ["--import", "tsx", "server/cli.ts", action],
        { stdio: "inherit" },
      ).status
    )
      process.exit(1);
  for (const name of ["worker", "index"])
    children.push(
      spawn(process.execPath, ["--import", "tsx", "server/" + name + ".ts"], {
        stdio: "inherit",
      }),
    );
}
let closing = false;
async function stop() {
  if (closing) return;
  closing = true;
  for (const child of children) child.kill();
  mail.close();
  await store.close();
  await db.stop();
  process.exit();
}
for (const child of children) child.on("exit", stop);
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
