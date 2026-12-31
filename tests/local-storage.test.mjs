import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { objectStore } from "../local/store/index.mjs";

async function fixture(t) {
  const directory = await mkdtemp(join(tmpdir(), "ka-storage-"));
  const gate = randomUUID();
  const origin = "http://127.0.0.1:5192";
  const app = await objectStore({ directory, gate, origins: [origin] });
  t.after(async () => {
    await app.close();
    await rm(directory, { recursive: true, force: true });
  });
  return { app, gate, origin, headers: { "x-local-gate": gate } };
}

test("Local storage keeps originals private and streams only published variants", async (t) => {
  const { app, headers } = await fixture(t);
  const file = randomUUID() + "/1-stream.mp4";
  const source = "/king-private/" + file;
  const url = "/king-public/" + file;
  assert.equal((await app.inject({ method: "HEAD", url: source, headers })).statusCode, 404);
  assert.equal((await app.inject({ method: "PUT", url: source, headers, payload: "sample" })).statusCode, 200);
  assert.equal((await app.inject(source)).statusCode, 403);
  assert.equal((await app.inject(url)).statusCode, 404);
  assert.equal((await app.inject({ method: "PUT", url, headers, payload: "sample" })).statusCode, 403);
  const publish = await app.inject({
    method: "PUT", url, headers: { ...headers, "x-amz-copy-source": source.slice(1) },
  });
  assert.equal(publish.statusCode, 200);
  const stream = await app.inject({ url, headers: { range: "bytes=1-3" } });
  assert.equal(stream.statusCode, 206);
  assert.equal(stream.body, "amp");
  assert.equal(stream.headers["content-type"], "video/mp4");
  assert.match(stream.headers["cache-control"], /immutable/);
  assert.equal((await app.inject({ method: "DELETE", url: source, headers })).statusCode, 204);
  assert.equal((await app.inject({ url: source, headers })).statusCode, 404);
  assert.equal((await app.inject(url)).body, "sample");
});

test("Local staging enforces signed upload expiry, exact byte count and allowed origin", async (t) => {
  const { app, gate, origin, headers } = await fixture(t);
  const path = "/king-private/staging/" + randomUUID();
  const signed = (until) => {
    const signature = createHmac("sha256", gate).update([path, until, 4, "", ""].join("|")).digest("hex");
    return path + "?" + new URLSearchParams({ until, size: 4, signature });
  };
  const url = signed(Date.now() + 60000);
  const upload = { method: "PUT", url, headers: { origin }, payload: "test" };
  assert.equal((await app.inject({ ...upload, payload: "short" })).statusCode, 403);
  assert.equal((await app.inject({ ...upload, url: signed(Date.now() - 1000) })).statusCode, 403);
  assert.equal((await app.inject({ ...upload, headers: { origin: "https://example.test" } })).statusCode, 403);
  assert.equal((await app.inject(upload)).statusCode, 200);
  assert.equal((await app.inject(url)).statusCode, 403);
  assert.equal((await app.inject({ url: path, headers })).body, "test");
});
