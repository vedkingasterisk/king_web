import { test } from "node:test";
import assert from "node:assert/strict";
import "tsx/esm";
const { publicPreview } = await import("../server/public-preview.js");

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
  assert.ok(JSON.parse(chat.body.trim().split("\n").at(-1)).sources.length);
});
