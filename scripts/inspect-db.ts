import pg from "pg";
import { remoteDatabase } from "../server/database";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { inventory, routes } from "../server/import";
import { mismatchedSnapshots } from "../server/legacy-target";

async function inspect() {
  const expected = process.argv.find(s => s.startsWith("--database="))?.slice(11);
  const connectionString = process.env.DATABASE_URL;
  if (!expected || !connectionString || !/^postgres(ql)?:\/\//.test(connectionString) ||
      decodeURIComponent(new URL(connectionString).pathname.slice(1)) !== expected) {
    console.error("Set DATABASE_URL securely and confirm the matching --database=NAME.");
    return false;
  }
  const config = await remoteDatabase(connectionString);
  const { summary, assets, imported, sourcesList } = await inventory();
  const client = new pg.Client(config);
  await client.connect();
  try {
    await client.query("begin isolation level repeatable read read only");
    await client.query("set local statement_timeout = '15s'");
    const { rows: [target] } = await client.query(
      "select current_database() as name, to_regclass('migrations') is not null as tracked",
    );
    if (target.name !== expected || !target.tracked) {
      console.error("Target mismatch or no visible migrations table. Review the schema before proceeding.");
      return false;
    }
    const { rows } = await client.query("select name, checksum from migrations");
    const checksums = new Map(rows.map(r => [r.name, r.checksum]));
    const files = (await readdir("server/migrations")).filter(f => f.endsWith(".sql"));
    const problems: string[] = [];
    for (const file of files) {
      const digest = createHash("sha256").update(await readFile("server/migrations/" + file)).digest("hex");
      if (checksums.get(file) !== digest) problems.push(file);
    }
    if (problems.length || checksums.size !== files.length) {
      console.error("Migration history differs.", { missingOrChanged: problems, applied: checksums.size });
      return false;
    }
    // Return counts only. Never fetch user, inquiry, or application details.
    const { rows: [result] } = await client.query(`
      with required as (
        select * from unnest($4::text[], $5::text[]) as expected(source,checksum)
      )
      select
        (select count(*)::int from unnest($1::text[]) as r(path)
          where not exists(select 1 from paths p where p.path=r.path and p.kind='static')) as missing_routes,
        (select count(*)::int from unnest($2::text[]) as item(name)
          where not exists(select 1 from sections s join section_history h on h.name=s.name and h.version=s.live
            where s.name=item.name)) as missing_sections,
        (select count(*)::int from unnest($3::text[]) as a(path)
          where not exists(select 1 from legacy l join legacy_snapshots s using(path) join paths p using(path)
            where l.path=a.path and l.state='verified' and p.kind='legacy')
          and not exists(select 1 from wordpress_imports w join published b on b.id=w.post
            join snapshots s on s.post=b.id and s.version=b.live
            where w.path=a.path and w.state='imported')) as unverified_articles,
        (select count(*)::int from wordpress_imports where state='review') as held_wordpress_articles,
        (select count(*)::int from required r left join media m using(source)
          where m.checksum is null or m.state not in ('ready','preserved')
          or (r.checksum is not null and r.checksum<>m.checksum)
          or (m.state='ready' and not exists(select 1 from variants v where v.media=m.id and v.version=m.version))
        ) as incomplete_media,
        (select count(*)::int from jobs where state='failed' or (state='running' and updated<now()-interval '10 minutes')
          or (state='waiting' and at<now()-interval '10 minutes')) as failed_or_delayed_jobs,
        (not exists(select 1 from staff where role='owner' and active))::int as missing_owner
    `, [routes, sourcesList.map(([key]) => key), imported.map(p => p.path),
        [...assets.keys()], [...assets.values()].map(m => m.checksum ?? null)]);
    result.snapshots_with_local_or_wrong_origin = await mismatchedSnapshots(client, process.env.ORIGIN);
    console.log("Read-only database checks", result);
    return !summary.missing.length && !summary.missingLocalRefs.length &&
      Object.values(result).every(count => count === 0);
  } finally {
    try { await client.query("rollback"); } finally { await client.end(); }
  }
}
try {
  if (!(await inspect())) process.exitCode = 1;
} catch (error) {
  // Connection and driver errors may contain secrets or server details.
  console.error("Inspection failed. Check database access, schema and source files.",
    error instanceof pg.DatabaseError ? error.code : "");
  process.exitCode = 1;
}
