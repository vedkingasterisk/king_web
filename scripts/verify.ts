import "../local/database-disabled.mjs";
import assert from "node:assert/strict";
import pg from "pg";
import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import { once } from "node:events";
import { mismatchedSnapshots } from "../server/legacy-target";
const env = process.env,
  origin = "http://127.0.0.1:4180";
assert.equal(new URL(env.DATABASE_URL!).host, "127.0.0.1:55474");
assert.equal(env.SMTP_URL, "smtp://127.0.0.1:10278");
assert.equal(env.S3_ENDPOINT, "http://127.0.0.1:4578");
assert(!env.MIGRATION_URL && env.NODE_ENV !== "production");
const name = "verify_" + randomBytes(5).toString("hex"),
  root = new pg.Client({ connectionString: env.DATABASE_URL });
await root.connect();
await root.query("create database " + name);
await root.end();
env.DATABASE_URL = env.DATABASE_URL!.replace(/postgres$/, name);
env.ORIGIN = origin;
env.PORT = "4180";
console.log("Isolated fixture", name);
const run = (...args: string[]) =>
  assert.equal(
    spawnSync(process.execPath, ["--import", "tsx", ...args], {
      stdio: "inherit",
    }).status,
    0,
  );
for (let i = 0; i < 2; i++) {
  run("server/cli.ts", "migrate");
  run("server/cli.ts", "seed");
}
const { pool, one, register } = await import("../server/core");
const originalMail = new Set(await readdir(".local/mail"));
const pass = randomBytes(24).toString("hex");
const children = new Set<ReturnType<typeof spawn>>();
function start(file: string) {
  const p = spawn(
    process.execPath,
    ["--import", "tsx", "server/" + file + ".ts"],
    { stdio: "inherit" },
  );
  children.add(p);
  p.once("exit", () => children.delete(p));
  return p;
}
async function stop(p: ReturnType<typeof start>) {
  if (p.exitCode === null) {
    p.kill();
    await once(p, "exit");
  }
}
async function wait(fn: () => Promise<any>, limit = 100) {
  for (let i = 0; i < limit; i++) {
    const value = await fn();
    if (value) return value;
    await sleep(300);
  }
  throw Error("Timeout " + fn.toString().slice(0, 100));
}
const ready = () =>
  wait(
    () =>
      fetch(origin + "/api/v1/health").then(
        (r) => r.ok,
        () => false,
      ),
    25,
  );
const clients: Record<string, any> = {};
function client() {
  let cookie = "";
  return async (path: string, body?: any, status = 200) => {
    const res = await fetch(origin + "/api/v1/" + path, {
      method: body ? "POST" : "GET",
      headers: {
        origin,
        "x-king": "1",
        cookie,
        ...(body && !(body instanceof FormData)
          ? { "content-type": "application/json" }
          : {}),
      },
      body: body instanceof FormData ? body : JSON.stringify(body),
      redirect: "manual",
    });
    if (res.headers.getSetCookie().length)
      cookie = res.headers
        .getSetCookie()
        .map((c) => c.split(";")[0])
        .join("; ");
    const text = await res.text();
    assert.equal(res.status, status, path + " " + text.slice(0, 175));
    return text ? JSON.parse(text) : null;
  };
}
let api = start("index"),
  worker = start("worker");
