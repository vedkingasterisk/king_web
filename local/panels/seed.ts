import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { routes, sources } from "../../server/import";
import { hash, one, pool, tx } from "../../server/core";
import { hints } from "../../src/guide/registry";
import { jobs } from "../../src/data/companyDetails";
import { feature, examples, presets } from "./articles";
import { preflight } from "../../server/contract";
import type { Request } from "./server";
import { memory } from "./memory";
const sql = pool.query.bind(pool);
export async function seed(api: Request, owner: string) {
  assert(
    memory &&
      !(await one("select 1 from sections union all select 1 from posts")),
    "Requires a fresh demo",
  );
  // Initialize the built-in site version using the production source registry.
  await tx(async (c) => {
    await c.query(
      "insert into paths(path,kind) select unnest($1::text[]),'static'",
      [routes],
    );
    for (const [name, value] of Object.entries(sources)) {
      await c.query("insert into sections(name,live) values($1,1)", [name]);
      await c.query(
        "insert into section_history(name,version,data) values($1,1,$2)",
        [name, JSON.stringify(value)],
      );
    }
  });
  for (const [name, original] of Object.entries(sources)) {
    if (
      ["companyPhoto", "aboutPhotos", "careerPhotos", "originals"].includes(
        name,
      )
    )
      continue;
    const data = structuredClone(original) as any;
    if (name.startsWith("seo:")) {
      const html = await readFile(
        "dist" + name.slice(4) + "index.html",
        "utf8",
      );
      const decode = (s: string) =>
        s
          .replaceAll("&amp;", "&")
          .replaceAll("&#39;", "'")
          .replaceAll("&quot;", '"');
      data.title = decode(html.match(/<title>(.*?)<\/title>/s)![1]);
      data.description = decode(
        html.match(/<meta\s+name="description"\s+content="([^"]+)"/)?.[1] ||
          "Explore " +
            data.title.split("|")[0].trim() +
            " and discuss your contact center workflow with the KingAsterisk team.",
      );
    }
    if (name === "HERO_SLIDES")
      data[0].headline = "Build a Contact Center Around Your Workflow";
    if (name === "websiteGuide") {
      data.copy = structuredClone(hints);
      data.copy.demo.en = "Explore the live dialer with a guided demo";
    }
    if (name === "settings")
      Object.assign(data, {
        notifications: false,
        defaultDescription:
          "Explore KingAsterisk contact center software, VICIdial customization and CRM integrations for your calling team.",
      });
    if (name === "socialProfiles")
      Object.assign(data, {
        LinkedIn: "https://www.linkedin.com/company/kingasterisk",
        YouTube: "https://www.youtube.com/@KingAsterisk",
        Facebook: "https://www.facebook.com/KingAsterisk",
        Instagram: "https://www.instagram.com/kingasterisk",
        X: "https://x.com/kingasterisk",
      });
    await api("admin/section", { name, version: 1, action: "save", data });
  }
  console.log("Sections", Object.keys(sources).length);
  for (const role of ["admin", "publisher", "editor"]) {
    await api("admin/invite", {
      email: role + "@demo.kingasterisk.test",
      role,
    });
  }
  const inactive = await api("admin/invite", {
    email: "former.editor@demo.kingasterisk.test",
    role: "editor",
  });
  await api("admin/staff", { id: inactive.id, action: "disable" });
  const admin = (await one("select id from staff where role='admin'")).id;
  await api("inquiries", {
    name: "Nisha Rao",
    email: "nisha@northline.test",
    phone: "+1 202 555 0146",
    source: "/contact/",
    message:
      "We have 24 agents across two shifts. Can we see an inbound VICIdial queue with CRM screen pops and supervisor reporting?",
  });
  await api("inquiries", {
    name: "Dev Patel",
    email: "dev@orchard.test",
    phone: "+1 202 555 0143",
    source: "/",
    message:
      "Can a supervisor compare abandoned calls by language queue? Please include this in a dialer walkthrough.",
  });
  const form = new FormData();
  for (const [k, v] of Object.entries({
    "your-name": "Isha Mehta",
    "your-email": "isha@talent.test",
    phone: "2025550144",
    role: jobs[0].title,
    message:
      "I maintain Asterisk queues and troubleshoot SIP registration issues. I would like to join your VoIP engineering team.",
  }))
    form.append(k, v);
  form.append(
    "resume",
    new Blob(
      [
        "Demo Data · Isha Mehta\nVoIP Engineer\nBuilt a two-queue Asterisk lab, configured SIP endpoints and documented call routing tests.\nSkills: Linux, Asterisk, SIP, SQL.",
      ],
      { type: "text/plain" },
    ),
    "Isha-Mehta.txt",
  );
  await api("applications", form);
  for (const kind of ["inquiry", "application"]) {
    const record = (await api("admin/inbox?kind=" + kind)).items.find(
      (r: any) => r.source !== "/",
    );
    await api("admin/inbox", {
      ...record,
      assigned: kind === "inquiry" ? admin : owner,
      status: kind === "inquiry" ? "assigned" : "in progress",
      notes:
        kind === "inquiry"
          ? "Prepare a 24-seat queue example with a sample CRM record."
          : "Review the candidate’s SIP troubleshooting exercise.",
    });
  }
  async function upload(
    path: string,
    alt: string,
    caption: string,
    supersedes?: string,
  ) {
    const bytes = await readFile("public/" + path);
    const { id } = await api("media", {
      name: "Demo Data · " + path.split("/").pop(),
      bytes: bytes.length,
      alt,
      caption,
      supersedes,
    });
    const endpoint = "media/" + id;
    const signed = await api(endpoint, { action: "sign" });
    await api(signed.urls[0], bytes);
    await api(endpoint, { action: "complete" });
    assert.equal(
      (await one("select state from media where id=$1", [id])).state,
      "ready",
      path,
    );
    return id;
  }
  const spare = await upload(
    "videos/call-center-hero-poster.jpg",
    "Contact center team",
    "Alternative cover for the operations briefing",
  );
  const cover = await upload(
    "images/solutions/ai-integration-section.png",
    "Headset agent with AI script suggestions, objection handling and call insights",
    "AI guidance alongside the agent workspace",
    spare,
  );
  const dashboard = await upload(
    "images/services/call-center-dialer/agent-dashboard.webp",
    "Agent dashboard in the KingAsterisk dialer",
    "Agent calling workspace",
  );
  const report = await upload(
    "images/services/call-center-dialer/real-time-report.webp",
    "Real-time call center report",
    "Supervisor view of queue activity",
  );
  const video = await upload(
    "videos/call-center-hero-mobile.mp4",
    "KingAsterisk contact center overview",
    "Contact center introduction",
  );
  const retired = await upload(
    "images/kingasterisk/hero-crm.webp",
    "CRM integration illustration",
    "Retired CRM artwork",
  );
  await api("media/" + retired, { action: "trash" });
  const inventoryPath = "/images/kingasterisk/hero-architecture.webp";
  const bytes = await readFile("public" + inventoryPath);
  await sql(
    "insert into media(source,name,mime,bytes,checksum,alt,state) values($1,'Demo Data · Hero architecture','image/webp',$2,$3,'Contact center architecture','inventory')",
    [inventoryPath, bytes.length, hash(bytes)],
  );
  await sql("insert into source_refs values($1,'HERO_SLIDES',0)", [
    inventoryPath,
  ]);
  console.log("Private files ready");
  for (const preset of presets) await api("terms", preset);
  const story = feature(cover, dashboard);
  assert.deepEqual(preflight(story), { errors: [], tips: [] });
  const workflow = (id: string, action: string, extra = {}) =>
    api("posts/" + id + "/workflow", { version: 1, action, ...extra });
  for (const { state, data } of examples(cover, dashboard, report, video)) {
    const { id } = await api("posts", { version: 0, data });
    if (state === "archived") await workflow(id, "archive");
    else if (state === "unpublished") {
      // A historical tombstone cannot be generated via publish in a demo.
      await sql("update posts set status='unpublished' where id=$1", [id]);
      await sql(
        "insert into paths(path,kind,post) values('/blog/callback-notes/','redirect',$1)",
        [id],
      );
    } else {
      await workflow(id, "submit");
      if (state === "changes")
        await workflow(id, "request", {
          comment: "Add the screen-pop behavior for shared phone numbers.",
        });
      if (["approved", "scheduled"].includes(state))
        await workflow(id, "approve");
      if (state === "scheduled")
        await workflow(id, "schedule", {
          when: new Date(Date.now() + 7 * 86400000).toISOString(),
        });
    }
  }
  const { id } = await api("posts", {
    version: 0,
    data: {
      ...story,
      excerpt: "An agent’s guide to using AI during a customer call.",
    },
  });
  await workflow(id, "submit");
  await workflow(id, "request", {
    comment:
      "Open with a specific customer handoff and show how to check the callback commitment.",
  });
  await api("posts", { id, version: 1, data: story });
  await api("admin/operations", {
    action: "redirect",
    path: "/ai-powered-contact-center-software/",
    destination: "/solutions/ai-integration/",
  });
  await history(api);
  return { id, spare, cover, story };
}

