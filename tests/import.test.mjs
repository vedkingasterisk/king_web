import { test } from "node:test";
import assert from "node:assert/strict";
import { tsImport } from "tsx/esm/api";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash, randomUUID } from "node:crypto";

const { inventory, routes, sources } = await tsImport("../server/import.ts", import.meta.url);
const { archiveReader } = await tsImport("../server/archive-media.ts", import.meta.url);
async function fixture(t) {
  const dir = await mkdtemp(join(tmpdir(), "king-inventory-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

test("Content inventory covers site routes, project tours and shipped media without DB access", async t => {
  const { assets, summary } = await inventory(await fixture(t));
  assert.equal(new Set(routes).size, routes.length);
  for (const path of routes) assert.ok(sources["seo:" + path]);
  for (const name of ["SERVICES_INDEX", "SOLUTIONS_INDEX", "projectTours"]) assert.ok(sources[name]);
  assert.equal(summary.missing.length, summary.archive);
  assert.deepEqual(summary.missingLocalRefs, []);
  assert.equal(assets.get("/images/sora/sora-point.svg").mime, "image/svg+xml");
  for (const [path, asset] of assets) if (path.startsWith("/")) {
    assert.ok(asset.bytes > 0 && asset.mime, path);
    assert.match(asset.checksum, /^[0-9a-f]{64}$/);
  }
});

test("Reject conflicting article copies before seeding", async t => {
  const dir = await fixture(t);
  const link = "https://kingasterisk.com/sample/";
  await writeFile(join(dir, "wp.json"), JSON.stringify([{link, id:1}, {link, id:2}]));
  await assert.rejects(inventory(dir), /Conflicting archive/);
});

test("Media recovery excludes staff uploads and rejects changed originals", async t => {
  const dir = await fixture(t);
  const id = randomUUID();
  const source = "https://kingasterisk.com/wp-content/uploads/2026/image.png";
  const checksum = createHash("sha256").update("fixture").digest("hex");
  const item = { id, source, version:1, checksum, owner:null };
  await writeFile(join(dir, "media.json"), JSON.stringify([item, {...item, source:source+"2", owner:"staff"}]));
  const folder = join(dir, "objects/king-private/original", id);
  await mkdir(folder, {recursive:true});
  const file = join(folder, "1._S3rver_object");
  await writeFile(file, "fixture");
  const read = await archiveReader(dir);
  assert.equal((await read(source)).toString(), "fixture");
  await assert.rejects(read(source+"2"), /No approved/);
  await writeFile(file, "modified");
  await assert.rejects(read(source), /checksum mismatch/);
});
