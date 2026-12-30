import mysql from "mysql2/promise";
import { join, resolve } from "node:path";
import { existsSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import assert from "node:assert/strict";
import { load, merged, ddl, digest, q, keyOf, read } from "./convert.mjs";
process.umask(0o077);
const root = resolve(process.env.MIGRATION_ROOT || process.env.M || "");
assert(!root.startsWith(process.cwd()) && existsSync(join(root, "backups")));
const [mode = "dry-run", label = "combined", name = "ka_" + label] = process.argv.slice(2);
assert(["dry-run", "import", "verify"].includes(mode));
assert(["combined", "running", "cleanup"].includes(label) && /^ka_[a-z0-9_]{1,52}$/.test(name));
const work = join(root, "work"),
  reports = join(root, "reports"),
  backup = join(root, "backups");
const input = (s) => load(join(backup, s));
const snapshot = label === "combined" ? merged(input("running"), input("cleanup"), reports) : input(label);
const { manifest: m, data } = snapshot;
const { order, create, late } = ddl(snapshot, label === "combined");
const identity = digest(JSON.stringify([m.tables, create, late]));
const journal = join(work, name + ".progress.json");
const schema = join(reports, name + "-schema.sql");
writeFileSync(
  schema,
  ["SET NAMES utf8mb4", "SET time_zone = '+00:00'", ...create, ...late].join(";\n") + ";\n",
);
const total = Object.values(data).reduce((s, r) => s + r.length, 0);
const save = (file, x) => {
  writeFileSync(file + ".tmp", JSON.stringify(x, null, 2));
  renameSync(file + ".tmp", file);
};
const normalize = (v, c) => {
  if (v == null) return null;
  if (c.typ === "timestamptz") {
    const a = String(v).match(/^(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d)(?:\.(\d{1,6}))?(?:\+00)?$/);
    assert(a && Number(a[1].slice(0, 4)) >= 1000, c.t + " timestamp");
    return a[1] + "." + (a[2] || "").padEnd(6, "0");
  }
  if (c.typ === "bool") {
    assert(["t", "f", "0", "1", "true", "false"].includes(String(v)));
    return ["t", "1", "true"].includes(String(v)) ? "1" : "0";
  }
  if (c.typ === "float4") {
    const n = Math.fround(Number(v));
    assert(Number.isFinite(n));
    return String(n);
  }
  return String(v);
};
const cols = (t) => m.schema.columns.filter((c) => c.t === t);
const canonical = (r, cc) => cc.map((c) => normalize(r[c.c], c));
for (const t of order) {
  const cc = cols(t),
    pk = m.tables[t].pk;
  assert(new Set(data[t].map((r) => keyOf(pk, r))).size === data[t].length);
  for (const row of data[t]) canonical(row, cc);
}
for (const k of m.schema.constraints.filter((c) => c.kind === "f")) {
  const valid = new Set(data[k.parent].map((row) => keyOf(k.refs, row)));
  assert(
    data[k.t].every((row) => k.cols.some((col) => row[col] === null) || valid.has(keyOf(k.cols, row))),
    k.name,
  );
}
console.log(mode, name, order.length, total, identity.slice(0, 12));
if (mode === "dry-run") {
  save(join(work, name + ".dry.json"), { identity, total });
  process.exit(0);
}
if (mode === "import")
  assert.equal(read(join(work, name + ".dry.json")).identity, identity, "Dry-run required");
const cfg = readFileSync(join(work, "mysql.cnf"), "utf8").split("\n");
const config = (k) => cfg.find((l) => l.startsWith(k + "=")).slice(k.length + 1);
const db = await mysql.createConnection({
  socketPath: config("socket"),
  user: config("user"),
  password: config("password"),
  charset: "utf8mb4",
  dateStrings: true,
  supportBigNumbers: true,
  bigNumberStrings: true,
});
let phase = "opening";
const rows = async (sql, params = []) => (await db.query(sql, params))[0];
const report = { name, identity, total, tables: {}, foreignKeys: {}, verified: false };
try {
  await rows("SET SESSION time_zone='+00:00'");
  const [server] = await rows("SELECT @@version version,@@sql_mode modes,@@server_uuid id");
  assert(server.modes.includes("STRICT_") && !server.modes.includes("NO_BACKSLASH_ESCAPES"));
  const exists = (
    await rows("select schema_name from information_schema.schemata where schema_name=?", [name])
  ).length;
  let progress = { identity, server: server.id, ddl: 0, late: 0, batch: 0 };
  if (mode === "import") {
    if (!exists) {
      assert(!existsSync(journal));
      await rows("CREATE DATABASE " + q(name) + " CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin");
      await rows("USE " + q(name));
      await rows(
        "CREATE TABLE _migration_progress (id int primary key, digest char(64), batch int not null) ENGINE=InnoDB",
      );
      await rows("INSERT INTO _migration_progress VALUES(1,?,0)", [identity]);
      save(journal, progress);
    } else {
      progress = read(journal);
      assert(progress.identity === identity && progress.server === server.id);
      await rows("USE " + q(name));
      const [p] = await rows("SELECT * FROM _migration_progress WHERE id=1");
      assert(p.digest === identity);
      progress.batch = p.batch;
    }
    for (let i = progress.ddl; i < create.length; i++) {
      phase = "create " + order[i];
      await rows(create[i]);
      progress.ddl = i + 1;
      save(journal, progress);
    }
    let seq = 0;
    for (const t of order) {
      const cc = cols(t);
      for (let start = 0; start < data[t].length; start += 100) {
        if (++seq <= progress.batch) continue;
        phase = t + " batch " + seq;
        const values = data[t].slice(start, start + 100).map((r) => canonical(r, cc));
        for (let retry = 0; ; retry++) {
          try {
            await db.beginTransaction();
            await rows("INSERT INTO " + q(t) + " (" + cc.map((c) => q(c.c)).join(",") + ") VALUES ?", [
              values,
            ]);
            const control = await rows(
              "UPDATE _migration_progress SET batch=? WHERE id=1 AND batch=? AND digest=?",
              [seq, seq - 1, identity],
            );
            assert.equal(control.affectedRows, 1);
            await db.commit();
            progress.batch = seq;
            save(journal, progress);
            break;
          } catch (e) {
            await db.rollback();
            if (![1205, 1213].includes(e.errno) || retry >= 3) throw e;
            console.warn("Retry", phase, retry + 1, e.code);
            await new Promise((r) => setTimeout(r, 100 * 2 ** retry));
          }
        }
      }
    }
    for (let i = progress.late; i < late.length; i++) {
      phase = "constraint " + i;
      await rows(late[i]);
      progress.late = i + 1;
      save(journal, progress);
    }
  } else {
    assert(exists);
    await rows("USE " + q(name));
  }
  await rows("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ");
  await rows("START TRANSACTION WITH CONSISTENT SNAPSHOT, READ ONLY");
  for (const t of order) {
    phase = "verify " + t;
    const cc = cols(t),
      key = (r) => keyOf(m.tables[t].pk, r);
    const actual = await rows("SELECT * FROM " + q(t));
    const source = new Map(data[t].map((r) => [key(r), digest(JSON.stringify(canonical(r, cc)))]));
    const target = new Map(actual.map((r) => [key(r), digest(JSON.stringify(canonical(r, cc)))]));
    const missing = [...source.keys()].filter((k) => !target.has(k)).length;
    const extra = [...target.keys()].filter((k) => !source.has(k)).length;
    const mismatches = [...target].filter(([k, v]) => source.has(k) && source.get(k) !== v).length;
    const checksum = (map) =>
      digest(JSON.stringify([...map].sort(([a], [b]) => (a === b ? 0 : a < b ? -1 : 1))));
    const duplicates = actual.length - target.size,
      srcHash = checksum(source),
      destHash = checksum(target);
    report.tables[t] = {
      columns: cc.length,
      source: source.size,
      target: actual.length,
      missing,
      extra,
      duplicates,
      mismatches,
      srcHash,
      destHash,
      ok: srcHash === destHash && duplicates === 0,
    };
  }
  for (const k of m.schema.constraints.filter((c) => c.kind === "f")) {
    phase = "verify " + k.name;
    const [r] = await rows(
      "SELECT count(*) n FROM " +
        q(k.t) +
        " a LEFT JOIN " +
        q(k.parent) +
        " b ON " +
        k.cols.map((c, i) => "a." + q(c) + "=b." + q(k.refs[i])).join(" AND ") +
        " WHERE " +
        k.cols.map((c) => "a." + q(c) + " IS NOT NULL").join(" AND ") +
        " AND b." +
        q(k.refs[0]) +
        " IS NULL",
    );
    report.foreignKeys[k.name] = Number(r.n);
  }
  if (label === "combined" && !m.tables.wordpress_imports) {
    for (const t of ["wordpress_imports", "wordpress_redirects"]) {
      const [count] = await rows("SELECT COUNT(*) n FROM " + q(t));
      assert.equal(Number(count.n), 0, "Expected empty extension " + t);
    }
  }
  phase = "verify counters";
  await rows("SET SESSION information_schema_stats_expiry=0");
  const metadata = await rows(
    "select table_name t,auto_increment n,engine as storage_engine from information_schema.tables where table_schema=database() and table_type='BASE TABLE'",
  );
  assert(metadata.every((t) => t.storage_engine === "InnoDB"));
  for (const seq of m.schema.sequences) {
    const t = seq.sequencename.replace(/_id_seq$/, "");
    const current = metadata.find((x) => x.t === t);
    assert(current && BigInt(current.n) > BigInt(seq.last_value || 0), t + " sequence");
  }
  phase = "verify triggers";
  const [triggers] = await rows(
    "select count(*) n from information_schema.triggers where trigger_schema=database() and event_object_table in ('revisions','section_history')",
  );
  assert.equal(Number(triggers.n), 4);
  await rows("select id from published limit 0");
  await db.commit();
  report.verified =
    Object.values(report.tables).every((t) => t.ok) &&
    Object.values(report.foreignKeys).every((n) => n === 0);
  save(join(reports, name + ".json"), report);
  console.log(
    report.verified ? "VERIFIED" : "MISMATCH",
    Object.keys(report.tables).filter((k) => !report.tables[k].ok),
  );
  if (!report.verified) process.exitCode = 1;
} catch (e) {
  console.error(phase, e.code ?? e.name, e.errno ?? "");
  save(join(reports, name + "-failure.json"), { phase, code: e.code, errno: e.errno, time: new Date() });
  process.exitCode = 1;
} finally {
  await db.end();
}
