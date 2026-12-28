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
