import { one, rows } from "../../server/core";
import { sources } from "../../server/import";
import { path, title } from "./articles";
import type { Request } from "./server";
import type { seed } from "./seed";
import assert from "node:assert/strict";

export async function verify(
  api: Request,
  { id, story, cover, spare }: Awaited<ReturnType<typeof seed>>,
) {
  const sections = await api("admin/sections");
  assert.equal(sections.length, Object.keys(sources).length);
  for (const { name, version, live } of sections) {
    const { section, history } = await api(
      "admin/section?name=" + encodeURIComponent(name),
    );
    assert.ok(section.data);
    assert.equal(version, history.length);
    assert.equal(live, 1);
    assert.equal(
      version,
      ["companyPhoto", "aboutPhotos", "careerPhotos", "originals"].includes(
        name,
      )
        ? 1
        : 2,
    );
    if (name.startsWith("seo:"))
      assert(section.data.title && section.data.description);
  }
  const hero = await api("admin/section?name=HERO_SLIDES");
  const body = {
    name: "HERO_SLIDES",
    version: 2,
    action: "save",
    data: hero.section.data,
  };
  body.data[0].headline = "Demo Data · Answer the next call";
  await api("admin/section", body);
  await api("admin/section", body, 409);
  assert(
    (await api("/?sectionPreview=HERO_SLIDES")).includes(body.data[0].headline),
  );
  await api("admin/section", {
    ...body,
    version: 3,
    action: "restore",
    from: 2,
  });
  await api("admin/section", { ...body, version: 4, action: "publish" }, 403);
  const { posts, links } = await api("posts");
  assert.equal(posts.length, 7);
  assert.equal(posts.find((p: any) => p.id === id).status, "draft");
  assert.equal(links.filter((l: any) => l.kind === "redirect").length, 2);
  assert.equal((await api("posts/" + id + "/history")).comments.length, 1);
  assert.equal(
    (await rows("select * from post_terms where post=$1 and version=2", [id]))
      .length,
    6,
  );
  const preview = (await api("posts/" + id + "/preview", {})).url;
  const html = await api(preview);
  for (const part of [
    title,
    "<h2",
    "<h3",
    story.description,
    story.socialTitle,
    "BlogPosting",
    "noindex,nofollow",
    story.canonical,
    cover,
    "og:image",
    "og:description",
    "twitter:card",
    story.displayDate,
  ])
    assert(html.includes(part), part);
  assert.equal((html.match(/<h1>/g) || []).length, 1);
  assert(!(await api("/sitemap.xml")).includes(story.path));
  await api(path, undefined, 404);
  await api("posts/" + id + "/workflow", { action: "revoke", version: 2 });
  await api(preview, undefined, 410);
  const scheduled = posts.find((p: any) => p.status === "scheduled");
  await api(
    "posts/" + scheduled.id + "/workflow",
    { version: 1, action: "publish" },
    403,
  );
  assert.equal((await rows("select * from published")).length, 0);
  assert.equal(
    (
      await rows(
        "select * from jobs where kind in ('email','notify','publish') and state!='blocked'",
      )
    ).length,
    0,
  );
  const item = await api("posts", {
    version: 0,
    data: {
      ...story,
      title: "Agent training guide",
      path: "/blog/agent-training/",
    },
  });
  await api("posts/" + item.id + "/workflow", {
    version: 1,
    action: "archive",
  });
  await api("posts/" + item.id + "/workflow", {
    version: 1,
    action: "restore",
  });
  await api("posts", { ...item, data: story }, 409);
  await api("media/" + cover, { action: "trash" }, 409);
  await api("media/" + spare, { action: "trash" });
  await api("media/" + spare, { action: "restore" });
  await api("admin/operations", { action: "regenerate", id: spare });
  assert.equal(
    (await one("select state from media where id=$1", [spare])).state,
    "ready",
  );
  const operations = await api("admin/operations");
  assert.equal(operations.schedules.length, 1);
  assert(
    operations.errors.length &&
      operations.legacy.length &&
      operations.backlog.length,
  );
  await api("admin/operations", {
    action: "retry",
    id: String(operations.jobs.find((j: any) => j.state === "failed").id),
  });
  const { current } = await api("admin/analytics");
  assert.equal(current.inquiries, 2);
  assert.equal(current.applications, 1);
  assert.equal(
    current.views,
    (
      await one(
        "select count(*)::int n from events where kind in ('view','article') and (created at time zone 'Asia/Kolkata')::date >= (now() at time zone 'Asia/Kolkata')::date-6",
      )
    ).n,
  );
  const [candidate] = (await api("admin/inbox?kind=application")).items;
  assert((await api("admin/attachment/" + candidate.id)).includes("Isha"));
  await api("admin/inbox", { ...candidate, remove: true });
  assert.equal((await api("admin/analytics")).current.applications, 0);
  assert(!(await one("select 1 from attachments")));
  console.log(
    "Verified all collections, workflow, dashboard totals, private previews, media, inbox, attachment deletion and publication guards.",
    current,
  );
}
