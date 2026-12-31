import { Temporal } from "@js-temporal/polyfill";
import assert from "node:assert/strict";

import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import { once } from "node:events";
import { mismatchedSnapshots } from "../server/legacy-target";
const env = process.env,
  origin = "http://127.0.0.1:5192";
assert.equal(env.ORIGIN, origin);
assert.equal(env.MYSQL_DATABASE, "ka_test");
assert.equal(env.MYSQL_REHEARSAL, "1");
assert.equal(env.NODE_ENV, "development");
assert(!env.DATABASE_URL && !env.SMTP_URL && !env.SORA_MODEL_URL);
const name = "test" + randomBytes(5).toString("hex");
const { pool, one, register } = await import("../server/core");
const existing = await one("select id,role from staff where active and role='admin' limit 1");
assert(existing);
const pass = randomBytes(24).toString("hex");
const children = new Set<ReturnType<typeof spawn>>();
function start(file: string) {
  const p = spawn(process.execPath, ["--import", "tsx", "server/" + file + ".ts"], { stdio: "inherit" });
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
        ...(body && !(body instanceof FormData) ? { "content-type": "application/json" } : {}),
      },
      body: body instanceof FormData ? body : JSON.stringify(body),
      redirect: "manual",
    });
    if (path.startsWith("auth/")) {
      assert.match(res.headers.get("cache-control") ?? "", /private, no-store/);
      assert.equal(res.headers.get("x-ratelimit-limit"), "15");
    }
    if (path === "auth/sign-in/email" && res.ok) {
      const session = res.headers.getSetCookie().find(value => value.includes("session_token="));
      if (session) {
        assert(/;\s*HttpOnly/i.test(session), "HttpOnly session required");
        assert(/;\s*SameSite=Lax/i.test(session), "SameSite session required");
      }
    }
    if (res.headers.getSetCookie().length)
      cookie = res.headers
        .getSetCookie()
        .map((c) => c.split(";")[0])
        .join("; ");
    const text = await res.text();
    assert.equal(res.status, status, path + " status " + res.status);
    const result = text ? JSON.parse(text) : null;
    if (path.startsWith("auth/") && res.ok && result)
      assert(!Object.hasOwn(result, "token"), "Session tokens must stay in HttpOnly cookies");
    return result;
  };
}
let api = start("index"),
  worker = start("worker");
