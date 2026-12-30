import { inventory, routes } from "../server/import";
import { archiveReader } from "../server/archive-media";

// No credentials, DB connection, network requests or writes.
const { summary, assets } = await inventory();
console.log({
  routes: routes.length,
  ...summary,
  remoteMedia: assets.size - summary.files,
});
if (summary.missing.length || summary.missingLocalRefs.length)
  process.exitCode = 1;
const archive = process.argv.find(s => s.startsWith("--archive="));
if (archive) {
  const read = await archiveReader(archive.slice(10));
  let verified = 0;
  for (const url of assets.keys()) {
    if (!url.startsWith("https:")) continue;
    await read(url);
    verified++;
  }
  console.log("Verified archived originals", verified);
}
