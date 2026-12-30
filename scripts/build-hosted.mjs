// Fastify hosting can provide only an entry file, with no separate build step.
// Build once during production installation. Never connect to a database here.
import { execFileSync } from "node:child_process";

if (process.env.NODE_ENV === "production") {
  execFileSync(process.execPath, [process.env.npm_execpath, "run", "build"], { stdio: "inherit" });
}