async function history(api: Request) {
  // Only historical states without write endpoints are inserted directly.
  const record = {
    id: 9430,
    path: "/vicidial-solution-for-the-call-centers-kingasterisk-technologies/",
    reason:
      "Check the unavailable source images before importing this article.",
  };
  await sql("insert into paths(path,kind) values($1,'legacy')", [record.path]);
  await sql(
    "insert into legacy(path,position,listing,wp_id,state,report) values($1,0,$2,$3,'review',$4)",
    [
      record.path,
      { title: "VICIdial Solution for Call Centers" },
      record.id,
      { issue: record.reason },
    ],
  );
  await sql(
    "insert into wordpress_imports(wp_id,path,source_hash,source,state,issues) values($1,$2,$3,$4,'review',$5)",
    [
      record.id,
      record.path,
      hash(JSON.stringify(record)),
      record,
      JSON.stringify([record.reason]),
    ],
  );
  const visitors = Array.from({ length: 9 }, () => randomUUID());
  for (let i = 0; i < 21; i++) {
    const session = randomUUID(),
      visitor = visitors[i % 9],
      channel = ["Search", "Direct", "Referral", "Internal"][i % 4],
      device = ["Phone", "Desktop", "Tablet"][i % 3];
    const paths = [
      "/",
      [
        "/solutions/ai-integration/",
        "/services/crm-dialer/",
        "/contact/",
        "/blog/",
      ][i % 4],
    ];
    if (i % 3 === 0) paths.reverse();
    for (const [n, path] of paths.entries()) {
      const id = randomUUID();
      await api("events", {
        id,
        session,
        visitor,
        channel,
        device,
        path,
        kind: "view",
      });
      await sql(
        "update events set created=now()-$2::int*interval '1 day'-$3::int*interval '1 second' where id=$1",
        [id, Math.floor(i / 2), 1 - n],
      );
    }
    if (i % 4 === 0) {
      const id = randomUUID();
      await api("events", {
        id,
        session,
        visitor,
        channel,
        device,
        path: paths[1],
        kind: ["demo", "brochure", "whatsapp"][(i / 4) % 3],
      });
      await sql(
        "update events set created=now()-$2::int*interval '1 day' where id=$1",
        [id, Math.floor(i / 2)],
      );
    }
    if (i % 3 === 0)
      await sql(
        "insert into events(id,session,visitor,channel,device,path,kind,created) values(gen_random_uuid(),$1,$2,$3,$4,$5,'article',now()-$6::int*interval '1 day')",
        [session, visitor, channel, device, record.path, Math.floor(i / 2)],
      );
  }
  await api("/old-contact-center/", undefined, 404);
  await sql(
    "insert into daily select (created at time zone 'UTC')::date,kind,path,count(*) from events group by 1,2,3",
  );
  await sql(
    "insert into jobs(kind,state,payload,attempts,error) values ('summary','done','{}',1,null),('invalidate','failed','{}',1,'Demo Data · Cache service disconnected')",
  );
}
