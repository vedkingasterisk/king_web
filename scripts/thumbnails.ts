import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { solutionMedia } from "../src/data/solutionMedia";
import { serviceMedia } from "../src/data/serviceMedia";
const list = new Set([
  ...Object.values(serviceMedia).flatMap((p) => p.gallery.map((s) => s.image)),
  ...Object.values(solutionMedia).flatMap((p) =>
    "gallery" in p ? p.gallery.map((s) => s.src) : [],
  ),
]);
for (const file of list) {
  if (!file.startsWith("/images/")) continue;
  const dest = "dist/images/thumbs" + file + ".webp";
  await mkdir(dirname(dest), { recursive: true });
  await sharp("public" + file)
    .resize({ width: 224, withoutEnlargement: true })
    .webp({ quality: 85 })
    .toFile(dest);
}
console.log("Gallery previews generated", list.size);

// Keep the source PNGs for direct links and full-size viewing. These are the
// illustrations displayed inside narrow columns, never product screenshots.
const illustrations = new Set([
  ...Object.values(serviceMedia).map(m => m.illustration),
  solutionMedia["voip-development"].photos[0],
  "/images/solutions/ai-integration-section.png",
]);
for (const file of illustrations) {
  if (!file?.endsWith("-section.png")) continue;
  const widths = file.endsWith("ai-integration-section.png") ? [384, 576] : [576, 1152];
  for (const width of widths) {
    const dest = "dist/images/thumbs" + file + "." + width + ".webp";
    await mkdir(dirname(dest), { recursive: true });
    await sharp("public" + file).resize({width, withoutEnlargement: true})
      .webp({quality: 93, smartSubsample: true}).toFile(dest);
  }
}
