import { rows, pool } from "../server/core";
import { writeFile } from "node:fs/promises";
const summary = {
  media: await rows(
    "select state,case when source like 'https:%' then 'remote' else 'local' end as location,count(*) files,sum(bytes) bytes from media group by 1,2",
  ),
  inventory: await rows(
    "select count(*) source_paths,count(distinct checksum) unique_checksums,count(case when checksum is null then 1 end) unverified from media where source is not null",
  ),
  failures: await rows("select source,failure from media where state='failed'"),
  variants: await rows(
    "select mime,count(*) files,sum(bytes) bytes from variants group by mime",
  ),
  sources: await rows(
    "select count(distinct source) unique_sources,count(*) refs from source_refs",
  ),
  jobs: await rows("select kind,state,count(*) as count from jobs group by 1,2"),
  articles: await rows("select state,count(*) as count from legacy group by state"),
  sections: await rows("select count(*) total from sections"),
};
console.log(summary);
await writeFile(".local/import-status.json", JSON.stringify(summary, null, 2));
await pool.end();
