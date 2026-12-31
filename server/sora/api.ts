import type { FastifyInstance } from "fastify";
import { Readable } from "node:stream";
import { z } from "zod";
import type { createLibrary } from "./library";
import { answer, fallback } from "./search";
import * as model from "./model";
import { approvedPath } from "./types";
const path = z.string().max(1024).refine(approvedPath).optional();
const schema = z
  .object({
    message: z
      .string()
      .trim()
      .min(1)
      .max(500)
      .refine((message) => !/\p{Cc}/u.test(message.replace(/[\n\t]/g, ""))),
    path,
    previous: path,
  })
  .strict();
export function soraRoutes(app: FastifyInstance, library: ReturnType<typeof createLibrary>) {
  app.post(
    "/api/v1/sora",
    { bodyLimit: 5000, config: { compress: false, rateLimit: { max: 24, timeWindow: 60000 } } },
    async (req, res) => {
      const { message, path, previous } = schema.parse(req.body);
      let reply;
      try {
        const index = await library();
        reply = await answer(index, message, path, previous, model);
        if (process.env.SORA_MODEL_URL && index !== (await library())) reply = fallback(message);
      } catch {
        reply = fallback(message);
      }
      const { text, sources, lang } = reply;
      async function* stream() {
        for (const chunk of text.match(/.{1,24}(?:\s+|$)|\S+\s*/gs) ?? []) {
          if (res.raw.destroyed) return;
          yield JSON.stringify({ chunk }) + "\n";
          await new Promise((resolve) => setTimeout(resolve, 24));
        }
        yield JSON.stringify({ sources, lang }) + "\n";
      }
      return res
        .type("application/x-ndjson; charset=utf-8")
        .header("Cache-Control", "private, no-store")
        .header("X-Accel-Buffering", "no")
        .send(Readable.from(stream()));
    },
  );
}
