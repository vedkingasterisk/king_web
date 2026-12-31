import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { guard } from "./security";
import {
  can,
  check,
  tx,
  log,
  env,
  one,
  rows,
  pool,
  enqueue,
  register,
  recover,
} from "./core";
import { roles } from "./contract";
import { safePath } from "./posts";
import { read } from "./media";
import { sectionChange } from "./sections";
import { analytics } from "./analytics";
const prefix = "/api/v1/admin/";
const team = () =>
  rows(
    'select s.id,s.role,s.active,s.created,u.email,u.`twoFactorEnabled` mfa,(select count(*) from session where `userId`=s.id and `expiresAt`>now()) sessions from staff s join `user` u on s.id=u.id order by s.created',
  );
const ledgerQuery = z.object({
  pg: z.coerce.number().int().min(1).max(10000000),
  q: z.string().max(1000).default(""),
  zone: z.string().max(100).default("UTC"),
  status: z.string().max(48).default(""),
  day: z.union([z.literal(""), z.iso.date()]).default(""),
});

// Preserve searches across the exact localized columns visible to the user.
// An unfiltered page only needs a count and a slice. When matching formatted
// dates, scan small projections in bounded batches and fetch only matching IDs.
async function ledger(
  input: z.infer<typeof ledgerQuery>, columns: string, source: string, order: string, args: unknown[],
  format: (row: any) => unknown[],
) {
  const { q, zone, pg } = input;
  const offset = (total: number) => Math.min(pg - 1, Math.max(0, Math.ceil(total / 20) - 1)) * 20;
  if (!q) {
    const { total } = await one("select count(*) total" + source, args);
    const items = await rows(columns + source + order + " limit 20 offset $" + (args.length + 1), [...args, offset(total)]);
    return { total, items };
  }
  let dates: Intl.DateTimeFormat;
  try {
    dates = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: zone });
  } catch {
    throw Object.assign(Error("Invalid timezone"), {statusCode: 400});
  }
  const needle = q.toLowerCase();
  let total = 0, last: any[] = [];
  const selected = [];
  for (let start = 0; ; start += 200) {
    const chunk = await rows(columns + source + order + " limit 200 offset $" + (args.length + 1), [...args, start]);
    for (const r of chunk) {
      const values = [r.created ? dates.format(r.created) : "—", ...format(r)];
      if (!values.filter(v => typeof v !== "object").join(" ").toLowerCase().includes(needle)) continue;
      if (total % 20 === 0) last = [];
      last.push(r);
      if (Math.floor(total / 20) === pg - 1) selected.push(r);
      total++;
    }
    if (chunk.length < 200) break;
  }
  return { total, items: selected.length ? selected : last };
}
export function adminRoutes(app: FastifyInstance) {
  app.get(prefix + "analytics", async (req) => {
    await guard(req, "admin");
    return analytics(req.query);
  });
  app.get(prefix + "sections", async (req) => {
    await guard(req, "admin");
    return rows("select * from sections order by name");
  });
  app.get(prefix + "section", async (req) => {
    await guard(req, "admin");
    const name = z.string().parse((req.query as any).name);
    return {
      history: await rows(
        "select version,created from section_history where name=$1 order by version desc",
        [name],
      ),
      section: await one(
        "select s.*,h.data from sections s join section_history h on s.name=h.name and s.version=h.version where s.name=$1",
        [name],
      ),
    };
  });
  app.post(prefix + "section", async (req) =>
    sectionChange(await guard(req, "admin"), req.body),
  );
  app.get(prefix + "staff", async (req) => {
    await guard(req, "admin");
    return team();
  });
  app.post(prefix + "invite", async (req) => {
    const actor = await guard(req, "admin");
    const { email, role } = z
      .object({ email: z.email(), role: roles })
      .parse(req.body);
    const id = await register(email, role, actor);
    await pool.query("insert into invitations(staff_id,actor) values($1,$2)", [
      id,
      actor.id,
    ]);
    await recover(email);
    return { id };
  });
  app.post(prefix + "staff", async (req) => {
    const actor = await guard(req, "admin");
    const { id, role, action } = z
      .object({
        id: z.string(),
        role: roles.optional(),
        action: z.enum(["disable", "enable", "role", "revoke", "reset", "mfa"]),
      })
      .parse(req.body);
    const target = await tx(async (c) => {
      await c.query("select name from migrations where name='001_content.sql' for update");
      const target = await one(
        'select s.*,u.email from staff s join `user` u on u.id=s.id where s.id=$1 for update',
        [id],
        c,
      );
      check(target, "Unknown staff", 404);
      if (target.role === "owner" || role === "owner" || action === "mfa")
        can(actor, "owner");
      if (
        target.role === "owner" &&
        target.active &&
        (action === "disable" || (action === "role" && role !== "owner"))
      )
        check(
          await one(
            "select id from staff where role='owner' and active and id<>$1",
            [id],
            c,
          ),
          "Keep at least one active owner",
          409,
        );
      if (action === "role") {
        check(role);
        await c.query("update staff set role=$2 where id=$1", [id, role]);
      }
      if (action === "enable" || action === "disable")
        await c.query("update staff set active=$2 where id=$1", [
          id,
          action === "enable",
        ]);
      if (action === "mfa") {
        await c.query('delete from `twoFactor` where `userId`=$1', [id]);
        await c.query(
          'update `user` set `twoFactorEnabled`=false where id=$1',
          [id],
        );
      }
      await c.query('delete from session where `userId`=$1', [id]);
      await c.query("delete from previews where creator=$1", [id]);
      await log(c, actor.id, "staff " + action + (role ? " " + role : ""), id);
      return target;
    });
    if (action === "reset") await recover(target.email);
    return { ok: true };
  });
  app.get(prefix + "audit", async (req) => {
    await guard(req, "admin");
    if ((req.query as any).pg) return ledger(ledgerQuery.parse(req.query),
      "select a.id,a.created,a.action,a.target,u.email",
      ' from (select id,created,actor,action,target from audit order by id desc limit 1000) a left join `user` u on u.id=a.actor', ' order by a.id desc',
      [], r => [r.email, r.action, r.target]);
    return rows(
      'select a.*,u.email from audit a left join `user` u on u.id=a.actor order by a.id desc limit 1000',
    );
  });
  app.get(prefix + "inbox", async (req) => {
    const actor = await guard(req, "admin"),
      kind = z.enum(["inquiry", "application"]).parse((req.query as any).kind);
    await log(pool, actor.id, "open inbox", kind);
    const staff = await team();
    const select = "select s.*,a.mime,j.state delivery,j.id job from submissions s left join attachments a on a.submission=s.id left join jobs j on j.unique_key=s.id";
    const order = " order by s.created desc,s.id desc";
    if (!(req.query as any).pg)
      return { team: staff, items: await rows(select + " where s.kind=$1" + order, [kind]) };
    const input = ledgerQuery.parse(req.query);
    const filter = " where s.kind=$1" + (input.status ? " and s.status=$2" : "") +
      (input.day ? " and s.created >= $3 and s.created < date_add($3,interval 1 day)" : "");
    const managers = new Map(staff.filter(u => u.active && ["owner","admin"].includes(u.role)).map(u => [u.id,u.email]));
    const result = await ledger(input,
      "select s.id,s.created,s.source,s.status,s.assigned," +
      "json_unquote(json_extract(s.details,'$.name')) name,json_unquote(json_extract(s.details,'$.email')) email," +
      "json_unquote(json_extract(s.details,'$.role')) jobRole,j.state delivery",
      " from submissions s left join jobs j on j.unique_key=s.id" + filter, order,
      [kind, input.status, input.day],
      r => [r.name, r.email, r.source, r.jobRole || "—", r.status, managers.get(r.assigned) || "—", r.delivery]);
    const ids = result.items.map(item => item.id);
    const items = ids.length ? await rows(select + " where s.kind=$1 and s.id in (select convert(item using ascii) collate ascii_bin from json_table($2,'$[*]' columns(item char(36) path '$')) t)" + order, [kind, ids]) : [];
    return { team: staff, total: result.total, items };
  });
  app.get(prefix + "attachment/:id", async (req, res) => {
    const actor = await guard(req, "admin"),
      id = z.uuid().parse((req.params as any).id);
    const a = await one("select * from attachments where submission=$1", [id]);
    check(a, "Missing attachment", 404);
    await log(pool, actor.id, "download attachment", id);
    return res
      .header(
        "Content-Disposition",
        'attachment; filename="resume.' +
          (a.mime === "text/plain" ? "txt" : "pdf") +
          '"',
      )
      .header("Content-Security-Policy", "default-src 'none'; sandbox")
      .type("application/octet-stream")
      .send(Buffer.from(await read(a.key, 5242880)));
  });
  app.post(prefix + "inbox", async (req) => {
    const actor = await guard(req, "admin"),
      b = z
        .object({
          id: z.uuid(),
          assigned: z.string().nullable(),
          notes: z.string().max(5000),
          status: z.enum([
            "received",
            "assigned",
            "in progress",
            "resolved",
            "archived",
          ]),
          remove: z.boolean().optional(),
          updated: z.iso.datetime(),
        })
        .parse(req.body);
    await tx(async (c) => {
      const s = await one(
        "select * from submissions where id=$1 for update",
        [b.id],
        c,
      );
      check(
        s && s.updated.getTime() === Date.parse(b.updated),
        "Record changed. Reload.",
        409,
      );
      if (b.remove) {
        const a = await one(
          "select attachments.key from attachments where submission=$1",
          [b.id],
          c,
        );
        if (a) await enqueue(c, "erase", { key: a.key });
        await c.query("delete from submissions where id=$1", [b.id]);
      } else {
        if (b.assigned)
          check(
            await one(
              "select 1 from staff where id=$1 and role in ('admin','owner') and active",
              [b.assigned],
              c,
            ),
            "Invalid assignee",
          );
        await c.query(
          "update submissions set status=$2,notes=$3,assigned=$4,updated=now() where id=$1",
          [b.id, b.status, b.notes, b.assigned],
        );
      }
      await log(
        c,
        actor.id,
        b.remove ? "delete submission" : "inbox " + b.status,
        b.id,
      );
    });
    return { ok: true };
  });
  app.get(prefix + "operations", async (req) => {
    await guard(req, "admin");
    return {
      jobs: await rows(
        "select id,kind,state,at,attempts,error,updated from jobs order by case when state='done' then 1 else 0 end,updated desc limit 300",
      ),
      backlog: await rows(
        "select state,kind,count(*) as count from jobs group by state,kind",
      ),
      assets: await rows(
        "select state,count(*) as count,sum(bytes) bytes from media group by state",
      ),
      schedules: await rows(
        "select due,scheduled,json_unquote(json_extract(data,'$.title')) title from posts p join revisions r on r.post=p.id and r.version=p.scheduled",
      ),
      errors: await rows(
        "select path,count(*) total from events where kind='missing' group by path order by total desc limit 100",
      ),
      legacy: await rows("select state,count(*) as count from legacy group by state"),
      redirects: await rows(
        "select a.path,coalesce(p.path,r.destination) destination from paths a left join published p on a.post=p.id left join redirects r on r.path=a.path where a.kind='redirect'",
      ),
      integrations: {
        storage: !!env.S3_ENDPOINT,
        mail: !!env.SMTP_URL,
        scanner: !!env.SCANNER,
        cdn: !!env.ASSET_URL,
      },
      sync: await one(
        "select max(updated) last from jobs where kind='summary' and state='done'",
      ),
    };
  });
  app.post(prefix + "operations", async (req) => {
    const actor = await guard(req, "admin"),
      b = z
        .object({
          action: z.enum(["retry", "refresh", "redirect", "regenerate"]),
          id: z.string().optional(),
          path: z.string().max(200).optional(),
          destination: z.string().max(200).optional(),
        })
        .parse(req.body);
    await tx(async (c) => {
      if (b.action === "refresh") await enqueue(c, "invalidate", { id: "all" });
      if (b.action === "retry") {
        const result=await c.query("update jobs set state='waiting',at=now(),attempts=0,error=null where id=$1 and state='failed'",[b.id]);
        check(result.rowCount,"Only failed jobs can be retried",409);
        const job=await one("select * from jobs where id=$1",[b.id],c);
        if (job.kind === "media")
          check(
            (
              await c.query(
                "update media set state='processing' where id=$1 and state='failed'",
                [job.payload.id],
              )
            ).rowCount,
            "Asset already retried",
          );
      }
      if (b.action === "regenerate") {
        const media = await one(
          "select * from media where id=$1 and source is null and state='ready' and not exists(select 1 from media_refs where media=$1) for update",
          [z.uuid().parse(b.id)],
          c,
        );
        check(media, "Only unused ready assets can be regenerated");
        await c.query(
          "update media set state='processing',version=version+1 where id=$1",
          [b.id],
        );
        await enqueue(c, "regenerate", { id: b.id, version: media.version });
      }
      if (b.action === "redirect") {
        const path = z
          .string()
          .regex(/^\/(?:[a-z0-9-]+\/)+$/)
          .parse(b.path);
        safePath(path);
        check(
          await one(
            "select 1 from paths where path=$1 and kind='static'",
            [b.destination],
            c,
          ),
          "Select a registered page",
        );
        await c.query("insert into paths(path,kind) values($1,'redirect')", [
          path,
        ]);
        await c.query(
          "insert into redirects(path,destination,actor) values($1,$2,$3)",
          [path, b.destination, actor.id],
        );
      }
      await log(c, actor.id, b.action, b.path || b.id || "site");
    });
    return { ok: true };
  });
}