try {
  await ready();
  for (const role of ["owner", "admin", "publisher", "editor"]) {
    const email = role + "@example.test";
    const id = await register(
      email,
      role,
      role === "owner" ? undefined : clients.owner.user,
      pass,
    );
    const request = client();
    await request("auth/sign-in/email", { email, password: pass });
    const user = await request("me");
    assert.equal(user.role, role);
    clients[role] = { id, request, user };
  }
  const ed = clients.editor.request,
    pub = clients.publisher.request,
    anon = client();
  await anon("posts", undefined, 401);
  await anon("auth/sign-up/email", {}, 404);
  console.log("Identity, roles, invitation-only access OK");
  const section = "admin/section", guide = { name: "websiteGuide", version: 1 };
  const admin = clients.admin.request;
  await anon(section + "?name=websiteGuide", undefined, 401);
  await ed(section + "?name=websiteGuide", undefined, 403);
  await pub(section, { ...guide, action: "publish" }, 403);
  const initial = (await admin(section + "?name=websiteGuide")).section.data;
  assert(initial.enabled);
  await admin(section, { ...guide, action: "save", data: { ...initial, targets: ["#unsafe"] } }, 400);
  await admin(section, { ...guide, action: "save", data: { ...initial, enabled: false } });
  const publishedGuide = async () => {
    const html = await (await fetch(origin + "/")).text();
    return JSON.parse(html.match(/id="snapshot">([^<]+)/)![1]).sections.websiteGuide;
  };
  assert.equal(await publishedGuide(), undefined);
  await admin(section, { ...guide, action: "publish", version: 2 });
  assert.equal((await publishedGuide()).enabled, false);
  await admin(section, { ...guide, action: "restore", version: 2, from: 1 });
  await admin(section, { ...guide, action: "publish", version: 3 });
  assert.deepEqual(await publishedGuide(), initial);
  await anon("guide-events",{kind:"shown",family:"home",target:"demo"},204);
  await anon("guide-events",{kind:"shown",family:"home",target:"demo",path:"/private"},400);
  assert(await one("select 1 from events where kind='guide-shown' and path='home/demo' and visitor is null and session is null"));
  const visit = {
    id: crypto.randomUUID(), visitor: crypto.randomUUID(), session: crypto.randomUUID(),
    path: "/", kind: "view", channel: "Direct", device: "Phone",
  };
  await anon("events", visit, 204);
  await anon("events", visit, 204);
  assert.equal((await one("select count(*)::int n from events where id=$1", [visit.id])).n, 1);
  console.log("Guide access, draft isolation, publishing, restore and anonymous counts OK");
  const isolated = await pool.connect();
  try {
    await isolated.query("begin");
    const { rows: [sample] } = await isolated.query("select path from legacy order by position limit 1");
    await isolated.query("update legacy set state='verified' where path=$1", [sample.path]);
    await isolated.query(
      "insert into legacy_snapshots(path,source_hash,head,body) values($1,'fixture',$2,'')",
      [sample.path, `<link rel="canonical" href="https://example.test${sample.path}">`],
    );
    assert.equal(await mismatchedSnapshots(isolated, "https://example.test"), 0);
    assert.equal(await mismatchedSnapshots(isolated, "https://other.test"), 1);
    await isolated.query("update legacy_snapshots set body=$1 where path=$2",
      ['<img src="http://127.0.0.1:4578/sample.webp">', sample.path]);
    assert.equal(await mismatchedSnapshots(isolated, "https://example.test"), 1);
    console.log("Canonical URL and local snapshot detection OK");
  } finally {
    await isolated.query("rollback");
    isolated.release();
  }
  async function upload(file: string, invalid = false) {
    const bytes = invalid ? Buffer.from("broken") : await readFile(file);
    const { id } = await ed("media", {
      name: file,
      bytes: bytes.length,
      alt: "Isolated test image",
    });
    await pub("media/" + id, { action: "sign" }, 403);
    const { urls } = await ed("media/" + id, { action: "sign" });
    const r = await fetch(urls[0], { method: "PUT", body: bytes });
    assert(r.ok, "Upload " + r.status);
    await ed("media/" + id, { action: "complete" });
    return id;
  }
  const bad = await upload("invalid.webp", true);
  const cover = await upload(
    "public/images/kingasterisk/hero-architecture.webp",
  );
  const video = await upload("public/videos/call-center-hero.mp4");
  const png = await readFile("public/documents/cover.png");
  const multipart = await ed("media", {
    name: "padded-fixture.png",
    bytes: 8 * 1024 * 1024 + png.length,
    alt: "Fixture",
  });
  const parts = "media/" + multipart.id;
  const first = await ed(parts, { action: "sign" });
  const payload = Buffer.concat([png, Buffer.alloc(8 * 1024 * 1024)]);
  assert(
    (
      await fetch(first.urls[0], {
        method: "PUT",
        body: payload.subarray(0, first.part),
      })
    ).ok,
  );
  const resumed = await ed(parts, { action: "sign" });
  assert.equal(resumed.urls[0], null);
  assert(
    (
      await fetch(resumed.urls[1], {
        method: "PUT",
        body: payload.subarray(first.part),
      })
    ).ok,
  );
  await ed(parts, { action: "complete" });
  console.log("Multipart pause and resume OK");
  const state = (id: string, state: string) =>
    one("select id from media where id=$1 and state=$2", [id, state]);
  await wait(() => state(cover, "ready"));
  await wait(() => state(multipart.id, "ready"), 180);
  await wait(() => state(video, "ready"), 230);
  assert(
    (await one("select count(*) from variants where media=$1", [cover]))
      .count >= 2,
  );
  console.log("Private staging, image and MP4 processing OK");
  const data = {
    title: "Isolated tutorial fixture",
    path: "/blog/local-proof/",
    excerpt: "A sample search token.",
    cover,
    featured: true,
    theme: { template: "Technical Tutorial", accent: "#123456" },
    doc: {
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 2 },
          content: [{ type: "text", text: "Getting started" }],
        },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: "This local fixture demonstrates a complete workflow.",
              marks: [
                { type: "highlight", attrs: { color: "#ffefaa" } },
                { type: "textStyle", attrs: { color: "#113355" } },
                { type: "bold" },
              ],
            },
          ],
        },
      ],
    },
    blocks: [{ kind: "Video", ids: [video], label: "An owned clip" }],
  };
  const { id } = await ed("posts", { version: 0, data });
  const workflow = "posts/" + id + "/workflow",
    preview = "posts/" + id + "/preview";
  const get = (path: string) => fetch(origin + path, { redirect: "manual" });
  await ed("posts", { id, version: 0, data }, 409);
  await ed("posts", { version: 0, data: { ...data, path: "/api/fake/" } }, 400);
  await ed(
    "posts",
    {
      version: 0,
      data: {
        ...data,
        path: "/blog/lost/",
        doc: { type: "doc", content: [{ type: "html" }] },
      },
    },
    400,
  );
  assert.equal((await get(data.path)).status, 404);
  await ed("media/" + cover, { action: "trash" }, 409);
  await ed(workflow, { action: "submit", version: 1 });
  await ed(workflow, { action: "approve", version: 1 }, 403);
  const link = (await pub(preview, {})).url;
  assert.equal((await get(link)).status, 401);
  await pool.query("update previews set expires=now()-interval '1 minute'");
  await pub(workflow, { action: "approve", version: 1 });
  await stop(worker);
  await pub(workflow, {
    action: "schedule",
    when: new Date(Date.now() + 1200).toISOString(),
    version: 1,
  });
  await stop(api);
  await sleep(1500);
  api = start("index");
  await ready();
  assert.equal((await get(data.path)).status, 404);
  worker = start("worker");
  await wait(async () => (await get(data.path)).ok);
  const html = await (await get(data.path)).text();
  for (const term of [
    "This local fixture",
    "<h1>",
    "<strong>",
    "og:title",
    "BlogPosting",
    "BreadcrumbList",
    "#ffefaa",
    "#113355",
    "srcset=",
    "<video",
  ])
    assert(html.includes(term), term);
  const src = html.match(/<img src="([^"]+)"/)![1];
  assert((await fetch(src)).ok);
  assert((await (await get("/sitemap.xml")).text()).includes(data.path));
  await pub("posts", {
    id,
    version: 1,
    data: { ...data, title: "New revision fixture", path: "/blog/renamed/" },
  });
  assert((await (await get(data.path)).text()).includes(data.title));
  for (const action of ["submit", "approve", "publish"])
    await pub(workflow, { version: 2, action });
  const redirect = await get(data.path);
  assert.equal(redirect.status, 301);
  assert.equal(redirect.headers.get("location"), "/blog/renamed/");
  assert.equal((await get("/blog/renamed/")).status, 200);
  for (const slug of ["second", "third"]) {
    const { id } = await pub("posts", {
      version: 0,
      data: {
        ...data,
        title: slug + " fixture",
        cover: "",
        blocks: slug === "third" ? [
          { kind: "Related", url: "/blog/second/", label: "Read the other tutorial" },
          { kind: "CTA", url: "/#live-demo", label: "Try the demo" },
        ] : [],
        path: "/blog/" + slug + "/",
      },
    });
    for (const action of ["submit", "approve", "publish"])
      await pub("posts/" + id + "/workflow", { version: 1, action });
  }
  assert.equal((await get("/blog/page/67/")).status, 200);
  const articleGuides = await (await get("/blog/third/")).text();
  for (const id of ["contents", "related", "demo"])
    assert(articleGuides.includes('data-guide-id="' + id + '"'));
  await pub(workflow, { version: 2, action: "restore", from: 1 });
  assert.equal((await get("/blog/renamed/")).status, 200);
  await pub(workflow, { version: 3, action: "withdraw" });
  assert.equal((await get("/blog/renamed/")).status, 410);
  assert(
    !(await (await get("/sitemap.xml")).text()).includes("/blog/renamed/"),
  );
  console.log(
    "Publication, restart, schedule, redirect, restore, withdrawal and pagination OK",
  );
  const body = {
    name: "Fixture",
    email: "test@example.test",
    phone: "1234567890",
    message: "Local only",
    source: "/",
  };
  await anon("inquiries", body);
  await anon("inquiries", body);
  const form = new FormData();
  for (const [key, value] of Object.entries({
    "your-name": body.name,
    "your-email": body.email,
    phone: body.phone,
    message: body.message,
    role: "VoIP Engineer",
  }))
    form.set(key, value);
  form.set("your-file", new Blob(["Local test CV"]), "resume.txt");
  await anon("applications", form);
  assert.equal((await one("select count(*)::int from submissions")).count, 2);
  await wait(
    async () =>
      (
        await one(
          "select count(*) from jobs where kind='notify' and state='done'",
        )
      ).count == 2,
  );
  assert((await readdir(".local/mail")).filter(file=>!originalMail.has(file)).length >= 2);
  await wait(async () => {
    await pool.query(
      "update jobs set at=now() where kind='media' and state='waiting' and payload->>'id'=$1",
      [bad],
    );
    return state(bad, "failed");
  });
  await ed("media/" + bad, { action: "retry" });
  console.log(
    "Form deduplication, attachment, local mail, quarantine and retry OK",
  );
  if (process.argv.includes("--browser"))
    await (
      await import("../local/browser.mjs")
    ).verify({ origin, pass, clients, link });
  const { createOTP } = await import("@better-auth/utils/otp");
  const { base32 } = await import("@better-auth/utils/base32");
  const owner = clients.owner.request;
  const enrollment = await owner("auth/two-factor/enable", { password: pass });
  const otp = createOTP(
    base32.decode(new URL(enrollment.totpURI).searchParams.get("secret")!),
  );
  await owner("auth/two-factor/verify-totp", { code: await otp.totp() });
  assert((await owner("me")).twoFactorEnabled);
  await owner("auth/sign-out", {});
  const fresh = client();
  assert(
    (
      await fresh("auth/sign-in/email", {
        email: "owner@example.test",
        password: pass,
      })
    ).twoFactorRedirect,
  );
  await fresh("auth/two-factor/verify-backup-code", {
    code: enrollment.backupCodes[0],
  });
  assert.equal((await fresh("me")).role, "owner");
  console.log(
    "Authenticator setup, second-factor challenge and recovery code OK",
  );
  const recipient = name + "@example.test";
  await fresh("admin/invite", { email: recipient, role: "editor" });
  const mail = await wait(async () => {
    for (const f of (await readdir(".local/mail"))
      .sort()
      .reverse()
      .slice(0, 5)) {
      const body = (await readFile(".local/mail/" + f, "utf8")).replace(
        /=\r?\n/g,
        "",
      );
      if (body.includes(recipient) && body.includes(origin))
        return body;
    }
  });
  const token = mail.match(/#reset\/([a-zA-Z0-9_-]+)/)?.[1];
  assert(token, "Missing invitation token");
  const invited = client();
  await invited("auth/reset-password", { token, newPassword: pass });
  await invited("auth/reset-password", { token, newPassword: pass }, 400);
  await invited("auth/sign-in/email", {
    email: recipient,
    password: pass,
  });
  assert.equal((await invited("me")).role, "editor");
  console.log("Captured invite and verified password setup OK");
} finally {
  await Promise.all([...children].map(stop));
  await pool.end();
}
