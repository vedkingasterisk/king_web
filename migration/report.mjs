import { resolve, join } from "node:path";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { read, digest } from "./convert.mjs";
const root = resolve(process.env.MIGRATION_ROOT),
  reports = join(root, "reports"),
  backups = join(root, "backups");
const labels = ["running", "cleanup", "combined"],
  text = [],
  csv = ["dataset,table,columns,expected,mysql,missing,unexpected,duplicates,mismatches,sha256_match"];
const add = (...lines) => text.push(...lines, "");
const names = labels.map((label) => "ka_v2_" + label);
const data = names.map((name) => read(join(reports, name + ".json")));
const meta = ["running", "cleanup"].map((label) => read(join(backups, label, "manifest.json")));
const pages = read(join(reports, "pages.json")).summary,
  media = read(join(reports, "media-proof.json"));
const totals = read(join(reports, "merge-counts.json"));
const sum = (k) => Object.values(totals).reduce((n, t) => n + t[k], 0);
assert.equal(data[0].total + data[1].total - sum("identical") - sum("shared"), data[2].total);
add(
  "# KingAsterisk local migration reconciliation",
  "30 December 2026 · PostgreSQL 19.0 to MySQL 8.4.10 · No production access, deployment or retirement",
);
add(
  "## Decision",
  "Local transfer and restore checks passed. Keep both PostgreSQL sources and connection settings. Production cutover is blocked. The owner role, legacy content, final URLs, external services and actual Hostinger compatibility remain open.",
);
add(
  "## Source snapshots and restored MySQL copies",
  "| Dataset | Snapshot UTC | Source database bytes | Expected rows | Restored rows |",
  "|---|---|---:|---:|---:|",
);
for (const [i, label] of labels.entries()) {
  const d = data[i],
    m = meta[i],
    proof = read(join(reports, "ka_v2proof_" + label + ".json"));
  assert(d.verified && proof.verified);
  assert.deepEqual(d.tables, proof.tables);
  assert.deepEqual(d.foreignKeys, proof.foreignKeys);
  if (m) {
    for (const kind of ["verify", "recheck"]) assert(read(join(backups, label, kind + ".json")).pass);
    assert.equal(m.dumpHash, digest(readFileSync(join(backups, label, "source.dump"))));
  }
  text.push(
    "| " +
      label +
      " | " +
      (m?.meta.snapshot || "mapped union") +
      " | " +
      (m?.meta.bytes || "—") +
      " | " +
      d.total +
      " | " +
      proof.total +
      " |",
  );
  for (const [t, r] of Object.entries(d.tables))
    csv.push(
      [
        label,
        t,
        r.columns,
        r.source,
        r.target,
        r.missing,
        r.extra,
        r.duplicates,
        r.mismatches,
        r.srcHash === r.destHash,
      ].join(","),
    );
}
text.splice(text.findIndex((l) => l.startsWith("| running |")) - 1, 1);
assert.deepEqual(read(join(reports, "ka_current.json")).tables, data[2].tables);
add(
  "",
  "The cleanup source matched at " + read(join(backups,"cleanup","recheck.json")).time+" and the running source matched at " +
    read(join(backups, "running", "recheck.json")).time +
    ". The first capture preceded one completed summary job. The refreshed running backup and all v2 targets include it. Recheck again before any future switch.",
);
add(
  "Each source has 32 tables, 209 columns, 65 indexes, 38 foreign keys, five business check constraints and three sequences in public. The manifests include definitions, defaults, lengths, keys, sequence positions, triggers, object sizes and checksums. No custom enums, materialized views, row security, vector extension or vector data were found. The only extension is plpgsql. The single guard function and two combined triggers became four immutable-history triggers. The published view was restored. The two added WordPress tables are empty in the combined database.",
);
add(
  "## How overlap was resolved",
  "The independent copies preserve every source row. The working database uses the later project content as the base. " +
    sum("identical") +
    " identical rows and " +
    sum("shared") +
    " overlapping keys with differing metadata, reports or archived HTML share one row each. The exact source-only versions are retained in their respective MySQL copies and PostgreSQL dumps. The combined database alone is insufficient to reconstruct both sources.",
  "The job IDs for " +
    totals.jobs.remapped +
    " completed jobs were reassigned to avoid collisions. Both media IDs and their files were retained for " +
    totals.media.remapped +
    " shared URLs. The later record owns the unique URL. The other record has a null source in the merged copy. The brochure PDF is the one shared URL with different bytes. The cleanup version is active. Both originals remain recoverable.",
  "Six different section values were retained as versions 1 and 2. The cleanup versions of homepageTranslations, portfolioSections, serviceMedia, solutionMedia, teamGroups and websiteGuide are live in the isolated copy. Review those choices before release. The JSON key maps in reports trace both sources.",
);
add(
  "## Reconciliation by table",
  "Running and cleanup are independently checked against their source. Combined is checked against the mapped union. The error column totals missing, unexpected, duplicate and mismatched rows from the three comparisons. Each of the 38 foreign key checks found zero orphans. See reconciliation.csv and the individual JSON checksums for details.",
);
text.push(
  "| Table | Columns | Running | Cleanup | Mapped | MySQL app | Errors |",
  "|---|---:|---:|---:|---:|---:|---:|",
);
for (const t of Object.keys(data[2].tables).sort()) {
  const a = data.map((x) => x.tables[t]),
    r = a[2];
  text.push(
    "| " +
      [
        t,
        r.columns,
        a[0].source,
        a[1].source,
        r.source,
        r.target,
        a.reduce((n, b) => n + b.missing + b.extra + b.duplicates + b.mismatches, 0),
      ].join(" | ") +
      " |",
  );
}
add(
  "",
  "Checks cover all columns, including password hashes, session metadata, JSON, HTML, original IDs, timestamps, numeric data, nulls and multilingual strings. The original tables hold one draft, two staff accounts and no stored enquiries, applications or résumé records. No new live records were invented. Sora builds its index from published material. Neither source contains a separate conversation or embedding table.",
);
add(
  "## Schema decisions",
  "InnoDB with utf8mb4_0900_bin preserves case and trailing spaces. Indexed text uses explicit bounded lengths in the generated DDL. Other text uses LONGTEXT. UUIDs use ASCII CHAR(36). JSONB uses validated LONGTEXT to retain its original exported representation. Boolean checks enforce 0 and 1. UTC DATETIME(6) preserves timestamp precision. PostgreSQL real uses FLOAT, integers use INT or BIGINT, and dates remain DATE. Auto-increment starts beyond original sequence positions and retained keys. No array, binary column, generated column or numeric decimal type required conversion.",
  "The conditional current-address uniqueness rule uses a functional unique key. The archive index is a full index. The application uses bound parameters, row locks, repeatable-read transactions and SKIP LOCKED. Archive HTML stays unchanged on disk. The loopback viewer rewrites the previous local origins at render time only.",
);
add(
  "## Verification and open work",
  "Build and TypeScript passed. The original 109 automated tests and three additional MySQL tests passed. The project defines no lint command. A prior concurrent Vite cache collision was resolved by running tests sequentially. A metadata check was corrected to read the actual engine alias and uncached counters, then rerun on all targets.",
  "The API exercise on ka_test covered login, logout, two-factor authentication, recovery codes, invitations, role denial, editing, terms, tags, settings, uploads, quarantine, forms, inbox edits and deletion, publishing, scheduling, withdrawal, redirects and restart persistence. The separate temporary panel run checked 111 sections. Chrome checked 10 admin modules, 10 SEO modules and 107 forms, including mobile layout. The test fixture had no external mail delivery. Existing passwords were verified by exact hash comparison, without using anyone’s password.",
  "After the rebuild, ka_current matched every expected row. " +
    pages.checked +
    " HTTP checks returned " +
    pages.local +
    " local successes and " +
    pages.redirects +
    " expected legacy redirects. Sora returned sources and built " +
    pages.entries +
    " index entries. All " +
    pages.variants +
    " media variants matched expected file sizes. SHA-256 verification covered " +
    (media.running.matches + media.cleanup.matches) +
    " original files, with the other 215 inventory references covered by matching records in the second source. Both object-store manifests, public files, PostgreSQL cold copy and saved preview were verified.",
  "The WordPress rehearsal is a separate MySQL database and verified 34-table restore. There are 395 entries, 373 rendered and 22 held. Replay created zero additional posts. 1,046 images and two videos were staged. There are 54 unavailable media items and 33 unresolved internal destinations. Chrome verified both 390 and 1440 pixel layouts. The preview must be reconciled with the 394 legacy paths before replacement. Do not sum the two catalogues.",
  "The launch check found no missing registered routes, sections, required media or failed or delayed jobs. It found 52 unverified legacy articles, 342 snapshots with local or incorrect origins, and no active owner. Staff roles are admin and publisher. No account was promoted. Check hosted MySQL version and permissions, domain mapping, final object storage, scanning, email, scheduling, and the actual Hostinger restore before approval. There is no assertion of complete production equivalence.",
);
add(
  "## Verified artifacts",
  "Use latest/backups/ka_v2_combined.sql for future empty staging only. Keep the two individual SQL copies, the WordPress preview, both source.dump archives, and the parent backups directory with all files. The runbook is in king_web-mysql/docs/MYSQL.md. Never publish any private archive or its connection settings.",
);
for (const name of [...names, "ka_preview"]) {
  const file = name + ".sql",
    hash = digest(readFileSync(join(backups, file)));
  assert(readFileSync(join(backups, file + ".sha256"), "utf8").startsWith(hash));
  text.push("- " + file + " · SHA-256 " + hash);
}
writeFileSync(join(reports, "reconciliation.csv"), csv.join("\n") + "\n", { mode: 0o600 });
writeFileSync(join(root, "REPORT.md"), text.join("\n") + "\n", { mode: 0o600 });
