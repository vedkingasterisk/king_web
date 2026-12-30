// Hostinger loads this file synchronously with require(). Keep all async
// module graphs (including the TypeScript loader) behind dynamic imports.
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
async function start() {
  await import("tsx/esm");
  if (process.env.KING_PUBLIC_PREVIEW === "1") {
    const { publicPreview } = await import("./server/public-preview.js");
    const app = await publicPreview(process.env.ORIGIN);
    await app.listen({ host: process.env.HOST, port: Number(process.env.PORT) });
    return app;
  }
  await import("./server/index.ts");
}

export const startup = start();
startup.catch(error => {
  console.error("KingAsterisk startup failed", error);
  process.exit(1);
});
