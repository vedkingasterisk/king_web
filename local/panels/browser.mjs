import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
const origin = "http://127.0.0.1:5196";
const [email, password] = (
  await readFile(
    join(tmpdir(), "kingasterisk-mysql-panel-" + process.getuid() + ".txt"),
    "utf8",
  )
)
  .trim()
  .split("\n");
const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
p.on("pageerror", (e) => {
  console.error(e.message.slice(0, 160));
  errors.push(e.message);
});
p.on("response", (r) => {
  if (r.status() >= 400 && r.status() !== 401) {
    errors.push(r.status());
    console.error(r.status(), r.url().split("?")[0]);
  }
});
p.setDefaultTimeout(7500);
await p.route("**/*", (r) =>
  new URL(r.request().url()).origin === origin ? r.continue() : r.abort(),
);
const go = async (path) =>
  p.goto(origin + path, { waitUntil: "domcontentloaded" });
const see = async (label) =>
  p.getByText(label, { exact: false }).first().waitFor();
const button = (name) => p.getByRole("button", { name, exact: true });
const field = (name) => p.getByLabel(name, { exact: true });
try {
  await go("/admin/");
  await field("Work email").fill(email);
  await field("Password").fill(password);
  await button("Sign in").click();
  await see("Site overview");
  await button("Help for Site overview").click();
  await p.locator(".help-pop:popover-open").waitFor();
  await p.keyboard.press("Escape");
  const draft = await p.getByText("Open AI draft").getAttribute("href");
  assert(draft?.startsWith("/seo/write/?id="));
  const modules = {
    admin: {
      "": "Daily pageviews",
      analytics: "Traffic sources",
      pages: "Live v1",
      settings: "Live v1",
      inquiries: "Nisha Rao",
      applications: "Isha Mehta",
      staff: "publisher@demo",
      operations: "Job history",
      audit: "Search activity",
      media: "Demo Data · ai-integration",
    },
    seo: {
      "": "Editorial overview",
      posts: "How AI-Powered",
      calendar: "Monday",
      authors: "Mira Desai",
      categories: "AI Integration",
      tags: "Team training",
      templates: "Customer experience guide",
      checks: "How AI-Powered",
      urls: "Site redirect",
      media: "Demo Data · ai-integration",
    },
  };
  for (const [area, pages] of Object.entries(modules)) {
    for (const [path, label] of Object.entries(pages)) {
      await go("/" + area + "/" + (path ? path + "/" : ""));
      await see(label);
      if (path === "audit") {
        await field("Search activity").fill("section save");
        await see("section save");
      }
      assert((await p.locator(".workspace .context-help").count()) > 0, path);
      if (path === "inquiries") {
        await field("Search inquiries").fill("Nisha");
        const filtered = p.waitForResponse((response) => {
          const url = new URL(response.url());
          return url.pathname === "/api/v1/admin/inbox" &&
            url.searchParams.get("q") === "Nisha" &&
            url.searchParams.get("status") === "assigned";
        });
        await field("Status").selectOption("assigned");
        assert.equal((await filtered).status(), 200);
        await p.locator("tbody tr").nth(1).waitFor({ state: "detached" });
        assert.equal(await p.locator("tbody tr").count(), 1);
        await button("Review").click();
        assert.match(await field("Internal notes").inputValue(), /24-seat/);
      }
      if (path === "posts") {
        await field("Search").fill("AI-Powered");
        await field("Status").selectOption("draft");
        assert.equal(await p.locator("tbody tr").count(), 1);
      }
      if (path === "media") {
        await field("Search library").fill("ai-integration");
        await field("State").selectOption("ready");
        await p.locator("article img").first().waitFor();
        await p.locator("article").nth(1).waitFor({ state: "detached" });
        assert.equal(await p.locator("article").count(), 1);
      }
      if (path === "pages") {
        await field("Filter collections").fill("hero slides");
        assert.equal(await p.locator(".sections nav a").count(), 1);
        await p.locator(".branch summary").first().click();
        await field("headline").first().waitFor();
      }
      if (path === "analytics") {
        await field("Period in days").selectOption("30");
        await see("Most read posts");
      }
    }
    console.log(area, Object.keys(pages).length, "modules");
  }
  if (process.argv.includes("--collections")) {
    const collections = [];
    for (const page of ["pages", "settings"]) {
      await go("/admin/" + page + "/");
      await see("Live v1");
      collections.push(
        ...(await p
          .locator(".sections nav a")
          .evaluateAll((links) => links.map((a) => a.pathname + a.search))),
      );
    }
    assert.equal(collections.length, 107);
    for (const url of collections) {
      await go(url);
      await see("Draft v2");
      if (!url.includes("websiteGuide")) await see("Preview saved draft");
    }
    console.log("Rendered", collections.length, "collection forms");
  }
  await go("/admin/settings/?section=websiteGuide");
  await see("Allow this target");
  await button("Français").click();
  assert.equal(await p.locator("#guide-5").getAttribute("lang"), "fr");
  await go(draft);
  await field("Article title").waitFor();
  const titleFits = async () => {
    const dims = await field("Article title").evaluate((el) => [
      el.scrollWidth - el.clientWidth,
      el.scrollHeight - el.clientHeight,
    ]);
    assert(
      dims.every((v) => v <= 1),
      "Headline overflow " + dims,
    );
  };
  await titleFits();
  await button("Theme").click();
  await field("template").waitFor();
  await button("History").click();
  await see("Open with a specific");
  await button("SEO").click();
  await field("Secondary keywords").waitFor();
  assert.match(await field("Primary topic").inputValue(), /AI-powered/);
  await button("Preview").click();
  const frame = p.frameLocator('iframe[title="Article preview"]');
  await frame.locator("#main-content article h1").waitFor();
  assert.match(await frame.locator("article h1").innerText(), /AI-Powered/);
  await frame.locator("article img").first().scrollIntoViewIfNeeded();
  await p.waitForTimeout(450);
  assert(
    await frame
      .locator("article img")
      .first()
      .evaluate((img) => img.naturalWidth > 0),
  );
  for (const size of ["Phone", "Tablet", "Desktop"]) {
    await button(size).click();
    await frame.locator("article h3").first().waitFor();
  }
  await button("Close preview").click();
  await p.setViewportSize({ width: 390, height: 844 });
  await titleFits();
  await button("Settings").click();
  await button("SEO").click();
  await button("Help for Primary topic").click();
  await p.locator(".help-pop:popover-open").waitFor();
  console.log(
    "mobile width",
    await p.evaluate(() => document.documentElement.scrollWidth),
  );
  await p.keyboard.press("Escape");
  if (await button("Close").isVisible()) await button("Close").click();
  await p.setViewportSize({ width: 1440, height: 900 });
  assert.equal(errors.length, 0);
  console.log("Preview, tabs, help and filters passed");
  if (process.argv.includes("--discard")) {
    await go("/seo/write/");
    await field("Article title").fill(
      "Demo Data practice for quality supervisors",
    );
    await p
      .locator(".tiptap")
      .fill(
        "Read the queue summary and flag callbacks that still need an owner before assigning the afternoon shift.",
      );
    await button("Save").click();
    await p.waitForURL(/write.*id=/);
    await field("Article title").fill(
      "Demo Data practice for queue supervisors",
    );
    await button("Save").click();
    await see("draft · v2");
    await go("/seo/posts/");
    await field("Search").fill("queue supervisors");
    await p.locator("tbody input[type=checkbox]").check();
    p.once("dialog", (d) => d.accept());
    await button("Trash selected").click();
    await button("Restore").click();
    await p
      .locator("tbody .badge")
      .filter({ hasText: "draft" })
      .first()
      .waitFor();
    await go("/admin/applications/");
    await button("Review").click();
    await field("Internal notes").fill(
      "Demo Data · Review softphone registration steps",
    );
    await button("Save record").click();
    await see("Saved");
    await button("Review").click();
    assert.match(await field("Internal notes").inputValue(), /softphone/);
    p.once("dialog", (d) => d.accept());
    await button("Delete").click();
    await see("No matching records");
    p.once("dialog", (d) => d.accept());
    await button("Discard demo").click();
    await see("Demo closed");
  } else await button("Sign out").click();
} catch (e) {
  console.error((await p.locator("body").innerText()).slice(0, 320));
  throw e;
} finally {
  await browser.close();
}
