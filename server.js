// Hostinger starts a JavaScript entry point directly. Register the TypeScript
// loader before importing Fastify so this also works without npm run start.
import "tsx/esm";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));
if (!["dist/index.html", "dist/staff.html", "dist/sora-index.mjs", "dist/assets/sora-public.json"].every(existsSync)) {
  throw new Error("Missing website build. Run npm run build before starting Fastify.");
}
if (process.env.NODE_ENV === "production") {
  process.env.HOST ||= "0.0.0.0";
  process.env.PORT ||= "3000";
}
if (process.env.KING_PUBLIC_PREVIEW === "1") {
  const { publicPreview } = await import("./server/public-preview.js");
  const app = await publicPreview(process.env.ORIGIN);
  await app.listen({ host: process.env.HOST, port: Number(process.env.PORT) });
} else {
  await import("./server/index.ts");
}
