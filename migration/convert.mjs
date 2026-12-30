import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

export const digest = (x) => createHash("sha256").update(x).digest("hex");
export const q = (s) => {
  assert(/^[a-zA-Z_][a-zA-Z_0-9]*$/.test(s));
  return "`" + s + "`";
};
export const read = (file) => JSON.parse(readFileSync(file, "utf8"));
export function load(dir) {
  const manifest = read(join(dir, "manifest.json"));
  const data = {};
  const verified = read(join(dir, "verify.json"));
  assert(verified.pass && verified.dumpHash === manifest.dumpHash);
  assert.equal(digest(readFileSync(join(dir, "source.dump"))), manifest.dumpHash);
  for (const [t, info] of Object.entries(manifest.tables)) {
    q(t);
    const b = readFileSync(join(dir, t + ".json"));
    assert.equal(digest(b), info.checksum, t);
    data[t] = JSON.parse(b);
  }
  return { manifest, data };
}

export function keyOf(pk, row) {
  return JSON.stringify(pk.map((k) => (row[k] == null ? null : String(row[k]))));
}
export function merged(running, cleanup, output) {
  const { manifest, data } = structuredClone(cleanup);
  const schema = manifest.schema;
  for (const k in schema) if (k !== "sequences") assert.deepEqual(schema[k], running.manifest.schema[k], k);
  const maps = {},
    summary = {};
  const jobSeq = (s) =>
    BigInt(s.manifest.schema.sequences.find((k) => k.sequencename === "jobs_id_seq").last_value || 0);
  let next = [
    jobSeq(running),
    jobSeq(cleanup),
    ...data.jobs.map((r) => BigInt(r.id)),
    ...running.data.jobs.map((r) => BigInt(r.id)),
  ].reduce((a, b) => (a > b ? a : b));
  const sources = new Map(data.media.map((m) => [m.source, m]));
  for (const [t, rows] of Object.entries(running.data)) {
    const pk = manifest.tables[t].pk,
      key = (r) => keyOf(pk, r),
      existing = new Map(data[t].map((r) => [key(r), r]));
    const stats = (summary[t] = { added: 0, identical: 0, shared: 0, remapped: 0 });
    maps[t] = [];
    for (const original of rows) {
      const row = { ...original };
      const match = existing.get(key(row));
      let action = "added";
      if (match) {
        const prior = t === "sections" ? cleanup.data.sections.find((r) => r.name === row.name) : match;
        const different = Object.keys(row).filter((k) => row[k] !== prior[k]);
        if (!different.length) action = "identical";
        else if (t === "jobs") {
          assert(row.state === "done" && match.state === "done" && row.unique_key !== match.unique_key);
          row.id = String(++next);
          action = "remapped";
        } else if (t === "section_history" && row.data !== match.data) {
          assert(row.version === "1" && !row.editor && !match.editor);
          const parent = data.sections.find((r) => r.name === row.name);
          assert(parent.live === "1" && parent.version === "1" && match.created > row.created);
          // Retain the older content as version one and use the later copy for the live version.
          match.version = parent.live = parent.version = "2";
          action = "remapped";
        } else {
          const allowed = {
            migrations: ["created"],
            legacy: ["report"],
            legacy_snapshots: ["head", "body", "verified"],
            sections: ["updated"],
            section_history: ["created"],
            paths: ["created"],
          }[t];
          assert(allowed && different.every((k) => allowed.includes(k)), "Unknown conflict in " + t);
          action = "shared";
        }
      }
      if (t === "media" && row.source && sources.has(row.source)) {
        const newer = sources.get(row.source);
        assert(
          newer.id !== row.id &&
            (newer.created >= row.created ||
              (row.state === "inventory" &&
                ["ready", "preserved"].includes(newer.state) &&
                newer.checksum === row.checksum)) &&
            !newer.supersedes &&
            !row.supersedes,
        );
        // Keep both IDs, original files and foreign keys. Only the latest version owns the unique source URL.
        row.source = null;
        action = "remapped";
      }
      if (action === "added" || action === "remapped") data[t].push(row);
      stats[action]++;
      maps[t].push([key(original), key(row), action]);
    }
  }
  for (const seq of schema.sequences) {
    const old = running.manifest.schema.sequences.find((s) => s.sequencename === seq.sequencename);
    if (seq.sequencename === "jobs_id_seq") seq.last_value = String(next);
    else if (BigInt(old.last_value ?? 0) > BigInt(seq.last_value ?? 0)) seq.last_value = old.last_value;
  }
  for (const [t, rows] of Object.entries(data)) {
    const info = manifest.tables[t];
    info.rows = rows.length;
    info.checksum = digest(JSON.stringify(rows));
    assert.equal(new Set(rows.map((r) => keyOf(info.pk, r))).size, rows.length, t);
  }
  if (output) {
    const save = (f, x) => writeFileSync(join(output, f), JSON.stringify(x, null, 2), { mode: 0o600 });
    save("running-to-combined.json", maps);
    save("merge-counts.json", summary);
    save(
      "cleanup-to-combined.json",
      Object.fromEntries(
        Object.entries(cleanup.data).map(([t, rows]) => [
          t,
          rows.map((r, i) => [keyOf(manifest.tables[t].pk, r), keyOf(manifest.tables[t].pk, data[t][i])]),
        ]),
      ),
    );
  }
  return { manifest, data };
}

