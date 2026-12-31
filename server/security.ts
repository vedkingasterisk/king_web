import type { FastifyInstance, FastifyRequest } from "fastify";
import { fromNodeHeaders } from "better-auth/node";
import { auth, can, check, identify, origin, prod, env } from "./core";
import { ZodError } from "zod";
import { browserPolicy } from "./browser-policy";
export async function guard(
  req: FastifyRequest,
  role: Parameters<typeof can>[1] = "editor",
  allowSetup = false,
) {
  const u = await identify(fromNodeHeaders(req.headers));
  check(u, "Please sign in", 401);
  check(
    allowSetup || !prod || u.twoFactorEnabled,
    "Set up two-factor authentication first",
    403,
  );
  can(u, role);
  return u;
}
const endpoints = new Set([
  "sign-in/email",
  "sign-out",
  "request-password-reset",
  "reset-password",
  "two-factor/enable",
  "two-factor/verify-totp",
  "two-factor/verify-backup-code",
]);
export function security(app: FastifyInstance) {
  const assetOrigin = new URL(env.ASSET_URL!).origin;
  const storageOrigin = new URL(env.S3_ENDPOINT!).origin;
  const application = env.VITE_APPLICATION_ENDPOINT
    ? new URL(env.VITE_APPLICATION_ENDPOINT, origin).origin
    : "";
  app.addHook("onRequest", async (req, res) => {
    if (new URL(origin).hostname.endsWith(".hostingersite.com")) res.header("X-Robots-Tag","noindex, nofollow, noarchive");
    const path = req.url.split("?")[0];
    browserPolicy(res, path, prod, assetOrigin, storageOrigin, application);
    if (/^\/(api|seo|admin|preview)(\/|$)/.test(path))
      res
        .header("Cache-Control", "private, no-store")
        .header("X-Robots-Tag", "noindex, nofollow")
        .header("Referrer-Policy", "no-referrer");
    const devOrigin =
      !prod &&
      ["http://127.0.0.1:5173", "http://localhost:5173"].includes(
        req.headers.origin || "",
      );
    if (!["GET", "HEAD"].includes(req.method))
      check(
        (req.headers.origin === origin || devOrigin) &&
          req.headers["x-king"] === "1",
        "Origin check failed",
        403,
      );
  });
  app.setErrorHandler((err: any, req, res) => {
    const validation = err instanceof ZodError;
    const status = validation
      ? 400
      : err.code === "ER_DUP_ENTRY"
        ? 409
        : err.statusCode || 500;
    res.header("Cache-Control", "private, no-store");
    if (status >= 500)
      console.error(
        "Server error",
        req.routeOptions.url,
        err.code || err.name,
        prod ? "" : err.stack?.split("\n").slice(1, 4),
      );
    res.code(status).send({
      error: err.safe
        ? err.message
        : validation
          ? "Invalid request. Check the submitted fields."
          : status === 409
            ? "Already in use"
            : status === 429
              ? "Too many requests. Try again later."
              : "Could not complete request",
    });
  });
  app.post(
    "/api/v1/auth/*",
    { bodyLimit: 16384, config: { rateLimit: { max: 15, timeWindow: 60000 } } },
    async (req, res) => {
      const path = (req.params as any)["*"];
      check(endpoints.has(path), "Unavailable", 404);
      if (path === "two-factor/enable") {
        const actor = await guard(req, "editor", true);
        check(!actor.twoFactorEnabled, "MFA is already active", 409);
        check(
          !(req.body as any)?.method || (req.body as any).method === "totp",
          "Use an authenticator app",
        );
      }
      const response = await auth.handler(
        new Request(origin + "/api/v1/auth/" + path, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            origin,
            cookie: req.headers.cookie || "",
          },
          body: JSON.stringify(req.body),
        }),
      );
      res
        .code(response.status)
        .header("Set-Cookie", response.headers.getSetCookie())
        .type("application/json");
      if (response.status >= 500) {
        return { error: "Authentication service unavailable" };
      }
      const body = await response.text();
      if (!body) return body;
      if (!response.ok) {
        const message = response.status === 429 ? "Too many requests. Try again later."
          : path === "sign-in/email" ? "Invalid email or password."
          : path === "reset-password" ? "Invalid or expired reset link. Request a new one."
          : path.startsWith("two-factor/") ? "Check your password or authentication code."
          : "Could not complete request.";
        return { error: message };
      }
      // Session credentials travel in HttpOnly cookies. Keep enrollment
      // data and two-factor challenges available to the staff UI.
      const result = JSON.parse(body);
      if (result && typeof result === "object") delete result.token;
      return result;
    },
  );
  app.get("/api/v1/me", async (req) => ({
    ...(await guard(req, "editor", true)),
    requireMFA: prod,
  }));
}
