// Public, bounded GETs only. Save source responses outside the served tree.
import { mkdir, writeFile, readFile, access } from "node:fs/promises";
import { execFileSync } from "node:child_process";
await mkdir(".local/wp", { recursive: true, mode: 0o700 });
for (let page = 1; page <= 25; page++) {
  const name = ".local/wp/" + page + ".json";
  if (
    await access(name).then(
      () => true,
      () => false,
    )
  ) {
    if (JSON.parse(await readFile(name, "utf8")).length < 20) break;
    continue;
  }
  const url =
    "https://kingasterisk.com/wp-json/wp/v2/posts?per_page=20&page=" +
    page +
    "&_fields=id,date,date_gmt,modified_gmt,link,title,content,author,featured_media";
  const data = execFileSync(
    "curl",
    [
      "-fsS",
      "--retry",
      "2",
      "--max-time",
      "40",
      "--max-filesize",
      "10000000",
      url,
    ],
    { maxBuffer: 10000000 },
  );
  const records = JSON.parse(data);
  if (!Array.isArray(records)) throw Error("Invalid WordPress response");
  await writeFile(name, data, { mode: 0o600 });
  console.log(page, records.length);
  if (records.length < 20) break;
  await new Promise((r) => setTimeout(r, 800));
}
