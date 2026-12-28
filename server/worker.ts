import { env, one, pool, rows, tx, enqueue, prod } from "./core";
import { processFile, remove, put, read } from "./media";
import { scheduled } from "./posts";
import nodemailer from "nodemailer";
import { setTimeout as delay } from "node:timers/promises";
const mail = nodemailer.createTransport(env.SMTP_URL!);
async function work() {
  const j = await one(
    `update jobs set state='running',attempts=attempts+1,lease=gen_random_uuid(),updated=now() where id=(select id from jobs where (state='waiting' and at<=now()) or (state='running' and updated<now()-interval '10 minutes') order by at,id limit 1 for update skip locked) returning *`,
  );
  if (!j) return false;
  try {
    const data = j.payload;
    switch (j.kind) {
      case "publish":
        await scheduled(data);
        break;
      case "regenerate":
        await put(
          "staging/" + data.id,
          await read("original/" + data.id + "/" + data.version),
          "application/octet-stream",
        );
        await processFile(data.id);
        break;
      case "media":
        await processFile(data.id);
        break;
      case "erase":
        await remove(data.key);
        break;
      case "invalidate":
        await pool.query("select pg_notify('publication',$1)", [data.id]);
        break;
      case "email":
      case "notify": {
        if (j.kind === "notify") {
          const s = await one("select kind from submissions where id=$1", [
            data.id,
          ]);
          const settings = await one(
            "select h.data from sections s join section_history h on h.name=s.name and h.version=s.live where s.name='settings'",
          );
          if (!s || settings?.data.notifications === false) break;
          Object.assign(data, {
            to: env.NOTIFY_TO,
            subject: "New " + s.kind,
            text:
              "Review in " +
              env.ORIGIN +
              "/admin/" +
              (s.kind === "inquiry" ? "inquiries" : "applications") +
              "/",
          });
        }
        if (!prod && new URL(env.SMTP_URL!).hostname !== "127.0.0.1")
          throw Error("Local SMTP only");
        await mail.sendMail({
          from: env.MAIL_FROM || "studio@example.test",
          to: data.to,
          subject: data.subject,
          text: data.text,
          messageId: "<job-" + j.id + "@kingasterisk.com>",
        });
        break;
      }
      case "summary":
        await pool.query(
          "insert into daily select (created at time zone 'UTC')::date,kind,path,count(*) from events group by 1,2,3 on conflict(day,kind,path) do update set total=excluded.total",
        );
        await tx(async (c) => {
          const old = await rows(
            "select s.id,a.key from submissions s left join attachments a on a.submission=s.id where s.status='archived' and s.updated<now()-interval '1 day'*(select (h.data->>'retentionDays')::int from sections t join section_history h on h.name=t.name and h.version=t.live where t.name='settings') for update of s",
            [],
            c,
          );
          for (const row of old) {
            if (row.key) await enqueue(c, "erase", { key: row.key });
            await c.query("delete from submissions where id=$1", [row.id]);
          }
        });
        await pool.query(
          "delete from events where created<now()-interval '180 days'",
        );
        await pool.query("delete from previews where expires<now()");
        break;
      default:
        throw Error("Unknown job");
    }
    await pool.query(
      "update jobs set state='done',updated=now(),error=null,payload=case when kind='email' then '{}'::jsonb else payload end where id=$1 and lease=$2",
      [j.id, j.lease],
    );
  } catch (e: any) {
    const failed = j.attempts >= 4;
    console.error(
      "Job",
      j.id,
      j.kind,
      e.name,
      e.code || "",
      e.safe ? e.message : "",
    );
    await pool.query(
      "update jobs set state=$3,error=$4,at=now()+interval '2 seconds'*power(3,attempts-1),updated=now() where id=$1 and lease=$2",
      [
        j.id,
        j.lease,
        failed ? "failed" : "waiting",
        e.safe ? e.message : "Processing failed",
      ],
    );
    if (failed && j.kind === "media")
      await pool.query(
        "update media set state='failed',failure='Check the file and retry' where id=$1 and state='processing'",
        [j.payload.id],
      );
  }
  return true;
}
let stop = false,
  last = "";
process.on("SIGTERM", () => {
  stop = true;
});
console.log("Worker ready");
while (!stop) {
  try {
    const hour = new Date().toISOString().slice(0, 13);
    if (hour !== last) {
      await enqueue(pool, "summary", {}, "summary-" + hour);
      last = hour;
    }
    if (!(await work())) await delay(500);
  } catch {
    await delay(2500);
  }
}
await pool.end();
