import { request } from "node:https";
import { lookup } from "node:dns/promises";
import { readFile, realpath } from "node:fs/promises";
import { resolve } from "node:path";
import ipaddr from "ipaddr.js";
import { fileTypeFromBuffer } from "file-type";
import { check, pool, rows, hash, tx, enqueue } from "./core";
import { put } from "./media";
import { archiveReader } from "./archive-media";
import { setTimeout as delay } from "node:timers/promises";
async function download(source: string, hops = 0): Promise<Buffer> {
  const u = new URL(source);
  check(
    u.origin === "https://kingasterisk.com" &&
      !u.username &&
      !u.password &&
      u.pathname.startsWith("/wp-content/uploads/") &&
      !/%2f|%5c/i.test(u.pathname) &&
      hops < 3,
    "Blocked source",
  );
  const large = /\.(?:pdf|mp4)$/i.test(u.pathname);
  const { address } = await lookup(u.hostname, { family: 4 });
  check(ipaddr.parse(address).range() === "unicast", "Non-public source");
  return new Promise((ok, fail) => {
    const req = request(
      u,
      {
        agent: false,
        family: 4,
        lookup: (_, _options, cb) => cb(null, address, 4),
        signal: AbortSignal.timeout(large ? 120000 : 20000),
      },
      async (res) => {
        try {
          if (
            res.statusCode &&
            [301, 302, 307, 308].includes(res.statusCode) &&
            res.headers.location
          ) {
            res.resume();
            return ok(
              await download(new URL(res.headers.location, u).href, hops + 1),
            );
          }
          check(res.statusCode === 200, "Source HTTP " + res.statusCode);
          let size = 0;
          const chunks: Buffer[] = [];
          for await (const part of res) {
            size += part.length;
            check(
              size <= (large ? 96 : 20) * 1024 * 1024,
              "Remote asset too large",
            );
            chunks.push(part);
          }
          ok(Buffer.concat(chunks));
        } catch (e) {
          res.destroy();
          fail(e);
        }
      },
    );
    req.on("error", fail);
    req.end();
  });
}
const remote = process.argv.includes("--remote"),
  dry = !process.argv.includes("--apply");
const archive = process.argv.find(s => s.startsWith("--archive="));
if (archive && (!remote || !archive.slice(10)))
  throw Error("Use --remote --archive=PATH with a local snapshot");
const fromArchive = archive && await archiveReader(archive.slice(10));
const limit = Number(
  process.argv.find((s) => s.startsWith("--limit="))?.slice(8) || 1500,
);
const list = await rows(
  "select * from media where source is not null and state in ('inventory','failed') and (source like 'https:%')=$1 and (not $3::boolean or source like '%.mp4') order by source limit $2",
  [remote, limit, process.argv.includes("--videos")],
);
console.log("Candidates", list.length, dry ? "dry run" : "copy");
let good = 0;
const pending = list.values();
async function copy() {
  for (const m of pending) {
    if (dry) continue;
    try {
      let bytes;
      if (fromArchive) {
        bytes = await fromArchive(m.source);
      } else if (remote) {
        await delay(750);
        bytes = await download(m.source);
      } else {
        const path = await realpath("public" + m.source);
        check(
          path.startsWith(resolve("public") + "/"),
          "Outside media directory",
        );
        bytes = await readFile(path);
      }
      // Keep the three shipped illustrations private. Never accept uploaded SVGs.
      const illustration = !remote && m.checksum &&
        /^\/images\/sora\/sora-(point|guide-once|still)\.svg$/.test(m.source);
      const mime = illustration ? "image/svg+xml" : (await fileTypeFromBuffer(bytes))?.mime,
        checksum = hash(bytes);
      check(
        mime && (illustration ||
          [
            "image/jpeg",
            "image/webp",
            "image/png",
            "image/avif",
            "application/pdf",
            "video/mp4",
          ].includes(mime)),
        "Check format",
      );
      check(
        !m.checksum || m.checksum === checksum,
        "Source changed. Review manually.",
      );
      const preserve = mime === "application/pdf" || mime === "image/svg+xml";
      await put(
        preserve ? "original/" + m.id + "/" + m.version : "staging/" + m.id,
        bytes,
        mime,
      );
      await tx(async (c) => {
        await c.query(
          "update media set bytes=$2,mime=$3,state=$4,checksum=$5,failure=null where id=$1",
          [
            m.id,
            bytes.length,
            mime,
            preserve ? "preserved" : "processing",
            checksum,
          ],
        );
        if (!preserve) await enqueue(c, "media", { id: m.id });
      });
      good++;
    } catch (e: any) {
      await pool.query(
        "update media set state='failed',failure=$2 where id=$1",
        [m.id, e.safe ? e.message : e.code || "Source unavailable"],
      );
    }
  }
}
await Promise.all([copy(), copy()]);
console.log("Copied", good);
if (!dry && good !== list.length) process.exitCode = 1;
await pool.end();
