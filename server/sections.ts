import { z } from "zod";
import { guideSettings } from "./guide";
import { sources } from "./import";
import { tx, check, log, one, enqueue, type Actor } from "./core";
export const pinned =
  /^(companyPhoto|shortBrand|homeUrl|id|slug|index|previewType|icon|iconName|video|image|logoUrl|src|screen|screenshotUrl|original|videoUrl|hero|illustration|directoryImage|heroScreen|variant|type|key|color|gradient|className|brandColor|rating)$/i;
export const sortable = [
  "TESTIMONIALS",
  "LATEST_UPDATES",
  "TECHNOLOGIES",
  "INDUSTRIES",
  "FOOTER_COMPANY_LINKS",
  "FOOTER_SERVICE_LINKS",
  "FOOTER_LEGAL_LINKS",
  "clientReviews",
  "teamGroups",
  "cultureEvents",
  "jobs",
  "HERO_SLIDES",
];
function validate(original: any, data: any, key: string, top = false) {
  if (data === original) return;
  if (typeof original === "string")
    check(
      !/^\/(?:images|videos|documents)\//.test(original),
      "Original media is protected",
    );
  if (top && sortable.includes(key)) {
    check(
      Array.isArray(data) && data.length > 0 && data.length <= original.length,
      "Keep at least one item",
    );
    const identity = [
      "id",
      "image",
      "logoUrl",
      "href",
      "title",
      "name",
      "project",
      "label",
    ].find(
      (k) =>
        original.every((row: any) => typeof row[k] === "string") &&
        new Set(original.map((row: any) => row[k])).size === original.length,
    );
    if (identity && ["id", "image", "logoUrl"].includes(identity)) {
      check(new Set(data.map((r: any) => r[identity])).size === data.length);
      for (const row of data) {
        const ref = original.find((r: any) => r[identity] === row[identity]);
        check(ref, "Cannot replace a required item");
        validate(ref, row, key);
      }
      return;
    }
  }
  if (Array.isArray(original)) {
    check(
      Array.isArray(data) && data.length === original.length,
      "Preserve required entries",
    );
    original.forEach((item, i) => validate(item, data[i], key));
    return;
  }
  if (original && typeof original === "object") {
    check(
      data &&
        typeof data === "object" &&
        !Array.isArray(data) &&
        Object.keys(original).length === Object.keys(data).length,
      "Invalid content shape",
    );
    for (const k of Object.keys(original)) {
      check(Object.hasOwn(data, k));
      validate(original[k], data[k], k);
    }
    return;
  }
  check(
    typeof data === typeof original && !pinned.test(key),
    "Protected field " + key,
  );
  if (typeof data === "boolean") return;
  if (key === "start") {
    z.int().min(0).max(86400).parse(data);
    return;
  }
  check(
    typeof data === "string" &&
      data.length <= Math.max(4000, original.length * 2) &&
      (!original || data.trim()) &&
      !/[<>\u0000]|(?:javascript|data|vbscript)\s*:/i.test(data),
    "Invalid " + key,
  );
  if (
    /^(?:https?:|mailto:|tel:|#|\/)/i.test(original) ||
    /(?:href|url)$/i.test(key)
  ) {
    check(
      !/[\s\\]/.test(data) &&
        /^((?:\/|#)(?!\/)|https:\/\/|tel:\+?[\d]+$|mailto:)/.test(data),
      "Use an approved URL",
    );
    if (data.startsWith("https:")) {
      const target = new URL(data);
      check(
        !target.username &&
          !target.password &&
          [
            "kingasterisk.com",
            "www.kingasterisk.com",
            "demo.kingasterisk.com",
            "wa.me",
            ...(original.startsWith("https:")
              ? [new URL(original).hostname]
              : []),
          ].includes(target.hostname),
        "Unapproved host",
      );
    }
  }
  if (key === "email") z.email().parse(data);
}
export async function sectionChange(actor: Actor, body: unknown) {
  const { name, version, data, action, from } = z
    .object({
      name: z.string().max(240),
      version: z.int(),
      data: z.unknown().optional(),
      action: z.enum(["save", "publish", "restore"]),
      from: z.int().optional(),
    })
    .parse(body);
  check(Object.hasOwn(sources, name), "Unknown section");
  check(
    !["companyPhoto", "aboutPhotos", "careerPhotos", "originals"].includes(
      name,
    ),
    "Original files are protected",
    403,
  );
  return tx(async (c) => {
    const s = await one(
      "select * from sections where name=$1 for update",
      [name],
      c,
    );
    check(
      s && s.version === version,
      "A newer draft exists. Reload this section.",
      409,
    );
    if (action === "publish") {
      await c.query(
        "update sections set live=version,updated=now() where name=$1",
        [name],
      );
      await enqueue(c, "invalidate", { id: name });
    } else {
      const value =
        action === "restore"
          ? (
              await one(
                "select data from section_history where name=$1 and version=$2",
                [name, from],
                c,
              )
            )?.data
          : data;
      if (name === "websiteGuide") {
        guideSettings.parse(value);
      } else if (name === "socialProfiles") {
        const profiles = z
          .object({
            LinkedIn: z.string(),
            YouTube: z.string(),
            Facebook: z.string(),
            Instagram: z.string(),
            X: z.string(),
          })
          .strict()
          .parse(value);
        for (const [network, link] of Object.entries(profiles)) {
          if (!link) continue;
          const url = new URL(z.url().max(300).parse(link));
          const host = network.toLowerCase() + ".com";
          check(
            url.protocol === "https:" &&
              [host, "www." + host].includes(url.hostname) &&
              !url.username &&
              !url.password &&
              !url.port &&
              !url.search &&
              !url.hash &&
              /^\/(?:company\/|channel\/|user\/|in\/)?@?[a-zA-Z0-9._-]+\/?$/.test(
                url.pathname,
              ),
            "Use the official " + network + " profile URL",
          );
        }
      } else if (name === "settings") {
        const config = z
          .object({
            timezone: z.string(),
            retentionDays: z.int().min(30).max(3650),
            notifications: z.boolean(),
            defaultDescription: z.string().max(360),
          })
          .strict()
          .parse(value);
        check(
          await one(
            "select 1 from pg_timezone_names where name=$1",
            [config.timezone],
            c,
          ),
          "Unknown timezone",
        );
      } else validate(sources[name], value, name, true);
      await c.query(
        "insert into section_history(name,version,editor,data) values($1,$2,$3,$4)",
        [name, version + 1, actor.id, JSON.stringify(value)],
      );
      await c.query(
        "update sections set version=version+1,updated=now() where name=$1",
        [name],
      );
    }
    await log(c, actor.id, "section " + action, name);
    return one("select * from sections where name=$1", [name], c);
  });
}
