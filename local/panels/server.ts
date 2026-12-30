import { tmpdir } from "node:os";
import { join } from "node:path";
import { writeFile, unlink, rename } from "node:fs/promises";
import { createLibrary } from "../../server/sora/library";
import { soraRoutes } from "../../server/sora/api";
import { verify } from "./verify";
import { storage } from "./storage";
import Fastify from "fastify";
import files from "@fastify/static";
import rateLimit from "@fastify/rate-limit";
import multipart from "@fastify/multipart";
import { getMigrations } from "better-auth/db/migration";
import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import { auth, register, origin, check } from "../../server/core";
import { memory } from "./memory";
import { security, guard } from "../../server/security";
import { adminRoutes } from "../../server/admin";
import { postRoutes } from "../../server/posts";
import { publicRoutes } from "../../server/public";
import { mediaRoutes } from "../../server/media";

await (await getMigrations(auth.options)).runMigrations();
for (const file of (await readdir("server/migrations"))
  .filter((f) => f.endsWith(".sql"))
  .sort())
  await memory.exec(await readFile("server/migrations/" + file, "utf8"));
await memory.exec(
  "comment on schema public is 'Demo Data only'; alter table posts add check (live is null and published is null and status <> 'published'); alter table sections add check(live=1)",
);
const email = "owner@demo.kingasterisk.test",
  password = randomBytes(16).toString("base64url");
const owner = await register(email, "owner", undefined, password);
const app = Fastify({
  bodyLimit: 2000000,
  routerOptions: { maxParamLength: 1024 },
});
security(app);
await app.register(files, {
  root: [resolve(".local/panel-ui"), resolve("dist")],
  serve: false,
});
await app.register(rateLimit, { global: false });
await app.register(multipart, {
  limits: { files: 1, fileSize: 5242880, fields: 10, fieldSize: 5000 },
});
app.addHook("onRequest", async (req, res) => {
  check(
    req.host === new URL(origin).host &&
      (!req.headers.origin || req.headers.origin === origin),
    "Local access only",
    403,
  );
  res
    .header("X-Robots-Tag", "noindex, nofollow")
    .header(
      "Content-Security-Policy",
      "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; media-src 'self' blob:; frame-src 'self'; frame-ancestors 'self'; base-uri 'none'; object-src 'none'; form-action 'self'",
    );
});
app.addHook("preHandler", async (req) => {
  const action = (req.body as any)?.action;
  check(
    !["publish", "withdraw"].includes(action) &&
      !req.url.startsWith("/api/v1/auth/request-password-reset") &&
      action !== "reset",
    "Publishing and email are disabled in Demo Data",
    403,
  );
});
const staffPage = await readFile(".local/panel-ui/staff.html", "utf8");
let sampleId = "";
app.addHook("onSend", async (req, res, payload) => {
  if (
    sampleId &&
    /^\/(admin|seo)(\/|$)/.test(req.url) &&
    res.statusCode === 200 &&
    String(res.getHeader("Content-Type")).startsWith("text/html")
  )
    return staffPage.replace(
      "</head>",
      '<meta name="panel-demo" content="' + sampleId + '"></head>',
    );
  return payload;
});
app.post("/api/v1/discard-demo", async (req, res) => {
  const u = await guard(req, "owner");
  check(
    (req.body as any)?.id === sampleId && sampleId && u.id === owner,
    "Confirm the current demo",
    403,
  );
  res.raw.once("finish", () => stop());
  return { ok: true };
});
soraRoutes(app, createLibrary(memory));
storage(app);
adminRoutes(app);
postRoutes(app);
mediaRoutes(app);
publicRoutes(app);
await app.ready();
const headers = { host: new URL(origin).host, origin, "x-king": "1" };
const login = await app.inject({
  method: "POST",
  url: "/api/v1/auth/sign-in/email",
  headers,
  payload: { email, password },
});
assert.equal(login.statusCode, 200, login.body.slice(0, 130));
const cookie = login.cookies.map((c) => c.name + "=" + c.value).join("; ");
const me = await app.inject({
  url: "/api/v1/me",
  headers: { ...headers, cookie },
});
assert.equal(me.json().id, owner, me.body);
console.log("Owner authenticated");
import { seed } from "./seed";
export type Request = (
  path: string,
  body?: any,
  expected?: number,
) => Promise<any>;
const api: Request = async (path, body, expected = 200) => {
  const form = body instanceof FormData ? new Response(body) : null;
  const put = Buffer.isBuffer(body);
  const url = path.startsWith(origin)
    ? path.slice(origin.length)
    : path.startsWith("/")
      ? path
      : "/api/v1/" + path;
  const response = await app.inject({
    url,
    method: put ? "PUT" : body ? "POST" : "GET",
    headers: {
      ...headers,
      cookie: path === "events" ? "" : cookie,
      ...(form
        ? { "content-type": form.headers.get("content-type")! }
        : put
          ? { "content-type": "application/octet-stream" }
          : {}),
    },
    payload: form ? Buffer.from(await form.arrayBuffer()) : body,
  });
  assert.equal(
    response.statusCode,
    put || path === "events" ? 204 : expected,
    path + " " + (body?.name ?? "") + " " + response.body.slice(0, 170),
  );
  return response.headers["content-type"]?.includes("application/json")
    ? response.json()
    : response.body;
};
const sample = await seed(api, owner);
sampleId = sample.id;
const file = join(tmpdir(), "kingasterisk-panel-" + process.getuid!() + ".txt");
if (process.argv.includes("--verify")) {
  const anonymous = await app.inject({ url: "/api/v1/posts", headers });
  assert.equal(anonymous.statusCode, 401);
  const editorPassword = randomBytes(16).toString("base64url");
  const editorEmail = "reviewer@demo.kingasterisk.test";
  await register(editorEmail, "editor", me.json(), editorPassword);
  const editor = await app.inject({
    method: "POST",
    url: "/api/v1/auth/sign-in/email",
    headers,
    payload: { email: editorEmail, password: editorPassword },
  });
  const editorHeaders = {
    ...headers,
    cookie: editor.cookies.map((c) => c.name + "=" + c.value).join("; "),
  };
  assert.equal(
    (await app.inject({ url: "/api/v1/posts", headers: editorHeaders }))
      .statusCode,
    200,
  );
  assert.equal(
    (
      await app.inject({
        url: "/api/v1/admin/sections",
        headers: editorHeaders,
      })
    ).statusCode,
    403,
  );
  assert.equal(
    (
      await app.inject({
        method: "POST",
        url: "/api/v1/discard-demo",
        headers: editorHeaders,
        payload: { id: sampleId },
      })
    ).statusCode,
    403,
  );
  await verify(api, sample);
  await app.close();
  await memory.close();
} else {
  await api("auth/sign-out", {});
  await app.listen({ host: "127.0.0.1", port: 4186 });
  await writeFile(file + ".new", email + "\n" + password + "\n", {
    mode: 0o600,
    flag: "wx",
  });
  await rename(file + ".new", file);
  console.log(
    "Demo Data · " +
      origin +
      "/admin/ · " +
      origin +
      "/seo/ · credentials in " +
      file,
  );
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}
let closing = false;
async function stop() {
  if (closing) return;
  closing = true;
  await app.close();
  await memory.close();
  await unlink(file).catch(() => {});
  console.log("Demo database and uploads discarded.");
}
