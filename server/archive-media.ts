import { createHash } from "node:crypto";
import { readFile, realpath } from "node:fs/promises";
import { join, sep } from "node:path";

// Read only owned originals from a local recovery snapshot. No table restore,
// customer uploads, derived files, or network fallback.
export async function archiveReader(directory: string) {
  const base = await realpath(directory);
  async function read(relative: string) {
    const path = await realpath(join(base, relative));
    if (!path.startsWith(base + sep)) throw Error("Outside archive");
    return readFile(path);
  }
  const items = new Map<string, { path: string; checksum: string }>();
  for (const row of JSON.parse((await read("media.json")).toString())) {
    if (row.owner != null || typeof row.source !== "string" ||
        !row.source.startsWith("https://kingasterisk.com/wp-content/uploads/")) continue;
    if (!/^[a-f0-9-]{36}$/.test(row.id) || !Number.isSafeInteger(row.version) ||
        row.version < 1 || !/^[a-f0-9]{64}$/.test(row.checksum) || items.has(row.source))
      throw Error("Invalid archive entry");
    items.set(row.source, {
      path: `objects/king-private/original/${row.id}/${row.version}._S3rver_object`,
      checksum: row.checksum,
    });
  }
  return async (url: string) => {
    const item = items.get(url);
    if (!item) throw Error("No approved original");
    const bytes = await read(item.path);
    if (createHash("sha256").update(bytes).digest("hex") !== item.checksum)
      throw Error("Archive checksum mismatch");
    return bytes;
  };
}
