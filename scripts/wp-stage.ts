// Explicit, isolated staging adapter only. No defaults to production or local env files.
import { migrate, type Storage } from "../server/wordpress/importer";
import { digest, store, retry } from "../server/wordpress/discover";
import { remoteMysql } from "../server/mysql";
const env = process.env;
const name = process.argv
  .find((x) => x.startsWith("--staging-database="))
  ?.slice("--staging-database=".length);
if (
  !name ||
  !env.WP_STAGING_DATABASE_URL ||
  env.DATABASE_URL ||
  env.MIGRATION_URL ||
  !env.WP_STAGING_ORIGIN ||
  !env.WP_STAGING_ASSET_URL ||
  !env.WP_STAGING_PUBLIC_BUCKET ||
  !env.WP_STAGING_PRIVATE_BUCKET ||
  env.WP_STAGING_PUBLIC_BUCKET === env.WP_STAGING_PRIVATE_BUCKET ||
  env.WP_STAGING_DATABASE_URL === env.WP_PRODUCTION_DATABASE_URL ||
  env.ORIGIN ||
  env.ASSET_URL ||
  env.PRIVATE_BUCKET ||
  env.PUBLIC_BUCKET ||
  ["kingasterisk.com", "www.kingasterisk.com"].includes(
    new URL(env.WP_STAGING_ORIGIN).hostname,
  ) ||
  !process.argv.includes("--apply-staging")
)
  throw Error(
    "Supply the dedicated staging database, staging buckets, origin and explicit staging confirmation.",
  );
const options = await remoteMysql({...env,DATABASE_URL:env.WP_STAGING_DATABASE_URL});
if (options.database !== name) throw Error("Unexpected staging database");
Object.assign(env, {
  NODE_ENV: "production",
  DATABASE_URL: env.WP_STAGING_DATABASE_URL,
  ORIGIN: env.WP_STAGING_ORIGIN,
  ASSET_URL: env.WP_STAGING_ASSET_URL,
  PRIVATE_BUCKET: env.WP_STAGING_PRIVATE_BUCKET,
  PUBLIC_BUCKET: env.WP_STAGING_PUBLIC_BUCKET,
});
const { pool, tx, one } = await import("../server/core");
const { assetsFor, put, processFile, release } =
  await import("../server/media");
const sent = new Set<string>();
const storage: Storage = {
  async stage(key, asset, bytes, mime) {
    const source = asset.url,
      checksum = digest(bytes);
    let m = await one("select * from media where source=$1", [source]);
    if (!m){
      await pool.query(
        `insert into media(source,name,alt,mime,bytes,checksum,state,rights)
     values($1,$2,$3,$4,$5,$6,'inventory','WordPress migration')`,
        [
          source,
          new URL(source).pathname.split("/").pop() || key,
          asset.alt,
          mime,
          bytes.length,
          checksum,
        ],
      );
    m=await one("select * from media where source=$1",[source]);}
    if (m.owner || (m.checksum && m.checksum !== checksum))
      throw Error("Existing media differs");
    if (m.state !== "ready") {
      if (
        m.state !== "inventory" &&
        !(
          m.state === "processing" &&
          m.rights === "WordPress migration" &&
          m.checksum === checksum
        )
      )
        throw Error("Media in use or pending operator review");
      await retry("stage " + key, async () => {
        await put("staging/" + m.id, bytes, mime);
        await pool.query(
          `update media set mime=$2,bytes=$3,checksum=$4,state='processing',rights='WordPress migration',alt=coalesce(nullif(alt,''),$5)
          where id=$1 and state='inventory'`,
          [m.id, mime, bytes.length, checksum, asset.alt],
        );
        await processFile(m.id);
      });
    }
    const result = (await assetsFor([m.id]))[m.id];
    if (
      !result ||
      !(await one("select 1 from media where id=$1 and checksum=$2", [
        m.id,
        checksum,
      ]))
    )
      throw Error("Media integrity check failed");
    return result;
  },
  async release(selected) {
    for (const [id, media] of Object.entries(selected))
      if (!sent.has(id)) {
        await retry("publish " + id, () => release({ [id]: media }));
        sent.add(id);
      }
  },
};
const lock = await pool.connect();
try {
  const {
    rows: [target],
  } = await lock.query(
    "select database() as name,get_lock(concat(database(),'.wp_import'),0) as acquired,exists(select 1 from information_schema.tables where table_schema=database() and table_name='wordpress_imports') as migrated",
  );
  if (target.name !== name || !target.acquired || !target.migrated)
    throw Error("Staging schema, database or lock unavailable");
  const result = await migrate(
    {
      query: (q, p) => pool.query(q, p),
      transaction: (fn) => tx((c) => fn(c)),
    },
    storage,
    { origin: env.ORIGIN!, cdn: env.ASSET_URL! },
  );
  await store("staging-result", result);
  console.log(result.summary);
  if (result.summary.failed || result.summary.review) process.exitCode = 2;
} finally {
  lock.release(true);
  await pool.end();
}
