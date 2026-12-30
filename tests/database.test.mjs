import { test } from "node:test";
import assert from "node:assert/strict";
import { tsImport } from "tsx/esm/api";
import { readFile } from "node:fs/promises";

const { databaseOptions } = await tsImport("../server/database.ts", import.meta.url);

test("PostgreSQL has no implicit, socket or loopback target", () => {
  for (const host of ["", "localhost", "localhost.", "db.localhost", "127.0.0.1",
    "127.1", "127.0.0.2", "2130706433", "0.0.0.0", "[::1]", "[::]", "[::ffff:127.0.0.1]", "%2Ftmp"]) {
    assert.throws(() => databaseOptions("postgresql://app:fixture@" + host + "/site"), /remote PostgreSQL/, host);
  }
  assert.throws(() => databaseOptions(undefined), /remote PostgreSQL/);
});

test("Only explicit remote PostgreSQL settings with verified TLS reach pg", () => {
  const url = "postgresql://app:fixture@db.example.test:5433/site";
  const config = databaseOptions(url + "?sslmode=require");
  assert.equal(config.host, "db.example.test");
  assert.equal(config.database, "site");
  assert.equal(config.port, 5433);
  assert.equal(config.ssl.rejectUnauthorized, true);
  for (const query of ["host=localhost", "hostaddr=127.0.0.1", "sslmode=disable", "ssl=no-verify"]) {
    assert.throws(() => databaseOptions(url + "?" + query), /remote PostgreSQL/);
  }
  assert.throws(() => databaseOptions("postgres://app:fixture@bad host/db"),
    err => !err.message.includes("fixture"));
});

test("Rehearsal tools are disabled and npm scripts never load the old local environment", async () => {
  const pkg = JSON.parse(await readFile("package.json", "utf8"));
  for (const command of Object.values(pkg.scripts)) assert(!command.includes(".local/env"));
  for (const file of ["local/start.mjs", "local/backup.mjs", "scripts/verify.ts"]) {
    assert.match(await readFile(file, "utf8"), /^import ".*database-disabled\.mjs";/);
  }
  await assert.rejects(import("../local/database-disabled.mjs"), /Local PostgreSQL is disabled/);
});
