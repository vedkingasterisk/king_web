import { client as wrap, createDatabase, remoteMysql, lab } from "../server/mysql";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { inventory, routes } from "../server/import";
import { mismatchedSnapshots } from "../server/legacy-target";

async function inspect() {
  const expected = process.argv.find((s) => s.startsWith("--database="))?.slice(11);
  const config = process.env.MYSQL_REHEARSAL === "1" ? lab(process.env) : await remoteMysql(process.env);
  if (!expected || config.database !== expected) throw Error("Confirm --database=NAME");
  const { summary, assets, imported, sourcesList } = await inventory();
  const pool = createDatabase(config, 3);
  const conn = await new Promise<import("mysql2").PoolConnection>((resolve, reject) =>
    pool.getConnection((e, c) => (e ? reject(e) : resolve(c))),
  );
  const client = wrap(conn);
  try {
    await client.query("start transaction read only");
    const {
      rows: [target],
    } = await client.query(
      "select database() as name, exists(select 1 from information_schema.tables where table_schema=database() and table_name='migrations') as tracked",
    );
    if (target.name !== expected || !target.tracked) {
      console.error("Target mismatch or no visible migrations table. Review the schema before proceeding.");
      return false;
    }
    const { rows } = await client.query("select name, checksum from migrations");
    const checksums = new Map(rows.map((r) => [r.name, r.checksum]));
    const files = (await readdir("server/migrations")).filter(
      (f) => f.endsWith(".sql") && f !== "006_wordpress.sql",
    );
    const problems: string[] = [];
    for (const file of files) {
      const digest = createHash("sha256")
        .update(await readFile("server/migrations/" + file))
        .digest("hex");
      if (checksums.get(file) !== digest) problems.push(file);
    }
    if (problems.length || checksums.size !== files.length) {
      console.error("Migration history differs.", { missingOrChanged: problems, applied: checksums.size });
      return false;
    }
    // Return counts only. Never fetch user, inquiry, or application details.
    const {
      rows: [result],
    } = await client.query(
      `
      with required as (
        select * from json_table($4,'$[*]' columns(source varchar(600) character set utf8mb4 collate utf8mb4_0900_bin path '$.source',checksum varchar(128) character set utf8mb4 collate utf8mb4_0900_bin path '$.checksum')) expected
      )
      select
        (select count(*) from json_table($1,'$[*]' columns(path varchar(700) character set utf8mb4 collate utf8mb4_0900_bin path '$')) r
          where not exists(select 1 from paths p where p.path=r.path and p.kind='static')) as missing_routes,
        (select count(*) from json_table($2,'$[*]' columns(name varchar(640) character set utf8mb4 collate utf8mb4_0900_bin path '$')) item
          where not exists(select 1 from sections s join section_history h on h.name=s.name and h.version=s.live
            where s.name=item.name)) as missing_sections,
        (select count(*) from json_table($3,'$[*]' columns(path varchar(700) character set utf8mb4 collate utf8mb4_0900_bin path '$')) a
          where not exists(select 1 from legacy l join legacy_snapshots s using(path) join paths p using(path)
            where l.path=a.path and l.state='verified' and p.kind='legacy')
          and not exists(select 1 from wordpress_imports w join published b on b.id=w.post
            join snapshots s on s.post=b.id and s.version=b.live
            where w.path=a.path and w.state='imported')) as unverified_articles,
        (select count(*) from wordpress_imports where state='review') as held_wordpress_articles,
        (select count(*) from required r left join media m using(source)
          where m.checksum is null or m.state not in ('ready','preserved')
          or (r.checksum is not null and r.checksum<>m.checksum)
          or (m.state='ready' and not exists(select 1 from variants v where v.media=m.id and v.version=m.version))
        ) as incomplete_media,
        (select count(*) from jobs where state='failed' or (state='running' and updated<now()-interval 10 minute)
          or (state='waiting' and at<now()-interval 10 minute)) as failed_or_delayed_jobs,
        (not exists(select 1 from staff where role='owner' and active)) as missing_owner
    `,
      [
        routes,
        sourcesList.map(([key]) => key),
        imported.map((p) => p.path),
        [...assets].map(([source, m]) => ({ source, checksum: m.checksum ?? null })),
      ],
    );
    result.snapshots_with_local_or_wrong_origin = await mismatchedSnapshots(client, process.env.ORIGIN);
    console.log("Read-only database checks", result);
    return (
      !summary.missing.length &&
      !summary.missingLocalRefs.length &&
      Object.values(result).every((count) => count === 0)
    );
  } finally {
    try {
      await client.query("rollback");
    } finally {
      conn.release();
      await pool.promise().end();
    }
  }
}
try {
  if (!(await inspect())) process.exitCode = 1;
} catch (error) {
  // Connection and driver errors may contain secrets or server details.
  console.error(
    "Inspection failed. Check database access, schema and source files.",
    (error as any)?.code || "",
  );
  process.exitCode = 1;
}
