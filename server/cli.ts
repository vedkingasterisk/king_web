import { readdir, readFile } from "node:fs/promises";
import { pool, register, recover, hash, check } from "./core";
import { z } from "zod";
const action = process.argv[2];
if (action === "migrate") {
  // The PostgreSQL ledger remains immutable. Provision a fresh MySQL target via migration/transfer.mjs.
  const ledger = (await pool.query("select name,checksum from migrations")).rows;
  const expected = (await readdir("server/migrations")).filter(
    (name) => name.endsWith(".sql") && name !== "006_wordpress.sql",
  );
  check(
    ledger.length === expected.length && ledger.every((row) => expected.includes(row.name)),
    "Unexpected source migration history",
  );
  for (const row of ledger) {
    check(
      row.checksum === hash(await readFile("server/migrations/" + row.name, "utf8")),
      "Migration checksum changed",
    );
  }
  await pool.query("select wp_id from wordpress_imports limit 0");
  await pool.query("select id from published limit 0");
  console.log("MySQL baseline verified. No schema changes applied.");
} else if (action === "owner") {
  const email = z.email().parse(process.argv[3]);
  await register(email, "owner");
  await recover(email);
  console.log("Check your email for the one-time setup link");
} else if (action === "seed") await (await import("./import")).seed(process.argv.includes("--dry-run"));
else throw Error("Expected migrate, seed or owner");
await pool.end();
