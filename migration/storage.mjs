import { objectStore } from "../local/store/index.mjs";
import { lab } from "../server/mysql.ts";
const env = process.env;
lab(env);
const store = await objectStore({
  directory: env.LAB_OBJECTS,
  origins: [env.ORIGIN],
  gate: env.S3_GATE,
});
await store.listen({ host: "127.0.0.1", port: Number(new URL(env.S3_ENDPOINT).port) });
