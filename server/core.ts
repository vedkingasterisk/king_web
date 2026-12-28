import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins";
import { randomUUID, createHash, randomBytes } from "node:crypto";
import { z } from "zod";
export const env = process.env,
  prod = env.NODE_ENV === "production";
export const origin = z.url().parse(env.ORIGIN);
if (origin !== new URL(origin).origin)
  throw Error("Use the exact ORIGIN without a trailing slash");
for (const value of [env.ASSET_URL, env.S3_ENDPOINT]) {
  const url = new URL(z.url().parse(value));
  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    (prod && url.protocol !== "https:")
  )
    throw Error("Check asset and storage URLs");
}
if (
  prod &&
  (!origin.startsWith("https://") ||
    !env.SMTP_URL ||
    !env.ASSET_URL ||
    !env.NOTIFY_TO ||
    !env.SCANNER ||
    !env.MAIL_FROM ||
    env.S3_GATE)
)
  throw Error("Production configuration incomplete");
export const pool = new pg.Pool({
  connectionString: z
    .string()
    .min(1)
    .parse(
      process.argv[2] === "migrate"
        ? env.MIGRATION_URL || env.DATABASE_URL
        : env.DATABASE_URL,
    ),
  max: 10,
  connectionTimeoutMillis: 5000,
});
export const db = drizzle(pool);
export const ping = () => db.execute(sql`select 1`);
export type Client = Pick<pg.PoolClient, "query">;
export async function tx<T>(fn: (c: Client) => Promise<T>) {
  const c = await pool.connect();
  try {
    await c.query("begin");
    const result = await fn(c);
    await c.query("commit");
    return result;
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}
export const rows = async (
  text: string,
  values: unknown[] = [],
  c: Client = pool,
) => (await c.query(text, values)).rows;
export const one = async (...args: Parameters<typeof rows>) =>
  (await rows(...args))[0];
export function check(
  ok: unknown,
  message = "Invalid request",
  statusCode = 400,
): asserts ok {
  if (!ok) throw Object.assign(Error(message), { statusCode, safe: true });
}
export const hash = (s: string | Buffer) =>
  createHash("sha256").update(s).digest("hex");
export const secret = () => randomBytes(32).toString("hex");
export const log = (c: Client, actor: string, action: string, target: string) =>
  c.query("insert into audit(actor,action,target) values($1,$2,$3)", [
    actor,
    action,
    target,
  ]);
export const enqueue = (
  c: Client,
  kind: string,
  data: unknown,
  key: string = randomUUID(),
  at = new Date(),
) =>
  c.query(
    "insert into jobs(kind,payload,unique_key,at) values($1,$2,$3,$4) on conflict do nothing",
    [kind, data, key, at],
  );
export const auth = betterAuth({
  baseURL: origin,
  basePath: "/api/v1/auth",
  secret: z.string().min(32).parse(env.AUTH_SECRET),
  database: pool,
  trustedOrigins: [origin],
  advanced: {
    useSecureCookies: prod,
    defaultCookieAttributes: { sameSite: "lax", httpOnly: true },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 12,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, token }) => {
      await enqueue(pool, "email", {
        to: user.email,
        subject: "Set your KingAsterisk password",
        text: origin + "/seo/#reset/" + token,
      });
    },
  },
  plugins: [twoFactor({ issuer: "KingAsterisk" })],
  session: { expiresIn: 43200, updateAge: 1800 },
});
export type Actor = {
  id: string;
  email: string;
  role: string;
  twoFactorEnabled: boolean;
};
export async function identify(headers: Headers) {
  const session = await auth.api.getSession({ headers });
  if (!session) return;
  const staff = await one("select role from staff where id=$1 and active", [
    session.user.id,
  ]);
  if (staff)
    return {
      id: session.user.id,
      email: session.user.email,
      role: staff.role,
      twoFactorEnabled: !!session.user.twoFactorEnabled,
    } as Actor;
}
export function can(
  user: Actor,
  level: "editor" | "publisher" | "admin" | "owner",
) {
  check(
    ["editor", "publisher", "admin", "owner"].indexOf(user.role) >=
      ["editor", "publisher", "admin", "owner"].indexOf(level),
    "Permission denied",
    403,
  );
}
export async function register(
  email: string,
  role: string,
  actor?: Actor,
  password = secret(),
) {
  return tx(async (c) => {
    await c.query("select pg_advisory_xact_lock(123489)");
    if (!actor)
      check(
        // Local panel accounts can be provisioned before the first Owner.
        !(await one(
          prod || origin !== "http://127.0.0.1:4178" ||
            new URL(env.DATABASE_URL!).host !== "127.0.0.1:55474"
            ? "select id from staff limit 1"
            : "select id from staff where role='owner' limit 1",
          [],
          c,
        )),
        "Owner already exists",
      );
    else can(actor, role === "owner" ? "owner" : "admin");
    const { user } = await auth.api.signUpEmail({
      body: { name: email.split("@")[0], email, password },
    });
    await c.query("insert into staff(id,role,invited_by) values($1,$2,$3)", [
      user.id,
      role,
      actor?.id,
    ]);
    await c.query('delete from session where "userId"=$1', [user.id]);
    await log(c, actor?.id || user.id, "invite " + role, user.id);
    return user.id;
  });
}
export const recover = (email: string) =>
  auth.api.requestPasswordReset({
    body: { email, redirectTo: origin + "/seo/" },
  });