try {
  await ready();
  const index = await fetch(origin + "/assets/sora-public.json");
  assert.equal(index.status, 200);
  assert.match(index.headers.get("cache-control") || "", /no-cache/);
  await index.arrayBuffer();
  const image = await fetch(origin + "/documents/cover.png", { method: "HEAD" });
  assert.equal(image.status, 200);
  assert.match(image.headers.get("cache-control") || "", /max-age=3600/);
  for (const role of ["admin", "publisher", "editor"]) {
    const email = role + name + "@example.test";
    const id = await register(email, role, role === "admin" ? existing : clients.admin.user, pass);
    const request = client();
    await request("auth/sign-in/email", { email, password: pass });
    const user = await request("me");
    assert.equal(user.role, role);
    clients[role] = { id, request, user };
  }
  const ed = clients.editor.request,
    pub = clients.publisher.request,
    anon = client();
  for (const route of ["posts", "media", "admin/inbox?kind=inquiry", "admin/audit", "admin/staff", "admin/operations"])
    await anon(route, undefined, 401);
  for (const role of [ed, pub]) {
    await role("admin/audit", undefined, 403);
    await role("admin/staff", undefined, 403);
    await role("admin/operations", undefined, 403);
  }
  const privateResponse = await fetch(origin + "/api/v1/me");
  assert.equal(privateResponse.status, 401);
  assert.match(privateResponse.headers.get("cache-control") ?? "", /private, no-store/);
  assert.equal(privateResponse.headers.get("referrer-policy"), "no-referrer");
  const noOrigin = await fetch(origin + "/api/v1/inquiries", {method: "POST"});
  assert.equal(noOrigin.status, 403);
  const invalid = await fetch(origin + "/api/v1/inquiries", {
    method: "POST", headers: {origin, "x-king":"1", "content-type":"application/json"}, body:"{}",
  });
  assert.equal(invalid.status,400);
  assert.deepEqual(await invalid.json(), {error:"Invalid request. Check the submitted fields."});
  await anon("auth/sign-up/email", {}, 404);
  console.log("Identity, roles, invitation-only access OK");
  const section = "admin/section",
    guide = { name: "websiteGuide", version: 1 };
  const admin = clients.admin.request;
  await anon(section + "?name=websiteGuide", undefined, 401);
  await ed(section + "?name=websiteGuide", undefined, 403);
  await pub(section, { ...guide, action: "publish" }, 403);
  for (const path of [
    "admin/staff",
    "admin/analytics",
    "admin/sections",
    "admin/audit",
    "admin/operations",
    "media",
    "posts",
    "blog?q=King",
  ])
    await admin(path);
  const eventPath = "/test-" + name + "/";
  const zone = (await admin("admin/analytics")).zone;
  const firstDay = Temporal.Now.plainDateISO(zone).subtract({days: 7});
  const noon = (days: number) => new Date(firstDay.add({days}).toZonedDateTime({timeZone: zone, plainTime: "12:00"}).epochMilliseconds);
  await pool.query("insert into events(id,path,kind,created) values(uuid(),$1,'view',$2),(uuid(),$1,'article',$3)", [eventPath, noon(0), noon(1)]);
  for (const days of [1, 7]) {
    const report = await admin("admin/analytics?start=" + firstDay.toString() + "&end=" + firstDay.add({days: days - 1}).toString() + "&path=" + eventPath);
    assert.equal(report.daily.length, days);
    assert.equal(report.daily[0].views, 1);
    assert.equal(report.daily.reduce((sum: number, row: any) => sum + row.views, 0), report.current.views);
  }
  const audit = await admin("admin/audit?pg=1");
  assert(audit.items.length <= 20 && audit.total >= audit.items.length);
  await admin("admin/audit?pg=1&q=login");
  await ed("admin/inbox?kind=inquiry&pg=1", undefined, 403);
  await anon("media?view=library", undefined, 401);
  const current = (await admin(section + "?name=websiteGuide")).section;
  const initial = current.data;
  guide.version = current.version;
  const originalLive = await one(
    "select data from section_history where name='websiteGuide' and version=$1",
    [current.live],
  );
  console.log("Dashboards, analytics, posts, media, audit, jobs and search OK");
  assert(initial.enabled);
  await admin(section, { ...guide, action: "save", data: { ...initial, targets: ["#unsafe"] } }, 400);
  await admin(section, { ...guide, action: "save", data: { ...initial, enabled: false } });
  const publishedGuide = async () => {
    const html = await (await fetch(origin + "/")).text();
    return JSON.parse(html.match(/id="snapshot">([^<]+)/)![1]).sections.websiteGuide;
  };
  assert.deepEqual(await publishedGuide(), current.live > 1 ? originalLive.data : undefined);
  await admin(section, { ...guide, action: "publish", version: current.version + 1 });
  assert.equal((await publishedGuide()).enabled, false);
  await admin(section, {
    ...guide,
    action: "restore",
    version: current.version + 1,
    from: current.version,
  });
  await admin(section, { ...guide, action: "publish", version: current.version + 2 });
  assert.deepEqual(await publishedGuide(), initial);
  await anon("guide-events", { kind: "shown", family: "home", target: "demo" }, 204);
  await anon("guide-events", { kind: "shown", family: "home", target: "demo", path: "/private" }, 400);
  assert(
    await one(
      "select 1 from events where kind='guide-shown' and path='home/demo' and visitor is null and session is null",
    ),
  );
  const visit = {
    id: crypto.randomUUID(),
    visitor: crypto.randomUUID(),
    session: crypto.randomUUID(),
    path: "/",
    kind: "view",
    channel: "Direct",
    device: "Phone",
  };
  await anon("events", visit, 204);
  await anon("events", visit, 204);
  assert.equal((await one("select count(*) n from events where id=$1", [visit.id])).n, 1);
  console.log("Guide access, draft isolation, publishing, restore and anonymous counts OK");
  assert((await mismatchedSnapshots(pool, "https://example.test")) > 0);
  console.log("Local snapshot cutover guard OK");
  async function upload(file: string, invalid = false) {
    const bytes = invalid ? Buffer.from("broken") : await readFile(file);
    const { id } = await ed("media", {
      name: file.split("/").at(-1),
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
  await ed("media", { name: "folder/test.webp", bytes: 10, alt: "Test image" }, 400);
  const bad = await upload("invalid.webp", true);
  const cover = await upload("public/images/kingasterisk/hero-architecture.webp");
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
  assert((await one("select count(*) as count from variants where media=$1", [cover])).count >= 2);
  console.log("Private staging, image and MP4 processing OK");
  const data = {
    title: "Isolated tutorial fixture " + name,
    category: "Migration QA",
    tags: ["ગુજરાતી", "हिन्दी", "🧪"],
    author: "QA",
    seoTitle: "Local test article",
    path: "/blog/local-proof-" + name + "/",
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
  const findPost = (response: any) => response.posts.find((p: any) => p.id === id);
  const detail = await ed("posts?view=detail&id=" + id);
  assert.deepEqual(findPost(await ed("posts?view=write&id=" + id)), detail);
  assert.equal(findPost(await ed("posts?view=summary")).data.doc, undefined);
  assert.deepEqual(detail, findPost(await ed("posts")));
  assert.equal(detail.data.blocks[0].ids[0], video);
  const library = await ed("media?view=library&state=ready&q=Isolated");
  assert(library.total >= 1 && library.items.length <= 24);
  assert(library.items.every((r: any) => r.state === "ready"));
  await ed("media?view=library&state=unused");
  const cursor = encodeURIComponent(library.items[0].cursorKey);
  const next = await ed("media?view=library&state=ready&q=Isolated&cursor=" + cursor);
  assert(!next.items.some((r: any) => r.id === library.items[0].id));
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
  await pool.query("update previews set expires=now()-interval 1 minute");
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
    data: { ...data, title: "New revision fixture " + name, path: "/blog/renamed-" + name + "/" },
  });
  assert((await (await get(data.path)).text()).includes(data.title));
  for (const action of ["submit", "approve", "publish"]) await pub(workflow, { version: 2, action });
  const results = await anon("blog?q=revision+" + name + "&category=Migration%20QA&page=99");
  assert.equal(results.posts[0].url, "/blog/renamed-" + name + "/");
  assert.equal(results.current, 1);
  assert.deepEqual(
    (await one("select data from revisions where post=$1 and version=2", [id])).data.tags,
    data.tags,
  );
  const redirect = await get(data.path);
  assert.equal(redirect.status, 301);
  assert.equal(redirect.headers.get("location"), "/blog/renamed-" + name + "/");
  assert.equal((await get("/blog/renamed-" + name + "/")).status, 200);
  for (const slug of ["second", "third"]) {
    const { id } = await pub("posts", {
      version: 0,
      data: {
        ...data,
        title: slug + " fixture " + name,
        cover: "",
        blocks:
          slug === "third"
            ? [
                { kind: "Related", url: "/blog/second-" + name + "/", label: "Read the other tutorial" },
                { kind: "CTA", url: "/#live-demo", label: "Try the demo" },
              ]
            : [],
        path: "/blog/" + slug + "-" + name + "/",
      },
    });
    for (const action of ["submit", "approve", "publish"])
      await pub("posts/" + id + "/workflow", { version: 1, action });
  }
  assert.equal((await get("/blog/page/67/")).status, 200);
  const articleGuides = await (await get("/blog/third-" + name + "/")).text();
  for (const id of ["contents", "related", "demo"])
    assert(articleGuides.includes('data-guide-id="' + id + '"'));
  await pub(workflow, { version: 2, action: "restore", from: 1 });
  assert.equal((await get("/blog/renamed-" + name + "/")).status, 200);
  // Check invalidation with an imported catalog, then return to legacy mode.
  await pool.query("insert into wordpress_imports(wp_id,path,post,source_hash,source,state) values(1,$1,$2,'fixture','{}','imported')", ["/blog/renamed-" + name + "/", id]);
  const beforeWithdrawal = await get("/");
  const tag = beforeWithdrawal.headers.get("etag");
  assert(tag);
  assert((await beforeWithdrawal.text()).includes(id));
  assert.equal((await fetch(origin + "/", {headers: {"if-none-match": tag}})).status, 304);
  await pub(workflow, { version: 3, action: "withdraw" });
  const changed = await fetch(origin + "/", {headers: {"if-none-match": tag}});
  assert.equal(changed.status, 200);
  assert(!(await changed.text()).includes(id));
  await pool.query("delete from wordpress_imports where wp_id=1 and post=$1", [id]);
  assert.equal((await get("/blog/renamed-" + name + "/")).status, 410);
  assert(!(await (await get("/sitemap.xml")).text()).includes("/blog/renamed-" + name + "/"));
  console.log("Publication, restart, schedule, redirect, restore, withdrawal and pagination OK");
  const body = {
    name: "Fixture",
    email: name + "@example.test",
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
  form.set("your-file", new Blob(["Plain text sample"]), "sample.pdf");
  await anon("applications", form, 400);
  form.set("your-file", new Blob(["Local test CV"]), "resume.txt");
  await anon("applications", form);
  form.set("your-file", new Blob(["Local test CV"]), "resume.TXT");
  await anon("applications", form);
  assert.equal(
    Number(
      (
        await one(
          "select count(*) as count from submissions where json_unquote(json_extract(details,'$.email'))=$1",
          [body.email],
        )
      ).count,
    ),
    2,
  );
  assert(
    Number(
      (await one("select count(*) as count from jobs where kind='notify' and state='waiting'")).count,
    ) >= 2,
  );
  const inquiry = (await admin("admin/inbox?kind=inquiry")).items.find(
    (r: any) => r.details.email === body.email,
  );
  const paged = await admin("admin/inbox?kind=inquiry&pg=1&q=" + encodeURIComponent(body.email));
  assert(paged.items.some((r: any) => r.id === inquiry.id));
  const day = inquiry.created.slice(0, 10);
  const filtered = await admin("admin/inbox?kind=inquiry&pg=1&day=" + day + "&status=" + inquiry.status);
  assert(filtered.items.some((r: any) => r.id === inquiry.id));
  const details = {
    id: inquiry.id,
    assigned: null,
    notes: "Checked",
    status: "resolved",
    updated: inquiry.updated,
  };
  await admin("admin/inbox", details);
  const saved = (await admin("admin/inbox?kind=inquiry")).items.find((r: any) => r.id === details.id);
  assert.equal(saved.notes, details.notes);
  await admin("admin/inbox", { ...details, updated: saved.updated, remove: true });
  assert(!(await one("select id from submissions where id=$1", [details.id])));
  const settings = (await admin("admin/section?name=settings")).section;
  await admin("admin/section", {
    action: "save",
    name: "settings",
    version: settings.version,
    data: settings.data,
  });
  await admin("admin/section", { action: "publish", name: "settings", version: settings.version + 1 });
  const page = await (await get("/")).text();
  const publicSnapshot = JSON.parse(page.match(/id="snapshot">([^<]+)/)![1]);
  assert.deepEqual(publicSnapshot.sections.settings, { defaultDescription: settings.data.defaultDescription });
  const term = { name: "QA " + name, kind: "category", theme: data.theme };
  const old = await ed("terms", term);
  const updated = await ed("terms", term);
  assert.equal(old.id, updated.id);
  assert.equal(updated.version, old.version + 1);
  console.log("Inbox edit/delete, settings and term versioning OK");
  await admin("admin/inbox?kind=application");
  await wait(async () => {
    await pool.query(
      "update jobs set at=now() where kind='media' and state='waiting' and json_unquote(json_extract(payload,'$.id'))=$1",
      [bad],
    );
    return state(bad, "failed");
  });
  await ed("media/" + bad, { action: "retry" });
  console.log("Form deduplication, attachment, notification isolation, quarantine and retry OK");

  const { createOTP } = await import("@better-auth/utils/otp");
  const { base32 } = await import("@better-auth/utils/base32");
  const owner = clients.admin.request;
  const enrollment = await owner("auth/two-factor/enable", { password: pass });
  const otp = createOTP(base32.decode(new URL(enrollment.totpURI).searchParams.get("secret")!));
  await owner("auth/two-factor/verify-totp", { code: await otp.totp() });
  assert((await owner("me")).twoFactorEnabled);
  await owner("auth/sign-out", {});
  await owner("me", undefined, 401);
  const fresh = client();
  assert(
    (
      await fresh("auth/sign-in/email", {
        email: "admin" + name + "@example.test",
        password: pass,
      })
    ).twoFactorRedirect,
  );
  await fresh("auth/two-factor/verify-backup-code", {
    code: enrollment.backupCodes[0],
  });
  assert.equal((await fresh("me")).role, "admin");
  console.log("Authenticator setup, second-factor challenge and recovery code OK");
  const recipient = name + "@example.test";
  await fresh("admin/invite", { email: recipient, role: "editor" });
  const mail = (
    await one(
      "select payload from jobs where kind='email' and json_unquote(json_extract(payload,'$.to'))=$1",
      [recipient],
    )
  ).payload.text;
  const token = mail.match(/#reset\/([a-zA-Z0-9_-]+)/)?.[1];
  assert(token, "Missing invitation token");
  const invited = client();
  await invited("auth/reset-password", { token, newPassword: pass });
  await invited("auth/reset-password", { token, newPassword: pass }, 400);
  await invited("auth/sign-in/email", {
    email: recipient,
    password: pass,
  });
  const invitedUser = await invited("me");
  assert.equal(invitedUser.role, "editor");
  await pool.query("update session set expiresAt=date_sub(now(), interval 1 minute) where userId=$1", [invitedUser.id]);
  await invited("me", undefined, 401);
  await fresh("auth/sign-out", {});
  await fresh("me", undefined, 401);
  console.log("Captured invite and verified password setup OK");
} finally {
  await Promise.all([...children].map(stop));
  await pool.end();
}
