// A dedicated disposable MySQL process for the explicit panel demo.
// Never reads an application database, environment credential or existing datadir.
import { mkdtempSync, rmSync, readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { randomBytes } from "node:crypto";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { setTimeout as sleep } from "node:timers/promises";
import { drizzle } from "drizzle-orm/mysql2";
import { client, createDatabase } from "../../server/mysql";
export const env = process.env,
  origin = "http://127.0.0.1:5196",
  hosted = false,
  prod = false;
if (
  env.ORIGIN !== origin ||
  env.NODE_ENV !== "development" ||
  env.DATABASE_URL ||
  env.SMTP_URL ||
  env.S3_ENDPOINT !== origin ||
  !env.PANEL_MYSQL_BASE
)
  throw Error("Use isolated panel launcher");
const base = resolve(env.PANEL_MYSQL_BASE),
  dir = mkdtempSync("/private/tmp/ka-panel-");
const socketPath = dir + "/mysql.sock";
const args = [
  "--no-defaults",
  "--basedir=" + base,
  "--datadir=" + dir + "/data",
  "--socket=" + socketPath,
  "--skip-networking",
  "--mysqlx=OFF",
  "--secure-file-priv=NULL",
  "--skip-log-bin",
  "--log-error=" + dir + "/mysql.log",
  "--pid-file=" + dir + "/mysql.pid",
];
execFileSync(base + "/bin/mysqld", [...args, "--initialize"], { stdio: "ignore" });
const pass = readFileSync(dir + "/mysql.log", "utf8").match(
  /temporary password is generated for root@localhost: (.+)/,
)?.[1];
if (!pass) throw Error("Demo initialization failed");
const proc = spawn(base + "/bin/mysqld", args, { stdio: "ignore" });
const terminate = () => {
  if (proc.exitCode === null && !proc.killed) proc.kill("SIGTERM");
};
process.once("exit", terminate);
const done = once(proc, "exit");
const password = randomBytes(32).toString("hex");
try {
  for (
    let i = 0;
    i < 150 && !readFileSync(dir + "/mysql.log", "utf8").includes("ready for connections");
    i++
  ) {
    if (proc.exitCode !== null) throw Error("Demo failed to start");
    await sleep(100);
  }
  if (!existsSync(socketPath)) throw Error("No demo socket");
  const input =
    "alter user current_user() identified by '" +
    randomBytes(32).toString("hex") +
    "';create database demo; use demo;\n" +
    readFileSync("migration/schema.sql", "utf8") +
    "alter table posts add check (live is null and published is null and status <> 'published'); alter table sections add check(live=1);" +
    "create user 'demo'@'localhost' identified by '" +
    password +
    "'; grant select,insert,update,delete on demo.* to 'demo'@'localhost';";
  execFileSync(
    base + "/bin/mysql",
    ["--no-defaults", "--connect-expired-password", "--socket=" + socketPath, "-uroot"],
    { input, env: { MYSQL_PWD: pass }, stdio: ["pipe", "ignore", "pipe"] },
  );
} catch {
  terminate();
  await done;
  throw Error("Could not create isolated demo schema");
}
export const driver = createDatabase({ socketPath, user: "demo", password, database: "demo" }, 10);
export const pool = client(driver);
export const db = drizzle(driver, { mode: "default" });
export const ping = () => pool.query("select 1");
export async function tx<T>(fn: (c: typeof pool) => Promise<T>) {
  const connection = await new Promise<import("mysql2").PoolConnection>((resolve, reject) =>
    driver.getConnection((e, c) => (e ? reject(e) : resolve(c))),
  );
  const c = client(connection);
  try {
    await c.query("begin");
    const result = await fn(c);
    await c.query("commit");
    return result;
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    connection.release();
  }
}
export const memory = {
  query: pool.query,
  transaction: tx,
  async close() {
    await driver.promise().end();
    terminate();
    await done;
    // Only the mkdtemp directory of the just-closed demo can be discarded.
    if (/^\/private\/tmp\/ka-panel-[a-zA-Z0-9]{6}$/.test(dir)) rmSync(dir, { recursive: true });
  },
};
