import { build } from "esbuild";
import { resolve } from "node:path";
import { randomBytes } from "node:crypto";
import ffmpeg from "@ffmpeg-installer/ffmpeg";
if (process.env.NODE_ENV === "production") throw Error("Local rehearsal only");
// No inherited targets, mail credentials, worker, scanner or external model.
const origin = "http://127.0.0.1:4186";
for (const key of Object.keys(process.env))
  if (!["PATH", "HOME", "TMPDIR", "LANG", "TZ", "SystemRoot"].includes(key))
    delete process.env[key];
Object.assign(process.env, {
  NODE_ENV: "development",
  ORIGIN: origin,
  ASSET_URL: origin + "/private-media",
  AUTH_SECRET: randomBytes(32).toString("hex"),
  S3_GATE: randomBytes(32).toString("hex"),
  S3_ENDPOINT: origin,
  PRIVATE_BUCKET: "uploads",
  FFMPEG: ffmpeg.path,
});
const { build: bundleStaff } = await import("vite");
await bundleStaff({
  configFile: false,
  envFile: false,
  logLevel: "error",
  publicDir: false,
  build: {
    outDir: ".local/panel-ui",
    rollupOptions: { input: resolve("staff.html") },
  },
});
const result = await build({
  entryPoints: ["local/panels/server.ts"],
  platform: "node",
  format: "esm",
  bundle: true,
  packages: "external",
  outfile: "local/.local/panel-demo.mjs",
  metafile: true,
  plugins: [
    {
      name: "memory-only",
      setup(b) {
        b.onResolve({ filter: /^\.\/runtime$/ }, (args) => {
          if (args.importer === resolve("server/core.ts"))
            return { path: resolve("local/panels/memory.ts") };
        });
      },
    },
  ],
});
if (
  Object.keys(result.metafile.inputs).some((p) =>
    /^server\/(runtime|database|worker|deliver|index)\.ts$/.test(p),
  ) ||
  !result.metafile.inputs["local/panels/memory.ts"]
)
  throw Error("Unexpected dependencies");
await import("../.local/panel-demo.mjs");
