import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite, type Transaction } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/node-postgres";

export const origin = "http://127.0.0.1:4186",
  prod = false,
  env = process.env;
if (
  env.ORIGIN !== origin ||
  env.DATABASE_URL ||
  env.SMTP_URL ||
  env.S3_ENDPOINT !== origin
)
  throw Error("Use the isolated panel launcher");
export const memory = new PGlite();
const context = new AsyncLocalStorage<Transaction>();
// Better Auth uses the pg client interface. Its calls during an invitation
// must share the outer transaction on PGlite's single connection.
async function query(input: any, values: unknown[] = []) {
  const text = typeof input === "string" ? input : input.text;
  const client = context.getStore() ?? memory;
  const result = await client.query(
    text,
    values.map((v) => (v === undefined ? null : v)),
    { rowMode: input.rowMode },
  );
  return {
    ...result,
    rowCount: result.affectedRows ?? result.rows.length,
    command: text.trim().split(/\s/)[0].toUpperCase(),
  };
}
export const pool = {
  query,
  connect: async () => ({ query, release() {} }),
  end: () => memory.close(),
};
export const ping = () => query("select 1");
export function tx<T>(fn: (c: typeof pool) => Promise<T>) {
  return memory.transaction((c) => context.run(c, () => fn(pool)));
}
export const db = drizzle(pool as any);
