import { lookup } from "node:dns/promises";
import { networkInterfaces } from "node:os";
import ipaddr from "ipaddr.js";

// Validate the same host that pg will dial. An absent host normally defaults
// to localhost, and pg URLs can otherwise override their host via the query.
function address(value: string) {
  return ipaddr.process(value.split("%")[0]).toString();
}

function localAddress(value: string) {
  const ip = ipaddr.process(value.split("%")[0]);
  return (
    ["loopback", "unspecified", "linkLocal"].includes(ip.range()) ||
    Object.values(networkInterfaces()).some((entries) =>
      entries?.some((entry) => address(entry.address) === ip.toString()),
    )
  );
}

export function databaseOptions(value?: string) {
  try {
    if (!value) throw Error();
    const url = new URL(value);
    if (
      !["postgres:", "postgresql:"].includes(url.protocol) ||
      !url.hostname ||
      url.hostname.includes("%") ||
      url.hash ||
      !url.username ||
      !url.pathname.slice(1)
    )
      throw Error();
    const host = new URL("http://" + url.hostname).hostname.replace(/^\[|\]$/g, "").replace(/\.$/, "");
    if (
      !host ||
      host === "localhost" ||
      host.endsWith(".localhost") ||
      (ipaddr.isValid(host) && localAddress(host))
    )
      throw Error();
    for (const [key, option] of url.searchParams) {
      if (key === "sslmode" && ["require", "verify-full"].includes(option)) continue;
      if (key === "channel_binding" && ["require", "prefer"].includes(option)) continue;
      if (key === "application_name") continue;
      throw Error();
    }
    return {
      host,
      port: Number(url.port || 5432),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: decodeURIComponent(url.pathname.slice(1)),
      application_name: url.searchParams.get("application_name") || "kingasterisk",
      ssl: { rejectUnauthorized: true },
      enableChannelBinding: true,
      connectionTimeoutMillis: 5000,
    };
  } catch {
    // URL parser exceptions can include the password.
    throw Error(
      "A remote PostgreSQL URL with a host, user and database is required. Local databases are disabled.",
    );
  }
}

export async function remoteDatabase(value?: string) {
  const options = databaseOptions(value);
  const addresses = await lookup(options.host, { all: true });
  if (!addresses.length || addresses.some((item) => localAddress(item.address)))
    throw Error("The PostgreSQL host resolves to a local address.");
  return options;
}

export async function validateRemoteHost(host: string) {
  if (!/^[a-z0-9.-]+$/i.test(host) || /(^|\.)localhost\.?$/i.test(host))
    throw Error("Remote database host required");
  const addresses = await lookup(host, { all: true });
  if (!addresses.length || addresses.some((item) => localAddress(item.address)))
    throw Error("Database host resolves locally");
}
