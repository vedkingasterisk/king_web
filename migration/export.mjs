import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { digest, read } from "./convert.mjs";
import assert from "node:assert/strict";
process.umask(0o077);
const root = resolve(process.env.MIGRATION_ROOT || process.env.M);
for (const label of ["running", "cleanup", "combined"]) {
  const prefix = process.env.EXPORT_PREFIX || "ka_";
  assert(/^ka_([a-z0-9]+_)?$/.test(prefix));
  const name = prefix + label;
  const verification = read(join(root, "reports", name + ".json"));
  assert(verification.verified && verification.name === name);
  const dump = execFileSync(
    join(root, "tools/mysql/bin/mysqldump"),
    [
      "--defaults-extra-file=" + join(root, "work/mysql.cnf"),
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
      "--ignore-table=" + name + "._migration_progress",
      "--ignore-table=" + name + ".published",
      name,
    ],
    { maxBuffer: 256 * 1024 * 1024 },
  );
  const tail = readFileSync(join(root, "reports", name + "-schema.sql"), "utf8")
    .split("\n")
    .filter((l) => /^CREATE (TRIGGER|VIEW)/.test(l))
    .join("\n");
  const sql = dump.toString("utf8") + "\n" + tail + "\n";
  assert(!/^(?:DROP |TRUNCATE |USE |CREATE DATABASE|.*DEFINER=)/im.test(sql));
  const file = join(root, "backups", name + ".sql");
  writeFileSync(file, sql, { flag: "wx" });
  writeFileSync(file + ".sha256", digest(sql) + "  " + name + ".sql\n");
  console.log(label, Buffer.byteLength(sql), digest(sql).slice(0, 16));
}
