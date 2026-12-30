import { pool, rows, check, env, prod } from "./core";
import { SITE_META } from "../src/data/siteData";
import { assetsFor, release } from "./media";
// Only approved listing covers and the public presentation. Never release a staging upload or a source original here.
check(
  !prod &&
    env.MYSQL_REHEARSAL==="1" && ["ka_app","ka_test","ka_current"].includes(env.MYSQL_DATABASE!) &&
    env.S3_ENDPOINT === "http://127.0.0.1:"+(Number(env.PORT)-600),
  "This rehearsal targets local object storage only",
);
const pending = await rows(
  `select distinct m.id from legacy l join media m on m.source=json_unquote(json_extract(l.listing,'$.image')) collate utf8mb4_0900_bin
 where m.state='ready' and m.mime like 'image/%' and not exists(select 1 from deliveries d where d.media=m.id)
 union select m.id from media m where m.source=$1 and m.state='ready' and m.mime='video/mp4' and not exists(select 1 from deliveries d where d.media=m.id)`,
  [SITE_META.videoUrl],
);
let n = 0;
for (const row of pending) {
  const assets = await assetsFor([row.id]);
  await release(assets);
  await pool.query(
    "insert into deliveries(media,id) values($1,$2) /* deduplicate */",
    [row.id, "archive-" + row.id],
  );
  n++;
}
console.log(
  "Copied approved archive and presentation derivatives to the local public bucket",
  n,
);
await pool.end();
