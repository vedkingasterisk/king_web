// Static hosts have no chat API. Use only the public pages in this build.
// Never load an environment file, the local WordPress archive or staff data.
import { Worker } from "node:worker_threads";
import { once } from "node:events";
import { writeFile } from "node:fs/promises";
const worker = new Worker("./dist/sora-index.mjs", {
  workerData: {
    sections: {},
    posts: [],
    articles: [],
    databaseBlog: false,
    updated: new Date().toISOString(),
  },
});
const [entries] = await once(worker, "message");
const pages = entries.filter((e) => !e.url.startsWith("/blog/page/") && e.kind !== "document");
await writeFile("dist/assets/sora-public.json", JSON.stringify(pages));
