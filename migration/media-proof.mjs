import { readFileSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import assert from "node:assert/strict";
import { digest, read, load } from "./convert.mjs";
const base = resolve(process.env.M),
  root = resolve(process.env.MIGRATION_ROOT || base),
  archive = join(base, "backups");
const target = join(base, "work", "objects-current"),
  summary = {};
for (const name of [
  "running-objects",
  "cleanup-objects",
  "public",
  "running-public",
  "wordpress",
  "migrations",
  "cleanup-postgres19",
]) {
  const hashes = read(join(archive, name + ".sha256.json"));
  const files = Object.entries(hashes);
  assert(files.length);
  let exact = 0,
    bytes = 0;
  for (const [rel, hash] of files) {
    const path = join(archive, name, rel);
    assert(path.startsWith(join(archive, name) + "/"));
    const buf = readFileSync(path);
    assert.equal(digest(buf), hash);
    if (name.endsWith("-objects")) assert.equal(digest(readFileSync(join(target, rel))), hash);
    if (name === "public") assert.equal(digest(readFileSync(join("public", rel))), hash);
    if (name === "cleanup-postgres19")
      assert.equal(digest(readFileSync(join("../king_web-cleanup/.local/db", rel))), hash);
    exact++;
    bytes += buf.length;
  }
  summary[name] = { exact, bytes };
}
for (const label of ["running", "cleanup"]) {
  const { data } = load(join(root, "backups", label));
  const originals = data.media.filter((m) => ["ready", "preserved"].includes(m.state));
  let matches = 0,
    inventoryCovered = 0;
  for (const m of originals) {
    const path = join(target, "king-private", "original", m.id, m.version + "._S3rver_object");
    if (digest(readFileSync(path)) === m.checksum) matches++;
  }
  const other = read(join(root, "backups", label === "running" ? "cleanup" : "running", "media.json"));
  const inventory = data.media.filter((m) => m.state === "inventory");
  for (const m of inventory)
    if (
      other.some(
        (row) =>
          row.source === m.source &&
          row.checksum === m.checksum &&
          ["ready", "preserved"].includes(row.state),
      )
    )
      inventoryCovered++;
  summary[label] = { originals: originals.length, matches, inventory: inventory.length, inventoryCovered };
}
writeFileSync(join(root, "reports", "media-proof.json"), JSON.stringify(summary, null, 2), { mode: 0o600 });
console.log(summary);
for (const s of [summary.running, summary.cleanup])
  assert(s.originals === s.matches && s.inventory === s.inventoryCovered);
