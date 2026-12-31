import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import "tsx/esm";
const { publicPreview } = await import("../server/public-preview.js");

test("Hostinger can require server.js and start the preview on an assigned port", () => {
  const result = spawnSync(process.execPath, ["--input-type=commonjs", "-e", `
    const { startup } = require("./server.js");
    startup.then(async app => {
      const assert = require("node:assert/strict");
      try {
        assert.ok(app.server.listening);
        const res = await app.inject({
          url: "/api/v1/health",
          headers: { host: "staging-test.hostingersite.com" }
        });
        assert.equal(res.statusCode, 200);
        assert.equal(res.json().mode, "public-preview");
      } finally {
        await app.close();
      }
    });
  `], {
    timeout: 15000, encoding: "utf8",
    env: {
      PATH: process.env.PATH, NODE_ENV: "production", KING_PUBLIC_PREVIEW: "1",
      ORIGIN: "https://staging-test.hostingersite.com", HOST: "127.0.0.1", PORT: "0",
    },
  });
  assert.equal(result.status, 0, result.stderr);
});

test("Hostinger preview is restricted to public pages and public Sora data", async t => {
  process.env.NODE_ENV = "production";
  const host = "staging-test.hostingersite.com";
  const origin = "https://" + host;
  await assert.rejects(publicPreview("https://kingasterisk.com"));
  process.env.MYSQL_HOST = "db.example.test";
  await assert.rejects(publicPreview(origin));
  for (const key of ["MYSQL_HOST", "DATABASE_URL", "SORA_MODEL_URL"]) delete process.env[key];
  const app = await publicPreview(origin);
  t.after(() => app.close());
  const get = url => app.inject({ url, headers: { host } });
  const home = (await get("/")).headers;
  assert.equal(home["strict-transport-security"], "max-age=31536000");
  assert.equal(home["x-frame-options"], "SAMEORIGIN");
  assert.match(home["permissions-policy"], /camera=\(\)/);
  assert.match(home["content-security-policy"], /form-action 'self'/);
  assert.match(home["content-security-policy"], /demo\.kingasterisk\.com/);
  assert.doesNotMatch((await get("/blog/")).headers["content-security-policy"], /demo\.kingasterisk\.com/);
  assert.equal((await app.inject({ url: "/", headers: { host: "kingasterisk.com" } })).statusCode, 404);
  for (const url of ["/", "/blog", "/blog/", "/assets/sora-public.json"]) {
    const res = await get(url);
    assert.equal(res.statusCode, 200, url);
    assert.match(res.headers["x-robots-tag"], /noindex/);
  }
  for (const url of ["/admin/", "/seo/", "/staff.html", "/sora-index.mjs", "/.env", "/api/v1/me"])
    assert.equal((await get(url)).statusCode, 404, url);
  assert.equal((await get("/api/v1/health")).json().database, false);
  for (const url of ["/api/v1/inquiries", "/api/v1/applications", "/api/v1/events"])
    assert.equal((await app.inject({ method: "POST", url, headers: { host, origin } })).statusCode, 503);
  const chat = await app.inject({
    method: "POST", url: "/api/v1/sora", headers: { host, origin },
    payload: { path: "/", message: "How can I request a demo?" },
  });
  assert.equal(chat.statusCode, 200);
  assert.match(chat.headers["cache-control"], /private, no-store/);
  assert.ok(JSON.parse(chat.body.trim().split("\n").at(-1)).sources.length);
});

test("Hosted DB mode only accepts an isolated loopback staging database", async () => {
  const { hostingerOptions } = await import("../server/hostinger.ts");
  const env = { KING_HOSTINGER_DB: "1", NODE_ENV: "production", ORIGIN: "https://staging.hostingersite.com",
    DATABASE_URL: "mysql://u123_kastageapp:sample%40value@localhost:3306/u123_kastage" };
  const parsed = hostingerOptions(env);
  assert.equal(parsed.host,"127.0.0.1");
  assert.equal(parsed.database,"u123_kastage");
  assert.equal(parsed.password,"sample@value");
  for(const overrides of [{ KING_HOSTINGER_DB:"0" },{ ORIGIN:"https://kingasterisk.com" },
      { MYSQL_REHEARSAL:"1" },{ MYSQL_SOCKET:"/tmp/mysql.sock" },
      { DATABASE_URL:env.DATABASE_URL.replace("localhost","db.example.org") },
      { DATABASE_URL:env.DATABASE_URL.replace("/u123_kastage","/u123_live") }])
    assert.throws(()=>hostingerOptions({...env,...overrides}),/Invalid Hostinger/);
});

test("Public delivery includes shipped resources and excludes implementation artifacts", async () => {
  const { publicAsset } = await import("../server/browser-policy.ts");
  const { readdir } = await import("node:fs/promises");
  const {relative, join} = await import("node:path");
  for (const path of await readdir("dist", {recursive:true, withFileTypes:true})) {
    if (!path.isFile()) continue;
    const name = relative("dist", join(path.parentPath, path.name));
    assert(!name.endsWith(".map"), "Production browser source maps must be disabled");
    if (/^(assets|documents|images|videos)\//.test(name)) assert(publicAsset(name), name);
  }
  for (const file of ["assets/source.ts", "assets/app.js.map", "images/.private.jpg",
    "documents/backup.sql", "videos/raw.log", "assets/settings.json", "staff.html"])
    assert.equal(publicAsset(file), false);
});
