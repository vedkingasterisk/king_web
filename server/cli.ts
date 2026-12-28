import { getMigrations } from "better-auth/db/migration";
import { readdir, readFile } from "node:fs/promises";
import {
  pool,
  tx,
  auth,
  register,
  recover,
  hash,
  one,
  check,
  env,
} from "./core";
import { z } from "zod";
const action = process.argv[2];
if (action === "migrate") {
  if (env.MIGRATION_URL) env.DATABASE_URL = env.MIGRATION_URL;
  await tx(async (c) => {
    await c.query("select pg_advisory_xact_lock(456781)");
    await c.query(
      "create table if not exists migrations(name text primary key,checksum text, created timestamptz default now())",
    );
    await (await getMigrations(auth.options)).runMigrations();
    for (const name of (await readdir("server/migrations")).sort()) {
      const sql = await readFile("server/migrations/" + name, "utf8");
      const found = await one(
        "select checksum from migrations where name=$1",
        [name],
        c,
      );
      if (found) {
        check(found.checksum === hash(sql), "Migration checksum changed");
        continue;
      }
      await c.query(sql);
      await c.query("insert into migrations(name,checksum) values($1,$2)", [
        name,
        hash(sql),
      ]);
      console.log("Applied", name);
    }
  });
} else if (action === "owner") {
  const email = z.email().parse(process.argv[3]);
  await register(email, "owner");
  await recover(email);
  console.log("Check captured mail for the one-time setup link");
} else if (action === "seed")
  await (await import("./import")).seed(process.argv.includes("--dry-run"));
else throw Error("Expected migrate, seed or owner");
await pool.end();
