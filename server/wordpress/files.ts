import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileTypeFromBuffer } from "file-type";
import sharp from "sharp";
import { archiveReader } from "../archive-media";
import { digest, root, retry, store, site } from "./discover";
import type { Asset } from "./plan";

type FileInfo = { checksum: string; mime: string; bytes: number };
export function approvedURL(source: string) {
  const u = new URL(source);
  return (
    !u.username &&
    !u.password &&
    !/%2f|%5c/i.test(u.pathname) &&
    ((u.origin === site && u.pathname.startsWith("/wp-content/uploads/")) ||
      (u.origin === "https://lh7-rt.googleusercontent.com" &&
        u.pathname.startsWith("/docsz/")))
  );
}
async function download(source: string) {
  if (!approvedURL(source)) throw Error("Unapproved asset origin");
  try {
    const { stdout } = await promisify(execFile)(
      "curl",
      [
        "-q",
        "-fsS",
        "--proto",
        "=https",
        "--max-time",
        "50",
        "--max-filesize",
        "96000000",
        source,
      ],
      { encoding: "buffer", maxBuffer: 96000000 },
    );
    return stdout;
  } catch (e: any) {
    throw Error(
      "Media GET failed " +
        (e.stderr
          ?.toString()
          .match(/(?:error: |returned error: )(\d{3})/)?.[1] || e.code),
    );
  }
}
export async function collect(
  files: Record<string, Asset>,
  archive?: string,
  offline = false,
) {
  await mkdir(root + "/files", { recursive: true, mode: 0o700 });
  const read = archive ? await archiveReader(archive) : null;
  const previous = offline
    ? await readFile(root + "/media-checks.json", "utf8")
        .then((s) => JSON.parse(s).errors)
        .catch(() => null)
    : null;
  const entries = Object.entries(files),
    queue = entries.values();
  const ready: Record<string, FileInfo> = {},
    errors: Record<string, string> = {};
  let n = 0;
  async function worker() {
    for (const [key, { url, kind }] of queue) {
      if (key !== digest(url)) throw Error("Source key mismatch");
      const path = root + "/files/" + key;
      try {
        const info = await retry("media " + key, async () => {
          let bytes = await readFile(path).catch(() => null);
          const cached = !!bytes;
          if (!bytes && read) bytes = await read(url).catch(() => null);
          if (!bytes && offline) throw Error("Not cached");
          if (!bytes) bytes = await download(url);
          const mime = (await fileTypeFromBuffer(bytes))?.mime;
          if (
            !mime ||
            (kind === "image"
              ? ![
                  "image/jpeg",
                  "image/png",
                  "image/webp",
                  "image/avif",
                ].includes(mime)
              : mime !== "video/mp4")
          )
            throw Error("Unexpected media type");
          if (kind === "image")
            await sharp(bytes, { limitInputPixels: 60000000 }).metadata();
          if (!cached) {
            await writeFile(path + ".tmp", bytes, { mode: 0o600 });
            await rename(path + ".tmp", path);
          }
          return { checksum: digest(bytes), bytes: bytes.length, mime };
        });
        ready[key] = info;
      } catch (e) {
        errors[key] =
          (offline &&
            (e as Error).message === "Not cached" &&
            previous?.[key]) ||
          (e as Error).message;
      }
      if (++n % 50 === 0)
        console.log(
          "Checked",
          n,
          "/",
          entries.length,
          "failed",
          Object.keys(errors).length,
        );
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  await store("media-checks", { ready, errors });
  return { ready, errors };
}
