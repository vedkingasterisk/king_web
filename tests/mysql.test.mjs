import { test } from "node:test";
import assert from "node:assert/strict";
import { tsImport } from "tsx/esm/api";
const { client, lab, remoteMysql } = await tsImport("../server/mysql.ts", import.meta.url);
test("MySQL fails closed for ambiguous, insecure and local production connections", async () => {
  for (const url of [
    "mysql://app:private@127.0.0.1/db",
    "mysql://app:private@localhost/db",
    "mysql://app:private@db.example.test/db?ssl=false",
    "postgresql://app:private@db.example.test/db",
    "mysql://app:private@db.example.test/",
  ]) {
    await assert.rejects(remoteMysql({ DATABASE_URL: url }), (e) => !e.message.includes("private"));
  }
  await assert.rejects(
    remoteMysql({ MYSQL_HOST: "db.example.test", DATABASE_URL: "mysql://app:private@db.example.test/db" }),
  );
  assert.throws(() => lab({ NODE_ENV: "production", MYSQL_REHEARSAL: "1" }));
});
test("MySQL uses bound values for repeat slots, data objects, dates and missing values", async () => {
  const seen = [];
  const c = client({
    promise: () => ({
      execute: async (s, p) => {
        seen.push([s, p]);
        return [[{ data: '{"test":true}', active: 1 }], [{ name: "data" }, { name: "active" }]];
      },
    }),
  });
  const input = "x' OR TRUE -- ",
    date = new Date();
  const result = await c.query("select $1,$1,$2,$3,$4", [
    input,
    { hello: "ગુજરાતી हिन्दी 💬" },
    date,
    undefined,
  ]);
  assert.deepEqual(seen, [
    ["select ?,?,?,?,?", [input, input, JSON.stringify({ hello: "ગુજરાતી हिन्दी 💬" }), date, null]],
  ]);
  assert.deepEqual(result.rows, [{ data: { test: true }, active: true }]);
  await assert.rejects(c.query("select $1"));
});
test("Only duplicate-key errors on explicit deduplication paths are suppressed", async () => {
  let code = "ER_DUP_ENTRY";
  const c = client({
    promise: () => ({
      execute: async () => {
        throw Object.assign(new Error("confidential"), { code });
      },
    }),
  });
  await assert.rejects(
    c.query("insert into t values($1)", [1]),
    (e) => e.code === code && !e.message.includes("confidential"),
  );
  const statement = "insert into t values($1) /* deduplicate */";
  assert.equal((await c.query(statement, [1])).rowCount, 0);
  code = "ER_DATA_TOO_LONG";
  await assert.rejects(c.query(statement, [1]), { code });
});
