import { discover } from "../server/wordpress/discover";
import { audit } from "../server/wordpress/audit";
const offline = process.argv.includes("--offline");
if (!offline && !process.argv.includes("--cached-posts")) await discover();
await audit(
  process.argv.find((s) => s.startsWith("--archive="))?.slice(10),
  offline,
);
