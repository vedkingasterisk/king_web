import mysql from "mysql2";
import { validateRemoteHost } from "./database";

export async function remoteMysql(env: NodeJS.ProcessEnv) {
  let user = env.MYSQL_USER,
    password = env.MYSQL_PASSWORD,
    host = env.MYSQL_HOST,
    port = Number(env.MYSQL_PORT || 3306),
    database = env.MYSQL_DATABASE;
  if (env.DATABASE_URL) {
    try {
      const u = new URL(env.DATABASE_URL);
      if (
        u.protocol !== "mysql:" ||
        u.search ||
        u.hash ||
        user ||
        password ||
        host ||
        database ||
        env.MYSQL_PORT
      )
        throw Error();
      user = decodeURIComponent(u.username);
      password = decodeURIComponent(u.password);
      database = decodeURIComponent(u.pathname.slice(1));
      host = u.hostname;
      port = Number(u.port || 3306);
    } catch {
      throw Error("Use one unambiguous MySQL configuration");
    }
  }
  if (
    !user ||
    !password ||
    !host ||
    !database ||
    !/^[a-zA-Z0-9_-]+$/.test(database) ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    env.MYSQL_SOCKET ||
    env.MYSQL_REHEARSAL
  )
    throw Error("Remote MySQL settings required");
  await validateRemoteHost(host);
  return { user, password, host, port, database, ssl: { rejectUnauthorized: true, verifyIdentity: true } };
}

export function lab(env: NodeJS.ProcessEnv) {
  const tag =
      env.MYSQL_DATABASE === "ka_current"
        ? "current"
        : env.MYSQL_DATABASE === "ka_test"
          ? "test"
          : env.MYSQL_DATABASE === "ka_preview"
            ? "preview"
            : "app",
    port = tag === "current" ? 5194 : tag === "app" ? 5191 : tag === "test" ? 5192 : 5193;
  const endpoint = "http://127.0.0.1:" + (port - 600);
  if (
    env.NODE_ENV !== "development" ||
    env.MYSQL_REHEARSAL !== "1" ||
    env.HOST !== "127.0.0.1" ||
    env.PORT !== String(port) ||
    env.ORIGIN !== "http://127.0.0.1:" + port ||
    env.S3_ENDPOINT !== endpoint ||
    env.ASSET_URL !== endpoint + "/king-public" ||
    !env.S3_GATE ||
    !env.MYSQL_SOCKET?.startsWith("/") ||
    env.MYSQL_DATABASE !== "ka_" + tag ||
    env.MYSQL_USER !== "lab" + tag ||
    !env.MYSQL_PASSWORD ||
    env.DATABASE_URL ||
    env.MYSQL_HOST ||
    env.SMTP_URL ||
    env.SORA_MODEL_URL ||
    env.VITE_APPLICATION_ENDPOINT
  )
    throw Error("Explicit isolated loopback rehearsal required");
  return {
    socketPath: env.MYSQL_SOCKET,
    database: env.MYSQL_DATABASE,
    user: env.MYSQL_USER,
    password: env.MYSQL_PASSWORD,
  };
}

export function createDatabase(options: mysql.PoolOptions, limit: number) {
  if (!Number.isInteger(limit) || limit < 3 || limit > 100) throw Error("Invalid MYSQL_POOL_SIZE");
  const raw = mysql.createPool({
    ...options,
    connectionLimit: limit,
    queueLimit: 40 * limit,
    timezone: "Z",
    charset: "utf8mb4_bin",
    supportBigNumbers: true,
    connectTimeout: 5000,
    multipleStatements: false,
  });
  raw.on("connection", (c) =>
    c.query(
      "SET SESSION " +
        (process.env.KING_HOSTINGER_DB === "1" ? "collation_connection='utf8mb4_nopad_bin', " : "") +
        "time_zone='+00:00', transaction_isolation='REPEATABLE-READ', group_concat_max_len=16777216, sql_mode='STRICT_ALL_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ONLY_FULL_GROUP_BY,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION'",
      (err) => {
        if (err) c.destroy();
      },
    ),
  );
  return raw;
}

const json = new Set([
  "payload",
  "theme",
  "data",
  "details",
  "listing",
  "report",
  "files",
  "widths",
  "issues",
]);
export type Client = {
  query: (statement: string, args?: unknown[]) => Promise<{ rows: any[]; rowCount: number }>;
};
export function client(connection: mysql.Pool | mysql.PoolConnection): Client {
  return {
    async query(statement, args = []) {
      // Numbered slots permit reuse. Only fixed SQL is supplied by application code.
      const bound: any[] = [];
      const dialect = process.env.KING_HOSTINGER_DB === "1"
        ? statement.replace(/for update of [a-z]+/gi,"for update")
          .replace(/for share/gi,"lock in share mode")
          .replace(" as fresh on duplicate key update theme=fresh.theme"," on duplicate key update theme=values(theme)")
          .replaceAll("utf8mb4_0900_bin","utf8mb4_nopad_bin")
        : statement;
      const sql = dialect.replace(/\$(\d+)/g, (_, index) => {
        if (Number(index) < 1 || Number(index) > args.length) throw Error("Missing SQL parameter");
        const value = args[Number(index) - 1];
        bound.push(
          value == null
            ? null
            : value instanceof Date || Buffer.isBuffer(value)
              ? value
              : typeof value === "object"
                ? JSON.stringify(value)
                : value,
        );
        return "?";
      });
      try {
        const [result, fields] = /^(begin|rollback|commit|start transaction read only)$/i.test(sql)
          ? await connection.promise().query(sql)
          : await connection.promise().execute(sql, bound);
        if (!Array.isArray(result)) return { rows: [], rowCount: result.affectedRows };
        for (const field of fields) {
          const key = field.name;
          const parse = json.has(key) || (key === "source" && field.orgTable === "wordpress_imports");
          const bool = key === "active" || key === "mfa" || key === "imported";
          if (!parse && !bool) continue;
          for (const row of result as any[]) {
            if (row[key] == null) continue;
            if (parse && typeof row[key] === "string") row[key] = JSON.parse(row[key]);
            if (bool) row[key] = !!row[key];
            if (key === "files") row.files.sort((a: any, b: any) => b.width - a.width);
          }
        }
        return { rows: result, rowCount: result.length };
      } catch (e: any) {
        if (e.code === "ER_DUP_ENTRY" && sql.endsWith("/* deduplicate */"))
          return { rows: [], rowCount: 0 };
        if (e.message === "Queue limit reached.")
          throw Object.assign(new Error("Database busy"), { statusCode: 503 });
        // mysql2 errors may include SQL and parameter values.
        throw Object.assign(new Error("MySQL statement failed (" + (e.code || "unknown") + ")"), {
          code: e.code,
        });
      }
    },
  };
}
