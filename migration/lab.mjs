import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync, openSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";
import { execFileSync } from "node:child_process";
const base = resolve(process.env.M),
  work = base + "/work",
  sql = (input, db) =>
    execFileSync(
      base + "/tools/mysql/bin/mysql",
      ["--defaults-extra-file=" + work + "/mysql.cnf", ...(db ? [db] : [])],
      typeof input === "string" ? { input } : { stdio: [input, "inherit", "inherit"] },
    );
const random = () => randomBytes(32).toString("hex");
const old = parseEnv(readFileSync("../king_web/.local/env", "utf8"));
if (!old.AUTH_SECRET) throw Error("Original local auth secret required");
const current = process.argv.includes("--current");
const preview = process.argv.includes("--preview");
for (const [tag, port] of current
  ? [["current", 5194]]
  : preview
    ? [["preview", 5193]]
    : [
        ["app", 5191],
        ["test", 5192],
      ]) {
  const file = work + "/" + tag + ".env",
    db = "ka_" + tag,
    user = "lab" + tag,
    pass = random();
  if (existsSync(file)) throw Error("Lab already configured");
  sql("CREATE DATABASE " + db + " CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_bin");
  sql(
    openSync(
      base +
        (preview
          ? "/reports/ka_combined-schema.sql"
          : current
            ? "/latest/backups/ka_v2_combined.sql"
            : "/backups/ka_combined.sql"),
      "r",
    ),
    db,
  );
  sql(
    "create user '" +
      user +
      "'@'localhost' identified by '" +
      pass +
      "'; grant select,insert,update,delete on `" +
      db.replace("_", "\\_") +
      "`.* to '" +
      user +
      "'@'localhost';",
  );
  const endpoint = "http://127.0.0.1:" + (port - 600);
  const settings = {
    MYSQL_SOCKET: work + "/mysql.sock",
    MYSQL_DATABASE: db,
    MYSQL_USER: user,
    MYSQL_PASSWORD: pass,
    MYSQL_REHEARSAL: 1,
    NODE_ENV: "development",
    AUTH_SECRET: tag === "app" || current ? old.AUTH_SECRET : random(),
    S3_GATE: random(),
    S3_ENDPOINT: endpoint,
    ASSET_URL: endpoint + "/king-public",
    PRIVATE_BUCKET: "king-private",
    PUBLIC_BUCKET: "king-public",
    S3_ACCESS: "S3RVER",
    S3_SECRET: "S3RVER",
    FFMPEG: resolve("local/node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg"),
    ORIGIN: "http://127.0.0.1:" + port,
    PORT: port,
    HOST: "127.0.0.1",
    ...(preview ? { WP_REHEARSAL_ROOT: work + "/wp-preview" } : {}),
    LAB_OBJECTS: work + "/objects-" + tag,
  };
  writeFileSync(
    file,
    Object.entries(settings)
      .map(([k, v]) => k + "=" + v)
      .join("\n") + "\n",
    { mode: 0o600, flag: "wx" },
  );
  console.log("Loaded", db);
}
