// Use --env-file with an explicit PGHOST, PGDATABASE, PGUSER and PGPORT.
import pg from "pg";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

process.umask(0o077);
const [dir, mode = "backup"] = process.argv.slice(2);
const dest = resolve(dir);
assert(!dest.startsWith(process.cwd() + "/") && ["backup", "verify", "recheck"].includes(mode));
for (const key of ["PGHOST", "PGPORT", "PGUSER", "PGDATABASE"]) assert(process.env[key]);
const hash = (x) => createHash("sha256").update(x).digest("hex");
const id = (s) => '"' + s.replaceAll('"', '""') + '"';
const db = new pg.Client({
  options:
    "-c default_transaction_read_only=on -c timezone=UTC -c datestyle=ISO,YMD -c extra_float_digits=3",
});
async function main() {
  await db.connect();
  const rows = async (sql, params = []) => (await db.query(sql, params)).rows;
  await rows("begin isolation level repeatable read read only");
  const [meta] = await rows(
    "select current_setting('server_version') version,current_setting('transaction_read_only') readonly,pg_database_size(current_database())::text bytes,now() snapshot,pg_export_snapshot() token",
  );
  assert.equal(meta.readonly, "on");
  const schemas = await rows(
    "select nspname from pg_namespace where nspname not like 'pg_%' and nspname<>'information_schema'",
  );
  const objects = await rows(
    "select c.relname name,c.relkind kind,c.relrowsecurity rls,pg_total_relation_size(c.oid)::text bytes from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','p','f','v','m','S') order by 1",
  );
  const schema = {
    schemas,
    columns: await rows(
      "select table_name t,column_name c,udt_name typ,is_nullable nullable,column_default def,character_maximum_length length,is_identity,is_generated,generation_expression from information_schema.columns where table_schema='public' order by table_name,ordinal_position",
    ),
    constraints:
      await rows(`select r.relname t,con.conname name,con.contype kind,pg_get_constraintdef(con.oid) ddl,
    array(select a.attname::text from unnest(con.conkey) with ordinality k(num,idx) join pg_attribute a on a.attrelid=r.oid and a.attnum=k.num order by idx) cols,
    f.relname parent,array(select a.attname::text from unnest(con.confkey) with ordinality k(num,idx) join pg_attribute a on a.attrelid=f.oid and a.attnum=k.num order by idx) refs
    from pg_constraint con join pg_class r on con.conrelid=r.oid left join pg_class f on con.confrelid=f.oid where r.relnamespace='public'::regnamespace order by 1,2`),
    indexes: await rows(
      "select tablename,indexname,indexdef from pg_indexes where schemaname='public' order by 1,2",
    ),
    views: await rows("select viewname,definition from pg_views where schemaname='public' order by 1"),
    triggers: await rows(
      "select tgname,pg_get_triggerdef(oid) ddl from pg_trigger where not tgisinternal order by 1",
    ),
    functions: await rows(
      "select proname,pg_get_functiondef(oid) ddl from pg_proc where pronamespace='public'::regnamespace and prokind in ('f','p') order by 1",
    ),
    policies: await rows("select * from pg_policies where schemaname='public'"),
    extensions: await rows("select extname,extversion from pg_extension order by 1"),
    types: await rows(
      "select typname,typtype from pg_type where typnamespace='public'::regnamespace and typtype in ('e','d','r')",
    ),
    sequences: await rows(
      "select sequencename,start_value,increment_by,last_value from pg_sequences where schemaname='public' order by 1",
    ),
  };
  if (mode === "backup") {
    mkdirSync(dest, { mode: 0o700 });
    execFileSync(
      join(process.env.PG_BIN || "", "pg_dump"),
      [
        "--no-password",
        "--format=custom",
        "--snapshot=" + meta.token,
        "--file=" + join(dest, "source.dump"),
        process.env.PGDATABASE,
      ],
      { env: { ...process.env, PGOPTIONS: "-c default_transaction_read_only=on" }, stdio: "pipe" },
    );
  }
  assert.deepEqual(
    schemas.map((x) => x.nspname),
    ["public"],
  );
  const tables = {};
  for (const o of objects.filter((x) => x.kind === "r")) {
    const t = o.name,
      cols = schema.columns.filter((c) => c.t === t);
    const pk = schema.constraints.find((k) => k.kind === "p" && k.t === t)?.cols;
    assert(pk?.length, "No primary key in " + t);
    const sql =
      "select " +
      cols.map(({ c }) => id(c) + "::text as " + id(c)).join(",") +
      " from public." +
      id(t) +
      " order by " +
      pk.map(id).join(",");
    const data = await rows(sql);
    const encoded = JSON.stringify(data);
    tables[t] = { columns: cols.length, rows: data.length, pk, checksum: hash(encoded) };
    if (mode === "backup") writeFileSync(join(dest, t + ".json"), encoded, { flag: "wx" });
  }
  await rows("commit");
  const dump = join(dest, "source.dump");
  const manifest = { meta, objects, schema, tables, dumpHash: hash(readFileSync(dump)) };
  const f = join(dest, "manifest.json");
  if (mode === "backup") writeFileSync(f, JSON.stringify(manifest, null, 2), { flag: "wx" });
  else {
    const expected = JSON.parse(readFileSync(f));
    const issues = Object.keys({ ...expected.tables, ...tables }).filter(
      (k) => JSON.stringify(expected.tables[k]) !== JSON.stringify(tables[k]),
    );
    const diffs = Object.keys(schema).filter(
      (k) => JSON.stringify(schema[k]) !== JSON.stringify(expected.schema[k]),
    );
    const pass = !issues.length && !diffs.length && expected.dumpHash === manifest.dumpHash;
    console.log(mode, { pass, issues, diffs });
    writeFileSync(
      join(dest, mode + ".json"),
      JSON.stringify({ pass, issues, diffs, time: new Date(), dumpHash: manifest.dumpHash, tables }),
    );
    if (!pass) process.exitCode = 1;
  }
  console.log(
    meta.version,
    meta.bytes,
    statSync(dump).size,
    Object.keys(tables).length,
    Object.values(tables).reduce((a, b) => a + b.rows, 0),
  );
}
try {
  await main();
} catch (e) {
  console.error("Snapshot stopped", e.code, e.message.split("\n")[0].slice(0, 100));
  process.exitCode = 1;
} finally {
  await db.end();
}
