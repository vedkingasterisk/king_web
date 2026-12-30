import { execFile } from "node:child_process";
import { promisify } from "node:util";
import {
  mkdir,
  readFile,
  rename,
  writeFile,
  appendFile,
} from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import { createHash } from "node:crypto";
export const root = process.env.MYSQL_REHEARSAL==="1" && process.env.MYSQL_DATABASE==="ka_preview" && process.env.WP_REHEARSAL_ROOT || ".local/wordpress";
export const site = "https://kingasterisk.com";
export const digest = (v: string | Buffer) =>
  createHash("sha256").update(v).digest("hex");
export const jsonFile = async (name: string) =>
  JSON.parse(await readFile(root + "/" + name + ".json", "utf8"));
export async function store(name: string, data: unknown) {
  const path = root + "/" + name + ".json",
    tmp = path + "." + process.pid + ".tmp";
  await writeFile(tmp, JSON.stringify(data, null, 2), { mode: 0o600 });
  await rename(tmp, path);
}
export async function retry<T>(
  label: string,
  fn: () => Promise<T>,
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (error) {
      await appendFile(
        root + "/errors.ndjson",
        JSON.stringify({
          date: new Date(),
          label,
          attempt,
          error:
            error instanceof Error ? error.message.slice(0, 220) : "unknown",
        }) + "\n",
        { mode: 0o600 },
      );
      if (
        attempt >= 4 ||
        (error instanceof Error &&
          /(?:GET failed (?:404|410)|Not cached)$/.test(error.message))
      )
        throw error;
      await sleep(1000 * 2 ** (attempt - 1));
    }
  }
}
async function batch(page: number, fields: string) {
  const url =
    site +
    "/wp-json/wp/v2/posts?status=publish&orderby=id&order=asc&per_page=20&page=" +
    page +
    fields;
  return retry("posts " + page, async () => {
    const { stdout } = await promisify(execFile)(
      "curl",
      [
        "-q",
        "-fsS",
        "--max-time",
        "60",
        "--max-filesize",
        "18000000",
        "-w",
        "\n%header{x-wp-total} %header{x-wp-totalpages}",
        url,
      ],
      { maxBuffer: 19000000 },
    );
    const cut = stdout.lastIndexOf("\n");
    const [total, pages] = stdout
      .slice(cut + 1)
      .trim()
      .split(/\s+/)
      .map(Number);
    const data = JSON.parse(stdout.slice(0, cut));
    if (!total || !pages || !Array.isArray(data) || !data.length)
      throw Error("Missing REST pagination metadata");
    return { total, pages, data };
  });
}
export async function discover() {
  await mkdir(root, { recursive: true, mode: 0o700 });
  const index = async () => {
    const all: any[] = [];
    let pages = 1,
      total = 0;
    for (let i = 1; i <= pages; i++) {
      const b = await batch(i, "&_fields=id,modified_gmt,link");
      if (i > 1 && b.total !== total)
        throw Error("WordPress count changed during discovery. Retry.");
      pages = b.pages;
      total = b.total;
      all.push(...b.data);
    }
    if (all.length !== total || new Set(all.map((x) => x.id)).size !== total)
      throw Error("Inconsistent WordPress ID list");
    return all;
  };
  const before = await index();
  const posts: any[] = [];
  for (let i = 0; i < before.length; i += 20) {
    const expected = before.slice(i, i + 20);
    const name = "page-" + (1 + i / 20);
    const valid = (rows: any[]) =>
      Array.isArray(rows) &&
      rows.length === expected.length &&
      rows.every(
        (p, j) =>
          p.id === expected[j].id &&
          p.modified_gmt === expected[j].modified_gmt &&
          p.link === expected[j].link &&
          p.status === "publish" &&
          p.type === "post" &&
          new URL(p.link).origin === site &&
          p.content &&
          p.title,
      );
    let rows = await jsonFile(name).catch(() => null);
    if (!valid(rows) || process.argv.includes("--refresh")) {
      rows = (await batch(1 + i / 20, "&_embed=1")).data;
      if (!valid(rows))
        throw Error("WordPress changed or returned an incomplete page " + name);
      await store(name, rows);
      await sleep(350);
    }
    posts.push(...rows);
    console.log(name, posts.length, "/", before.length);
    await store("progress", {
      phase: "discovery",
      total: before.length,
      received: posts.length,
    });
  }
  if (JSON.stringify(await index()) !== JSON.stringify(before))
    throw Error("WordPress changed during import. Resume discovery.");
  await store("posts", posts);
  await store("progress", {
    phase: "discovered",
    total: posts.length,
    at: new Date(),
    hash: digest(JSON.stringify(posts)),
  });
  return posts;
}
