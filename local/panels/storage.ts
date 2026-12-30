import { createHmac } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { check, env, one, pool } from "../../server/core";
import { guard } from "../../server/security";
import { processFile, s3 } from "../../server/media";

// Only this process has these objects. Never initialize an external bucket or worker.
export function storage(app: FastifyInstance) {
  const objects = new Map<string, Buffer>();
  s3.send = (async (command: any) => {
    const { Key, Body, Bucket } = command.input;
    check(Bucket === "uploads", "Private demo assets only", 403);
    const bytes = objects.get(Key);
    switch (command.constructor.name) {
      case "PutObjectCommand":
        objects.set(Key, Body);
        return {};
      case "DeleteObjectCommand":
        objects.delete(Key);
        return {};
      case "HeadObjectCommand":
        if (!bytes)
          throw Object.assign(Error("Missing upload"), {
            $metadata: { httpStatusCode: 404 },
          });
        return { ContentLength: bytes.length };
      case "GetObjectCommand":
        check(bytes, "Missing upload", 404);
        return { Body: { transformToByteArray: async () => bytes } };
      default:
        throw Error("External storage disabled");
    }
  }) as typeof s3.send;
  app.register(async (scoped) => {
    scoped.addContentTypeParser(
      "*",
      { parseAs: "buffer", bodyLimit: 8 * 1024 * 1024 },
      (_, body, done) => done(null, body),
    );
    scoped.put(
      "/uploads/staging/:key",
      { bodyLimit: 8 * 1024 * 1024 },
      async (req, res) => {
        const actor = await guard(req);
        const { signature, size, until } = req.query as Record<string, string>;
        const path = req.url.split("?")[0],
          key = path.slice("/uploads/".length);
        const signed = createHmac("sha256", env.S3_GATE!)
          .update([path, until, size, "", ""].join("|"))
          .digest("hex");
        check(
          signed === signature &&
            Number(until) > Date.now() &&
            Buffer.isBuffer(req.body) &&
            req.body.length === Number(size),
          "Invalid upload",
          403,
        );
        check(
          await one(
            "select id from media where id=$1 and owner=$2 and state in ('staging','failed')",
            [key.slice(8, 44), actor.id],
          ),
          "Unknown asset",
          403,
        );
        objects.set(key, req.body);
        return res.code(204).send();
      },
    );
  });
  // Process only image/video conversion and private résumé deletion.
  app.addHook("onSend", async (req, res, payload) => {
    if (req.method === "POST" && res.statusCode < 300) {
      const match = req.url.match(/^\/api\/v1\/media\/([\da-f-]+)$/);
      const body = req.body as { id?: string; action?: string };
      const rebuild =
        req.url === "/api/v1/admin/operations" && body?.action === "regenerate";
      if (
        rebuild ||
        (match && ["complete", "retry"].includes(body?.action ?? ""))
      ) {
        const id = rebuild ? body.id! : match![1];
        try {
          if (rebuild) {
            const { version } = await one(
              "select version from media where id=$1",
              [id],
            );
            const original = objects.get(
              "original/" + id + "/" + (version - 1),
            );
            check(original, "Original file unavailable");
            objects.set("staging/" + id, original);
          }
          await processFile(id);
          await pool.query(
            "update jobs set state='done',updated=now() where state='waiting' and kind in ('media','regenerate') and json_unquote(json_extract(payload,'$.id'))=$1",
            [id],
          );
        } catch {
          await pool.query(
            "update media set state='failed',failure='Check file type and size' where id=$1",
            [id],
          );
          await pool.query(
            "update jobs set state='failed',attempts=1,error='Check file type and size' where state='waiting' and kind in ('media','regenerate') and json_unquote(json_extract(payload,'$.id'))=$1",
            [id],
          );
        }
      }
      if (req.url === "/api/v1/admin/inbox" && (req.body as any).remove)
        objects.delete("resumes/" + (req.body as any).id);
      if (
        [
          "/api/v1/admin/invite",
          "/api/v1/inquiries",
          "/api/v1/applications",
        ].includes(req.url) ||
        req.url.endsWith("/workflow")
      )
        await pool.query(
          "update jobs set state='blocked', payload='{}' where state='waiting' and kind in ('publish','email','notify')",
        );
    }
    return payload;
  });
}
