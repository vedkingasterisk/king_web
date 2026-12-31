import { workerStop as shutdown } from "./runtime";
import { env, one, pool, rows, tx, enqueue, prod } from "./core";
import { processFile, remove, put, read } from "./media";
import { scheduled } from "./posts";
import nodemailer from "nodemailer";
import { setTimeout as delay } from "node:timers/promises";
const mail = prod && env.SMTP_URL ? nodemailer.createTransport(env.SMTP_URL!) : undefined;
async function work() {
  const j = await tx(async (c) => {
    const next = await one(
      "select id from jobs where ((state='waiting' and at<=now()) or (state='running' and updated<now()-interval 10 minute)) and ($1 or kind not in ('email','notify')) order by at,id limit 1 for update skip locked",
      [!!mail],
      c,
    );
    if (!next) return;
    await c.query(
      "update jobs set state='running',attempts=attempts+1,lease=$1,updated=now() where id=$2",
      [crypto.randomUUID(), next.id],
    );
    return one("select * from jobs where id=$1", [next.id], c);
  });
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
        // Readers check the live revision on every request. Completion persists the invalidation in jobs.
        break;
      case "email":
      case "notify": {
        if (j.kind === "notify") {
          const s = await one("select kind from submissions where id=$1", [data.id]);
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
        if (!mail) throw Error("Local SMTP only");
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
          "insert into daily select * from (select date(created) d,kind,path,count(*) amount from events group by 1,2,3) stats on duplicate key update total=stats.amount",
        );
        await tx(async (c) => {
          const old = await rows(
            "select s.id,a.key from submissions s left join attachments a on a.submission=s.id where s.status='archived' and s.updated<now()-interval (select (json_unquote(json_extract(h.data,'$.retentionDays'))) from sections t join section_history h on h.name=t.name and h.version=t.live where t.name='settings') day for update of s",
            [],
            c,
          );
          for (const row of old) {
            if (row.key) await enqueue(c, "erase", { key: row.key });
            await c.query("delete from submissions where id=$1", [row.id]);
          }
        });
        await pool.query("delete from events where created<now()-interval 180 day");
        await pool.query("delete from previews where expires<now()");
        break;
      default:
        throw Error("Unknown job");
    }
    await pool.query(
      "update jobs set state='done',updated=now(),error=null,payload=case when kind='email' then '{}' else payload end where id=$1 and lease=$2",
      [j.id, j.lease],
    );
  } catch (e: any) {
    const failed = j.attempts >= 4;
    console.error("Job", j.id, j.kind, e.name, e.code || "", e.safe ? e.message : "");
    await pool.query(
      "update jobs set state=$3,error=$4,at=now()+interval (2*power(3,attempts-1)) second,updated=now() where id=$1 and lease=$2",
      [j.id, j.lease, failed ? "failed" : "waiting", e.safe ? e.message : "Processing failed"],
    );
    if (failed && j.kind === "media")
      await pool.query(
        "update media set state='failed',failure='Check the file and retry' where id=$1 and state='processing'",
        [j.payload.id],
      );
  }
  return true;
}
if (env.KING_HOSTINGER_DB !== "1") for (const signal of ["SIGTERM", "SIGINT"])
  process.once(signal, () => shutdown.abort());
const pause = (ms: number) => delay(ms, undefined, { signal: shutdown.signal })
  .catch(error => { if (error.name !== "AbortError") throw error; });
let last = "";
console.log("Worker ready");
while (!shutdown.signal.aborted) {
  try {
    const hour = new Date().toISOString().slice(0, 13);
    if (hour !== last) {
      await enqueue(pool, "summary", {}, "summary-" + hour);
      last = hour;
    }
    if (!(await work())) await pause(env.KING_HOSTINGER_DB === "1" ? 10000 : 500);
  } catch (e: any) {
    console.error("Worker error", e.code || e.name);
    await pause(2500);
  }
}
if(env.KING_HOSTINGER_DB !== "1") await pool.end();
