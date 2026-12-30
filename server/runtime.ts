import pg from "pg";
import { remoteDatabase } from "./database";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { z } from "zod";
export const env = process.env,
  prod = env.NODE_ENV === "production";
if (!prod)
  throw Error(
    "The backend requires NODE_ENV=production and remote PostgreSQL.",
  );
export const origin = z.url().parse(env.ORIGIN);
if (origin !== new URL(origin).origin)
  throw Error("Use the exact ORIGIN without a trailing slash");
for (const value of [env.ASSET_URL, env.S3_ENDPOINT]) {
  const url = new URL(z.url().parse(value));
  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    (prod && url.protocol !== "https:")
  )
    throw Error("Check asset and storage URLs");
}
if (
  prod &&
  (!origin.startsWith("https://") ||
    !env.SMTP_URL ||
    !env.ASSET_URL ||
    !env.NOTIFY_TO ||
    !env.SCANNER ||
    !env.MAIL_FROM ||
    env.S3_GATE)
)
  throw Error("Production configuration incomplete");
export const pool = new pg.Pool({
  ...(await remoteDatabase(
    process.argv[2] === "migrate"
      ? env.MIGRATION_URL || env.DATABASE_URL
      : env.DATABASE_URL,
  )),
  max: 10,
});
export const db = drizzle(pool);
export const ping = () => db.execute(sql`select 1`);
export type Client = Pick<pg.PoolClient, "query">;
export async function tx<T>(fn: (c: Client) => Promise<T>) {
  const c = await pool.connect();
  try {
    await c.query("begin");
    const result = await fn(c);
    await c.query("commit");
    return result;
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}
