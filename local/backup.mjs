import "./database-disabled.mjs";
// Local recovery exercise. Run with writers stopped for a consistent object snapshot.
import pg from "pg";
import { spawnSync } from "node:child_process";
import { randomBytes, createHash } from "node:crypto";
import { mkdir, writeFile, readFile, cp, readdir } from "node:fs/promises";
import { resolve, relative } from "node:path";
import assert from "node:assert/strict";
const env = process.env;
const url = new URL(env.DATABASE_URL);
assert.equal(url.host, "127.0.0.1:55474");
assert(!env.MIGRATION_URL && env.NODE_ENV !== "production");
const tables = [
  "user",
  "account",
  "twoFactor",
  "staff",
  "terms",
  "posts",
  "revisions",
  "post_terms",
  "comments",
  "paths",
  "redirects",
  "legacy",
  "legacy_snapshots",
  "sections",
  "section_history",
  "media",
  "variants",
  "media_refs",
  "submissions",
  "attachments",
  "audit",
  "jobs",
  "events",
  "daily",
  "invitations",
  "snapshots",
  "source_refs",
  "deliveries",
];
const id = () => randomBytes(6).toString("hex");
const client = new pg.Client({ connectionString: url.href });
await client.connect();
async function manifest(dir) {
  const hash = createHash("sha256");
  for (const file of (
    await readdir(dir, { recursive: true, withFileTypes: true })
  )
    .filter((f) => f.isFile())
    .map((f) => resolve(f.parentPath, f.name))
    .sort())
    hash.update(relative(dir, file)).update(await readFile(file));
  return hash.digest("hex");
}
if (process.argv[2] === "backup") {
  const label = id(),
    dir = ".local/backup-" + label;
  await mkdir(dir, { mode: 0o700 });
  await client.query("begin isolation level repeatable read read only");
  for (const t of tables) {
    const { rows } = await client.query(
      "select coalesce(json_agg(t),'[]'::json)::text payload from \"" +
        t +
        '" t',
    );
    await writeFile(dir + "/" + t + ".json", rows[0].payload, { mode: 0o600 });
  }
  await client.query("commit");
  await cp(".local/objects", dir + "/objects", { recursive: true });
  await writeFile(dir + "/objects.sha256", await manifest(dir + "/objects"));
  console.log("Backup ID", label);
} else {
  const label = process.argv[3];
  assert.match(label, /^[a-f0-9]{12}$/);
  const dir = ".local/backup-" + label,
    name = "restore_" + id(),
    out = ".local/" + name;
  await client.query("create database " + name);
  url.pathname = "/" + name;
  assert.equal(
    spawnSync(
      process.execPath,
      ["--import", "tsx", "server/cli.ts", "migrate"],
      { env: { ...env, DATABASE_URL: url.href }, stdio: "inherit" },
    ).status,
    0,
  );
  const dest = new pg.Client({ connectionString: url.href });
  await dest.connect();
  await dest.query("begin");
  let posts = [];
  for (const t of tables) {
    let payload = await readFile(dir + "/" + t + ".json", "utf8");
    if (t === "posts") {
      posts = JSON.parse(payload);
      payload = JSON.stringify(
        posts.map((p) => ({ ...p, live: null, scheduled: null })),
      );
    }
    const { rowCount } = await dest.query(
      'insert into "' +
        t +
        '" select * from json_populate_recordset(null::"' +
        t +
        '",$1::json)',
      [payload],
    );
    assert.equal(rowCount, JSON.parse(payload).length);
    if (["comments", "audit", "jobs"].includes(t))
      await dest.query(
        "select setval(pg_get_serial_sequence('" +
          t +
          "','id'),coalesce(max(id),0)+1,false) from " +
          t,
      );
  }
  for (const p of posts)
    await dest.query("update posts set live=$2,scheduled=$3 where id=$1", [
      p.id,
      p.live,
      p.scheduled,
    ]);
  await dest.query("commit");
  await dest.end();
  await cp(dir + "/objects", out, { recursive: true });
  assert.equal(
    await manifest(out),
    await readFile(dir + "/objects.sha256", "utf8"),
  );
  console.log("Restored and verified", name, out);
}
await client.end();