const lengths = {
  email: 320,
  name: 640,
  path: 700,
  destination: 700,
  source: 600,
  collection: 160,
  position: 32,
  kind: 48,
  state: 48,
  status: 48,
  role: 48,
  checksum: 128,
  id: 191,
  userId: 191,
  actor: 191,
  creator: 191,
  owner: 191,
  editor: 191,
  assigned: 191,
  invited_by: 191,
  staff_id: 191,
  token: 512,
  key: 700,
  dedupe: 256,
  unique_key: 700,
  secret: 700,
  identifier: 700,
};
const auto = (c) => c.def?.startsWith("nextval(");
function type(c, indexed) {
  const { typ, t, c: name } = c;
  if (typ === "text") {
    if (!indexed) return "LONGTEXT";
    assert(lengths[name], t + "." + name);
    return "VARCHAR(" + lengths[name] + ")";
  }
  const converted = {
    int4: "INT",
    int8: "BIGINT",
    uuid: "CHAR(36) CHARACTER SET ascii COLLATE ascii_bin",
    jsonb: "LONGTEXT",
    bool: "BOOLEAN",
    float4: "FLOAT",
    date: "DATE",
    timestamptz: "DATETIME(6)",
  }[typ];
  assert(converted && c.is_identity === "NO" && c.is_generated === "NEVER", t + "." + name);
  return converted;
}
function defaultSql(c) {
  if (!c.def) return "";
  if (auto(c)) return " AUTO_INCREMENT";
  if (["now()", "CURRENT_TIMESTAMP"].includes(c.def)) return " DEFAULT CURRENT_TIMESTAMP(6)";
  if (c.def === "gen_random_uuid()")
    return " DEFAULT (LOWER(CONCAT(HEX(RANDOM_BYTES(4)),'-',HEX(RANDOM_BYTES(2)),'-4',RIGHT(HEX(RANDOM_BYTES(2)),3),'-',ELT(1+FLOOR(RAND()*4),'8','9','a','b'),RIGHT(HEX(RANDOM_BYTES(2)),3),'-',HEX(RANDOM_BYTES(6)))))";
  assert(/^(?:true|\d+|'[a-z]*'::text)$/.test(c.def), c.t + "." + c.c);
  return " DEFAULT (" + c.def.replace("::text", "") + ")";
}
export function ddl({ manifest }, addWordpress = false) {
  const { schema: s, tables } = manifest;
  assert(
    !s.types.length &&
      !s.policies.length &&
      !manifest.objects.some((x) => x.rls || ["f", "m", "p"].includes(x.kind)),
  );
  assert.deepEqual(
    s.extensions.map((e) => e.extname),
    ["plpgsql"],
  );
  assert.deepEqual(
    s.functions.map((e) => e.proname),
    ["prevent_revision_change"],
  );
  assert.deepEqual(
    s.views.map((e) => e.viewname),
    ["published"],
  );
  assert.deepEqual(
    s.triggers.map((e) => e.tgname),
    ["revision_guard", "section_guard"],
  );
  const create = [],
    late = [];
  const suffix = " ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_bin";
  const fks = s.constraints.filter((k) => k.kind === "f");
  const order = [];
  while (order.length < Object.keys(tables).length) {
    const ready = Object.keys(tables).filter(
      (t) =>
        !order.includes(t) &&
        fks
          .filter((f) => f.t === t && f.parent !== t && !(t === "posts" && f.parent === "revisions"))
          .every((k) => order.includes(k.parent)),
    );
    assert(ready.length, "Unhandled FK cycle");
    order.push(...ready);
  }
  for (const t of order) {
    const keys = s.constraints.filter((k) => k.t === t);
    const columns = s.columns.filter((c) => c.t === t);
    const indexes = s.indexes.filter((i) => i.tablename === t && !i.indexname.endsWith("_pkey"));
    const indexed = new Set(keys.filter((k) => k.kind !== "n").flatMap((k) => k.cols));
    const defs = [];
    for (const i of indexes) {
      if (i.indexname === "current_address") {
        defs.push("UNIQUE KEY current_address ((CASE WHEN kind='article' THEN post ELSE NULL END))");
        continue;
      }
      const match = i.indexdef.match(/ USING btree \(([^)]+)\)(.*)$/);
      assert(match && (!match[2] || i.indexname === "archive"), i.indexname);
      const fields = match[1].split(", ").map((part) => {
        const [name, sort] = part.replaceAll('"', "").split(" ");
        indexed.add(name);
        return q(name) + (sort === "DESC" ? " DESC" : "");
      });
      defs.push(
        (i.indexdef.startsWith("CREATE UNIQUE") ? "UNIQUE " : "") +
          "KEY " +
          q(i.indexname) +
          " (" +
          fields.join(",") +
          ")",
      );
    }
    for (const k of keys) {
      if (k.kind === "p") defs.push("PRIMARY KEY (" + k.cols.map(q) + ")");
      if (k.kind === "c") {
        const values = k.ddl.match(/'[a-z_]+'/g);
        assert(values && k.cols.length === 1);
        defs.push(
          "CONSTRAINT " + q(k.name) + " CHECK (" + q(k.cols[0]) + " IN (" + values.join(",") + "))",
        );
      }
      if (k.kind === "f") {
        const sql =
          "CONSTRAINT " +
          q(k.name) +
          " FOREIGN KEY (" +
          k.cols.map(q) +
          ") REFERENCES " +
          q(k.parent) +
          " (" +
          k.refs.map(q) +
          ")" +
          (k.ddl.includes("ON DELETE CASCADE") ? " ON DELETE CASCADE" : "");
        if (t === k.parent || (t === "posts" && k.parent === "revisions"))
          late.push("ALTER TABLE " + q(t) + " ADD " + sql);
        else defs.push(sql);
      }
    }
    const fields = columns.map((c) => {
      if (c.typ === "jsonb") defs.push("CHECK (JSON_VALID(" + q(c.c) + "))");
      if (c.typ === "bool") defs.push("CHECK (" + q(c.c) + " IN (0,1))");
      const spec = type(c, indexed.has(c.c));
      if (spec.startsWith("VARCHAR")) assert(!lengths[c.c] || lengths[c.c] >= 1);
      return q(c.c) + " " + spec + (c.nullable === "NO" ? " NOT NULL" : " NULL") + defaultSql(c);
    });
    create.push("CREATE TABLE " + q(t) + " (\n  " + fields.concat(defs).join(",\n  ") + "\n)" + suffix);
    if (columns.some(auto)) {
      const seq = s.sequences.find((v) => v.sequencename === t + "_id_seq");
      assert(seq?.increment_by === "1");
      late.push("ALTER TABLE " + q(t) + " AUTO_INCREMENT=" + String(BigInt(seq.last_value || 0) + 1n));
    }
  }
  late.push(
    "CREATE VIEW published AS SELECT p.id,p.published,p.modified,a.path,r.data,p.live FROM posts p JOIN revisions r ON r.post=p.id AND r.version=p.live JOIN paths a ON a.post=p.id AND a.kind='article'",
  );
  for (const t of ["revisions", "section_history"])
    for (const op of ["UPDATE", "DELETE"])
      late.push(
        "CREATE TRIGGER " +
          t +
          "_" +
          op.toLowerCase() +
          "_guard BEFORE " +
          op +
          " ON " +
          q(t) +
          " FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Revision history is immutable'",
      );
  if (addWordpress && !tables.wordpress_imports)
    late.push(
      "CREATE TABLE wordpress_imports (wp_id BIGINT PRIMARY KEY,path VARCHAR(700) NOT NULL UNIQUE,post CHAR(36) CHARACTER SET ascii COLLATE ascii_bin UNIQUE,source_hash VARCHAR(128) NOT NULL,source LONGTEXT NOT NULL CHECK(JSON_VALID(source)),state VARCHAR(20) NOT NULL CHECK(state IN ('review','imported')),issues LONGTEXT NOT NULL DEFAULT ('[]') CHECK(JSON_VALID(issues)),updated DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),CHECK ((state='imported')=(post IS NOT NULL)), FOREIGN KEY(post) REFERENCES posts(id),KEY wordpress_import_state(state))" +
        suffix,
      "CREATE TABLE wordpress_redirects(path VARCHAR(700) PRIMARY KEY,destination VARCHAR(700) NOT NULL CHECK(destination LIKE '/%' AND destination NOT LIKE '//%'))" +
        suffix,
      "CREATE INDEX post_terms_version ON post_terms(post,version)",
    );
  return { order, create, late };
}
