import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
export async function verifyAdmin({
  page,
  clients,
  login,
  goto,
  button,
  pool,
  origin,
}) {
  const { owner, admin, publisher, editor } = clients,
    manage = admin.request;
  for (const staff of [publisher, editor]) {
    for (const path of [
      "staff",
      "analytics",
      "inbox?kind=inquiry",
      "sections",
      "audit",
      "operations",
    ])
      await staff.request("admin/" + path, undefined, 403);
  }
  await owner.request("admin/staff", { action: "disable", id: owner.id }, 409);
  await manage(
    "admin/staff",
    { action: "role", id: editor.id, role: "owner" },
    403,
  );
  const inquiry = (await manage("admin/inbox?kind=inquiry")).items[0];
  await manage("admin/inbox", {
    ...inquiry,
    assigned: admin.id,
    status: "assigned",
    notes: "Internal fixture",
  });
  assert.equal(
    (await manage("admin/inbox?kind=inquiry")).items[0].assigned,
    admin.id,
  );
  const resume = (await manage("admin/inbox?kind=application")).items[0];
  await editor.request("admin/attachment/" + resume.id, undefined, 403);
  const profiles = (await manage("admin/section?name=socialProfiles")).section
    .data;
  await manage(
    "admin/section",
    {
      action: "save",
      name: "socialProfiles",
      version: 1,
      data: {
        ...profiles,
        LinkedIn: "https://unapproved.example/company/example",
      },
    },
    400,
  );
  await manage(
    "admin/section",
    {
      action: "save",
      name: "companyPhoto",
      version: 1,
      data: "/images/another.webp",
    },
    403,
  );
  for (const [name, data] of [
    [
      "socialProfiles",
      {
        ...profiles,
        LinkedIn: "https://www.linkedin.com/company/local-fixture",
      },
    ],
    ["languages", { es: true, fr: false, hi: true }],
  ]) {
    await manage("admin/section", { action: "save", name, version: 1, data });
    await manage("admin/section", { action: "publish", name, version: 2 });
  }
  const contact = await manage("admin/section?name=SITE_META");
  const updated = {
    ...contact.section.data,
    address: "Isolated editorial address",
  };
  await manage(
    "admin/section",
    {
      name: "SITE_META",
      version: 1,
      data: { ...updated, demoUrl: "javascript:alert(1)" },
      action: "save",
    },
    400,
  );
  await manage("admin/section", {
    name: "SITE_META",
    version: 1,
    data: updated,
    action: "save",
  });
  const address = async () =>
    (await (await fetch(origin + "/contact/")).text()).includes(
      updated.address,
    );
  assert.equal(await address(), false);
  await manage("admin/section", {
    name: "SITE_META",
    version: 2,
    action: "publish",
  });
  assert.equal(await address(), true);
  await manage("admin/operations", {
    action: "redirect",
    path: "/test-redirect/",
    destination: "/contact/",
  });
  assert.equal(
    (await fetch(origin + "/test-redirect/", { redirect: "manual" })).status,
    301,
  );
  const postEvent = (body) =>
    fetch(origin + "/api/v1/events", {
      method: "POST",
      headers: { origin, "content-type": "application/json", "x-king": "1" },
      body: JSON.stringify(body),
    });
  const ev = {
    id: randomUUID(),
    visitor: randomUUID(),
    session: randomUUID(),
    kind: "view",
    path: "/contact/",
    channel: "Direct",
    device: "Phone",
  };
  for (const event of [
    ev,
    ev,
    { ...ev, id: randomUUID(), path: "/blog/" },
    { ...ev, id: randomUUID(), kind: "demo" },
  ])
    assert.equal((await postEvent(event)).status, 204);
  const counts = (await manage("admin/analytics")).current;
  assert.deepEqual(
    [
      counts.visitors,
      counts.sessions,
      counts.views,
      counts.demos,
      counts.inquiries,
      counts.applications,
    ],
    [1, 1, 2, 1, 1, 1],
  );
  assert(
    (await manage("admin/audit")).some((e) => e.action === "section publish"),
  );
  console.log(
    "Admin permissions, last owner, inbox privacy, analytics deduplication, section drafts and redirect OK",
  );
  await goto("/seo/");
  await button("Sign out").click();
  await login("admin");
  await goto("/admin/settings/?section=websiteGuide");
  await page.getByRole("heading", { name: "Website Guide" }).waitFor();
  assert.equal(await page.locator("[data-sora]").count(), 0);
  await button("Français").click();
  await page.locator('input[lang="fr"]').fill("Découvrir la démo");
  await page.locator('span[lang="fr"]').filter({ hasText: "Découvrir la démo" }).waitFor();
  await button("Save draft").click();
  await page.getByText(/Draft v4/).waitFor();
  await button("Publish").click();
  await page.getByText(/Live v4/).waitFor();
  await goto("/?sectionPreview=websiteGuide");
  await page.locator("main h1").waitFor();
  assert.equal(await page.locator("[data-sora]").count(), 0);
  await manage("admin/section", { name:"websiteGuide",version:4,action:"restore",from:1 });
  await manage("admin/section", { name:"websiteGuide",version:5,action:"publish" });
  console.log("Website Guide editor, translated preview, publish and staff exclusions OK");
  await goto("/contact/");
  await page.getByText(updated.address, { exact: false }).first().waitFor();
  assert.equal(
    await page
      .locator(
        'footer a[href="https://www.linkedin.com/company/local-fixture"]',
      )
      .count(),
    1,
  );
  assert.equal(
    await page.locator('header select option[value="fr"]').count(),
    0,
  );
  assert.equal(
    await page.locator('header select option[value="es"]').count(),
    1,
  );
  await manage("admin/section", {
    name: "SITE_META",
    version: 2,
    action: "restore",
    from: 1,
  });
  await manage("admin/section", {
    name: "SITE_META",
    version: 3,
    action: "publish",
  });
  assert.equal(await address(), false);
  await goto("/admin/");
  await page.getByText("Daily pageviews").waitFor();
  await page.screenshot({ path: ".local/admin.png" });
  const file = await page.request.get(
    origin + "/api/v1/admin/attachment/" + resume.id,
  );
  assert.equal(file.status(), 200);
  assert.equal((await file.body()).toString(), "Local test CV");
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "admin/",
      "admin/pages/",
      "admin/inquiries/",
      "admin/staff/",
      "admin/operations/",
      "seo/posts/",
      "seo/write/",
    ]) {
      await goto("/" + path);
      await page.locator(".panel, .scroll, .cards, .paper").first().waitFor();
      if (width === 390)
        await page.screenshot({
          path: ".local/phone-" + path.replaceAll("/", "-") + ".png",
        });
      assert(
        await page.evaluate(() => document.body.scrollWidth <= innerWidth + 1),
        path + " overflows " + width,
      );
    }
  }
  const anonymous = await page
    .context()
    .browser()
    .newPage({ userAgent: "KingAsterisk local verification" });
  await anonymous.goto(origin + "/contact/");
  await anonymous.locator("#callback-name").fill("Test Person");
  await anonymous.locator("#callback-email").fill("nobody@example.test");
  await anonymous.locator("#callback-phone").fill("1234567890");
  await anonymous.getByRole("button", { name: "Prepare inquiry" }).click();
  assert.equal((await manage("admin/inbox?kind=inquiry")).items.length, 1);
  await anonymous
    .getByRole("button", { name: "Send inquiry directly" })
    .click();
  await anonymous.getByText("Inquiry received. Thank you.").waitFor();
  await anonymous.evaluate(() =>
    document.querySelector('a[href="/blog/"]').click(),
  );
  await anonymous.waitForURL(origin + "/blog/");
  await anonymous.goBack();
  await anonymous.waitForURL(origin + "/contact/");
  await anonymous.waitForTimeout(700);
  const events = (await manage("admin/analytics")).current;
  assert.equal(events.views, 5);
  assert.equal(events.visitors, 2);
  assert.equal(events.sessions, 2);
  assert.equal(events.inquiries, 2);
  await anonymous.close();
  console.log(
    "Browser draft privacy, deliberate inquiry and SPA/history event counts OK",
  );
  await manage("admin/staff", { id: editor.id, action: "disable" });
  await editor.request("me", undefined, 401);
  console.log(
    "Admin UI, attachment, rollback, access revocation and 35 viewport checks OK",
  );
}
