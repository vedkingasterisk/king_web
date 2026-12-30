import { MysqlDialect } from "kysely";
import { check } from "./check";
import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins";
import { randomUUID, createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { env, prod, origin, pool, driver, tx, type Client } from "./runtime";
export { hosted, env, prod, origin, pool, tx, db, ping, type Client } from "./runtime";
export const rows = async (text: string, values: unknown[] = [], c: Client = pool) =>
  (await c.query(text, values)).rows;
export const one = async (...args: Parameters<typeof rows>) => (await rows(...args))[0];
export { check } from "./check";
export const hash = (s: string | Buffer) => createHash("sha256").update(s).digest("hex");
export const secret = () => randomBytes(32).toString("hex");
export const log = (c: Client, actor: string, action: string, target: string) =>
  c.query("insert into audit(actor,action,target) values($1,$2,$3)", [actor, action, target]);
export const enqueue = (
  c: Client,
  kind: string,
  data: unknown,
  key: string = randomUUID(),
  at = new Date(),
) =>
  c.query("insert into jobs(kind,payload,unique_key,at) values($1,$2,$3,$4) /* deduplicate */", [
    kind,
    data,
    key,
    at,
  ]);
export const auth = betterAuth({
  baseURL: origin,
  basePath: "/api/v1/auth",
  secret: z.string().min(32).parse(env.AUTH_SECRET),
  database: { dialect: new MysqlDialect({ pool: driver }), type: "mysql", transaction: true },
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
  const staff = await one("select role from staff where id=$1 and active", [session.user.id]);
  if (staff)
    return {
      id: session.user.id,
      email: session.user.email,
      role: staff.role,
      twoFactorEnabled: !!session.user.twoFactorEnabled,
    } as Actor;
}
export function can(user: Actor, level: "editor" | "publisher" | "admin" | "owner") {
  check(
    ["editor", "publisher", "admin", "owner"].indexOf(user.role) >=
      ["editor", "publisher", "admin", "owner"].indexOf(level),
    "Permission denied",
    403,
  );
}
export async function register(email: string, role: string, actor?: Actor, password = secret()) {
  return tx(async (c) => {
    await c.query("select name from migrations where name='001_content.sql' for update");
    if (!actor) check(!(await one("select id from staff limit 1", [], c)), "Owner already exists");
    else can(actor, role === "owner" ? "owner" : "admin");
    const { user } = await auth.api.signUpEmail({
      body: { name: email.split("@")[0], email, password },
    });
    await c.query("insert into staff(id,role,invited_by) values($1,$2,$3)", [user.id, role, actor?.id]);
    await c.query("delete from session where `userId`=$1", [user.id]);
    await log(c, actor?.id || user.id, "invite " + role, user.id);
    return user.id;
  });
}
export const recover = (email: string) =>
  auth.api.requestPasswordReset({
    body: { email, redirectTo: origin + "/seo/" },
  });
