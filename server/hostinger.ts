import type { PoolOptions } from "mysql2";

// Explicit staging deployment only. Do not change remote MySQL's TLS or lab rules.
export function hostingerOptions(env: NodeJS.ProcessEnv): PoolOptions {
  try {
    const url = new URL(env.DATABASE_URL!);
    const database = url.pathname.slice(1);
    if (env.NODE_ENV !== "production" || env.KING_HOSTINGER_DB !== "1" ||
        !/^https:\/\/[a-z0-9-]+\.hostingersite\.com$/.test(env.ORIGIN || "") ||
        !/^u\d+_kastage$/.test(database) || url.protocol !== "mysql:" ||
        !["localhost", "127.0.0.1"].includes(url.hostname) ||
        (url.port && url.port !== "3306") || url.search || url.hash ||
        url.username !== database+"app" || !url.password ||
        env.MYSQL_HOST || env.MYSQL_DATABASE || env.MYSQL_USER || env.MYSQL_PASSWORD ||
        env.MYSQL_REHEARSAL || env.MYSQL_SOCKET || env.S3_GATE) throw Error();
    return { host: "127.0.0.1", port: 3306, database, user: url.username,
      password: decodeURIComponent(url.password) };
  } catch {
    throw Error("Invalid Hostinger staging settings. Check the managed database URL and origin.");
  }
}
