import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";
import { sql, eq, and, gte, lt, inArray, desc } from "drizzle-orm";
import { db, one, rows, check } from "./core";
import { z } from "zod";
const events = pgTable("events", {
  id: uuid().primaryKey(),
  path: text().notNull(),
  visitor: uuid(),
  session: uuid(),
  kind: text().notNull(),
  created: timestamp({ withTimezone: true }).notNull(),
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
        "select h.data->>'timezone' zone from sections s join section_history h on s.name=h.name and s.live=h.version where s.name='settings'",
      )
    )?.zone || "Asia/Kolkata";
  const span = await one(
    `with d as (select coalesce($1::date, (now() at time zone $4)::date+1-$3::int) a,coalesce($2::date,(now() at time zone $4)::date)+1 b)
 select (a::timestamp at time zone $4) first,(b::timestamp at time zone $4) last,((a-(b-a))::timestamp at time zone $4) previous,b-a days from d`,
    [start, end, days, zone],
  );
  check(span.days >= 1 && span.days <= 180, "Select between 1 and 180 days");
  async function period(from: Date, to: Date) {
    const [summary] = await db
      .select({
        views: sql<number>`count(*) filter(where kind in ('view','article'))::int`,
        sessions: sql<number>`count(distinct session) filter(where kind in ('view','article'))::int`,
        visitors: sql<number>`count(distinct visitor) filter(where kind in ('view','article'))::int`,
        demos: sql<number>`count(*) filter(where kind='demo')::int`,
        whatsapp: sql<number>`count(*) filter(where kind='whatsapp')::int`,
        brochures: sql<number>`count(*) filter(where kind='brochure')::int`,
      })
      .from(events)
      .where(
        and(
          gte(events.created, from),
          lt(events.created, to),
          path ? eq(events.path, path) : undefined,
        ),
      );
    const counts = await one(
      "select count(*) filter(where kind='inquiry')::int inquiries,count(*) filter(where kind='application')::int applications from submissions where created>=$1 and created<$2 and ($3='' or source=$3)",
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
      .select({ label: events[key], views: sql<number>`count(*)::int` })
      .from(events)
      .where(articles ? and(filters, eq(events.kind, "article")) : filters)
      .groupBy(events[key])
      .orderBy(desc(sql`count(*)`))
      .limit(20);
  const landing = await rows(
    `select path label,count(*)::int views from (select distinct on(session) path from events where kind in ('view','article') and created>=$1 and created<$2 order by session,created) l group by path order by views desc limit 12`,
    [first, last],
  );
  const daily = await rows(
    `select to_char(created at time zone $3,'YYYY-MM-DD') label,count(*)::int views from events where created>=$1 and created<$2 and kind in ('view','article') and ($4='' or path=$4) group by 1 order by 1`,
    [first, last, zone, path],
  );
  if (daily.length) {
    const fmt = new Intl.DateTimeFormat("sv-SE", { timeZone: zone });
    const all = Array.from({ length: span.days }, (_, i) =>
      fmt.format(new Date(+first + (i * 24 + 12) * 3600000)),
    );
    const values = new Map(daily.map((r) => [r.label, r.views]));
    daily.splice(
      0,
      daily.length,
      ...all.map((label) => ({ label, views: values.get(label) || 0 })),
    );
  }
  return {
    zone,
    first,
    last,
    path,
    now: new Date(),
    current,
    prior: await period(previous, first),
    active: (
      await one(
        "select count(distinct session)::int n from events where created>now()-interval '5 minutes'",
      )
    ).n,
    daily,
    landing,
    pages: await rank("path"),
    articles: await rank("path", true),
    devices: await rank("device"),
    sources: await rank("channel"),
  };
}
