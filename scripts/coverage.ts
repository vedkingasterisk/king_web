import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { sources, routes } from "../server/import";
import { blogArchive } from "../src/data/blogArchive";
import { pool } from "../server/core";
function describe(value: any) {
  const fields = new Set<string>(),
    references = new Set<string>();
  function walk(n: any, path: string) {
    if (Array.isArray(n)) for (const row of n) walk(row, path + "[]");
    else if (n && typeof n === "object")
      for (const [key, v] of Object.entries(n))
        walk(
          v,
          path + "." + (key.startsWith("/") || key.length > 40 ? "*" : key),
        );
    else {
      fields.add(path + " (" + typeof n + ")");
      if (typeof n === "string" && /^(\/|https?:|#|tel:|mailto:)/.test(n))
        references.add(n);
    }
  }
  walk(value, "$");
  return { fields: [...fields].sort(), references: [...references] };
}
const componentAnchors: Record<string, string[]> = {};
for (const file of await readdir("src/components")) {
  if (!file.endsWith(".tsx")) continue;
  const text = await readFile("src/components/" + file, "utf8");
  const list = [...text.matchAll(/\bid="([a-z0-9-]+)"/g)].map((m) => m[1]);
  if (list.length) componentAnchors[file] = list;
}
await mkdir("docs", { recursive: true });
const fields = Object.fromEntries(
  Object.entries({ ...sources, blogArchive }).map(([name, data]) => [
    name,
    describe(data),
  ]),
);
await writeFile(
  "docs/coverage.json",
  JSON.stringify({ routes, componentAnchors, fields }, null, 2) + "\n",
);
await pool.end();
