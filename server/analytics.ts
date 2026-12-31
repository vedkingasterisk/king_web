import { Temporal } from "@js-temporal/polyfill";
import { mysqlTable, char, text, datetime } from "drizzle-orm/mysql-core";
import { sql, eq, and, gte, lt, inArray, desc } from "drizzle-orm";
import { db, one, rows, check } from "./core";
import { z } from "zod";
const events = mysqlTable("events", {
  id: char({ length: 36 }).primaryKey(),
  path: text().notNull(),
  visitor: char({ length: 36 }),
  session: char({ length: 36 }),
  kind: text().notNull(),
  created: datetime({ fsp: 6 }).notNull(),
  device: text(),
  channel: text(),
});
export async function analytics(query: unknown) {
  const { start, end, days, path } = z
    .object({
      start: z.iso.date().optional(),
      end: z.iso.date().optional(),
      days: z.coerce.number().int().min(1).max(90).default(7),
      path: z.string().max(200).default(""),
    })
    .parse(query);
  const zone =
    (
      await one(
        "select json_unquote(json_extract(h.data,'$.timezone')) zone from sections s join section_history h on s.name=h.name and s.live=h.version where s.name='settings'",
      )
    )?.zone || "Asia/Kolkata";
  const today = Temporal.Now.plainDateISO(zone);
  const a = start ? Temporal.PlainDate.from(start) : today.subtract({ days: days - 1 });
  const b = (end ? Temporal.PlainDate.from(end) : today).add({ days: 1 });
  const length = a.until(b).days;
  const at = (d: Temporal.PlainDate) => new Date(d.toZonedDateTime(zone).epochMilliseconds);
  const span = { first: at(a), last: at(b), previous: at(a.subtract({ days: length })), days: length };
  check(span.days >= 1 && span.days <= 180, "Select between 1 and 180 days");
  async function period(from: Date, to: Date) {
    const [summary] = await db
      .select({
        views: sql<number>`count(case when kind in ('view','article') then 1 end)`,
        sessions: sql<number>`count(distinct case when kind in ('view','article') then session end)`,
        visitors: sql<number>`count(distinct case when kind in ('view','article') then visitor end)`,
        demos: sql<number>`count(case when kind='demo' then 1 end)`,
        whatsapp: sql<number>`count(case when kind='whatsapp' then 1 end)`,
        brochures: sql<number>`count(case when kind='brochure' then 1 end)`,
      })
      .from(events)
      .where(
        and(gte(events.created, from), lt(events.created, to), path ? eq(events.path, path) : undefined),
      );
    const counts = await one(
      "select count(case when kind='inquiry' then 1 end) inquiries,count(case when kind='application' then 1 end) applications from submissions where created>=$1 and created<$2 and ($3='' or source=$3)",
      [from, to, path],
    );
    return { ...summary, ...counts };
  }
  const { first, last, previous } = span;
  const current = await period(first, last);
  const filters = and(
    gte(events.created, first),
    lt(events.created, last),
    inArray(events.kind, ["view", "article"]),
    path ? eq(events.path, path) : undefined,
  );
  const rank = (key: "device" | "path" | "channel", articles = false) =>
    db
      .select({ label: events[key], views: sql<number>`count(*)` })
      .from(events)
      .where(articles ? and(filters, eq(events.kind, "article")) : filters)
      .groupBy(events[key])
      .orderBy(desc(sql`count(*)`))
      .limit(20);
  const landing = await rows(
    `select path label,count(*) views from (select path,row_number() over(partition by session order by created,id) rn from events where kind in ('view','article') and created>=$1 and created<$2) l where rn=1 group by path order by views desc limit 12`,
    [first, last],
  );
  // Build local midnight boundaries with Temporal so DST and non-hour offsets
  // work without relying on MySQL time-zone tables. Return at most one row/day.
  const boundaries = Array.from({ length: span.days - 1 }, (_, i) => at(a.add({ days: i + 1 })));
  const bucket = boundaries.length
    ? "interval(to_seconds(created)," + boundaries.map((_, i) => "to_seconds($" + (i + 4) + ")").join(",") + ")"
    : "cast(0 as signed)";
  const dailyRows = await rows(
    "select " + bucket + " day_index,count(*) views from events " +
    "where created>=$1 and created<$2 and kind in ('view','article') and ($3='' or path=$3) group by day_index",
    [first, last, path, ...boundaries],
  );
  const counts = new Map(dailyRows.map(r => [Number(r.day_index), Number(r.views)]));
  const daily = dailyRows.length
    ? Array.from({ length: span.days }, (_, i) => ({
        label: a.add({ days: i }).toString(), views: counts.get(i) ?? 0,
      }))
    : [];
  return {
    zone,
    first,
    last,
    path,
    now: new Date(),
    current,
    prior: await period(previous, first),
    active: (
      await one("select count(distinct session) n from events where created>now()-interval 5 minute")
    ).n,
    daily,
    landing,
    pages: await rank("path"),
    articles: await rank("path", true),
    devices: await rank("device"),
    sources: await rank("channel"),
  };
}
