import { hostingerOptions } from "./hostinger";
import { client, createDatabase, remoteMysql, lab, type Client } from "./mysql";
export type { Client } from "./mysql";
import { drizzle } from "drizzle-orm/mysql2";
import { sql } from "drizzle-orm";
import { z } from "zod";
export const env = process.env,
  prod = env.NODE_ENV === "production";

export const origin = z.url().parse(env.ORIGIN);
if (origin !== new URL(origin).origin) throw Error("Use the exact ORIGIN without a trailing slash");
export const hosted = prod && env.KING_HOSTINGER_DB === "1";
if (hosted) {
  env.ASSET_URL = origin + "/site-media";
  env.S3_ENDPOINT = origin;
}
for (const value of [env.ASSET_URL, env.S3_ENDPOINT]) {
  const url = new URL(z.url().parse(value));
  if (url.username || url.password || url.search || url.hash || (prod && url.protocol !== "https:"))
    throw Error("Check asset and storage URLs");
}
if (
  prod &&
  (!origin.startsWith("https://") ||
    (!hosted && !env.SMTP_URL) ||
    !env.ASSET_URL ||
    ((!hosted || env.SMTP_URL) && (!env.NOTIFY_TO || !env.MAIL_FROM)) ||
    (!hosted && !env.SCANNER) ||
    env.S3_GATE)
)
  throw Error("Production configuration incomplete");
export const driver = createDatabase(
  hosted ? hostingerOptions(env) : prod ? await remoteMysql(env) : lab(env),
  Number(env.MYSQL_POOL_SIZE || 10),
);
export const pool = {
  ...client(driver),
  end: () => driver.promise().end(),
  async connect() {
    const conn = await new Promise<import("mysql2").PoolConnection>((resolve, reject) =>
      driver.getConnection((err, c) => (err ? reject(err) : resolve(c))),
    );
    let released = false;
    return {
      ...client(conn),
      release: (destroy = false) => {
        if (!released) {
          released = true;
          if (destroy) conn.destroy();
          else conn.release();
        }
      },
    };
  },
};
export const db = drizzle(driver, { mode: "default" });
export const ping = () => db.execute(sql`select 1`);
export async function tx<T>(fn: (c: Client) => Promise<T>) {
  const c = await pool.connect();
  try {
    await c.query("begin");
    const result = await fn(c);
    await c.query("commit");
    return result;
  } catch (e) {
    await c.query("rollback").catch(() => c.release(true));
    throw e;
  } finally {
    c.release();
  }
}

// Shared by the HTTP server and the optional embedded job processor.
export const workerStop = new AbortController();
