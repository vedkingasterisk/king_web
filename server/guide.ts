import { z } from "zod";
import { ids, languages, events, families, registry } from "../src/guide/registry";

const target = z.enum(ids);
const label = z
  .string()
  .min(1)
  .max(72)
  .refine(
    (s) =>
      s === s.trim() &&
      !/[<>\u0000-\u001f\u007f\u202a-\u202e]|(?:https?|data|javascript|vbscript):|www\./i.test(s),
    "Use short plain text without links",
  );
export const guideSettings = z.strictObject({
  enabled: z.boolean(),
  sectionHints: z.boolean().optional(),
  limit: z.int().min(0).max(2),
  interval: z.int().min(60).max(3600),
  targets: z
    .array(target)
    .max(ids.length)
    .refine((list) => new Set(list).size === list.length),
  copy: z.partialRecord(target, z.partialRecord(z.enum(languages), label)),
});
export const guideEvent = z
  .strictObject({
    kind: z.enum(events),
    family: z.enum(families),
    target: target.optional(),
  })
  .refine(({ kind, family, target }) =>
    target
      ? Object.values(registry[family])
          .flat()
          .some((t) => t.id === target)
      : kind === "opened" || kind === "dismissed",
  );
