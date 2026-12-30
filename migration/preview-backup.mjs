import mysql from "mysql2/promise";
import { resolve, join } from "node:path";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, openSync } from "node:fs";
import { digest, q } from "./convert.mjs";
import assert from "node:assert/strict";
process.umask(0o077);
const root = resolve(process.env.MIGRATION_ROOT);
assert(!root.startsWith(process.cwd()));
const conf = join(root, "work/mysql.cnf"),
  cfg = readFileSync(conf, "utf8").split("\n");
const get = (k) => cfg.find((line) => line.startsWith(k + "=")).slice(k.length + 1);
const source = "ka_preview",
  clone = "ka_preview_restore",
  file = join(root, "backups", source + ".sql");
const connection = await mysql.createConnection({
  socketPath: get("socket"),
  user: get("user"),
  password: get("password"),
  dateStrings: true,
  bigNumberStrings: true,
  supportBigNumbers: true,
  charset: "utf8mb4",
});
const run = async (sql, params = []) => (await connection.query(sql, params))[0];
try {
  const dump = execFileSync(
    join(root, "tools/mysql/bin/mysqldump"),
    [
      "--defaults-extra-file=" + conf,
      "--single-transaction",
      "--quick",
      "--no-tablespaces",
      "--skip-add-drop-table",
      "--skip-add-locks",
      "--skip-disable-keys",
      "--skip-triggers",
      "--set-gtid-purged=OFF",
      "--column-statistics=0",
      "--hex-blob",
      "--default-character-set=utf8mb4",
      "--ignore-table=" + source + ".published",
      source,
    ],
    { maxBuffer: 256 * 1024 * 1024 },
  );
  const tail = readFileSync("migration/schema.sql", "utf8")
    .split("\n")
    .filter((l) => /^CREATE (TRIGGER|VIEW)/.test(l))
    .join("\n");
  const sql = dump.toString("utf8") + "\n" + tail + "\n";
  assert(!/^(?:DROP |TRUNCATE |USE |CREATE DATABASE|.*DEFINER=)/im.test(sql));
  writeFileSync(file, sql, { flag: "wx" });
  writeFileSync(file + ".sha256", digest(sql) + "  " + source + ".sql\n", { flag: "wx" });
  await run("create database " + q(clone) + " character set utf8mb4 collate utf8mb4_0900_bin");
  execFileSync(join(root, "tools/mysql/bin/mysql"), ["--defaults-extra-file=" + conf, clone], {
    stdio: [openSync(file, "r"), "inherit", "inherit"],
  });
  const tables = await run(
    "select table_name t from information_schema.tables where table_schema=? and table_type='BASE TABLE'",
    [source],
  );
  assert.equal(tables.length, 34);
  const report = {};
  for (const { t } of tables) {
    const hashes = async (db) =>
      (await run("select * from " + q(db) + "." + q(t))).map((r) => digest(JSON.stringify(r))).sort();
    const a = await hashes(source),
      b = await hashes(clone);
    assert.deepEqual(a, b);
    report[t] = { source: a.length, restored: b.length, hash: digest(JSON.stringify(b)) };
  }
  writeFileSync(join(root, "reports", "preview-restore.json"), JSON.stringify(report, null, 2));
  console.log(tables.length, "tables verified", report.wordpress_imports.restored, "WordPress entries");
} finally {
  await connection.end();
}
