// Run with node --import tsx scripts/motion-browser.mjs against the local build.
import assert from "node:assert/strict";
import { chromium } from "../local/node_modules/playwright/index.mjs";
import { mkdir, writeFile } from "node:fs/promises";
import { routes } from "../server/import.ts";
import { storyboards } from "../src/motion/storyboards.ts";
import { COMPANY_PAGES } from "../src/data/companyRoutes.ts";
import { SERVICE_PAGES } from "../src/data/serviceRoutes.ts";
import { SOLUTION_PAGES } from "../src/data/solutionRoutes.ts";

const base = process.env.MOTION_ORIGIN || "http://127.0.0.1:4178";
const dir = ".local/motion/playing";
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const errors = [],
  checks = [];
async function open(width = 1440, replay = false) {
  const p = await browser.newPage({
    viewport: { width, height: width < 700 ? 844 : 920 },
    hasTouch: width < 700,
    reducedMotion: "no-preference",
  });
  p.setDefaultTimeout(6000);
  await p.route("**/*", (r) => {
    const u = new URL(r.request().url());
    return u.origin === base || u.hostname === "127.0.0.1" || !u.protocol.startsWith("http")
      ? r.continue()
      : r.fulfill({ status: 200, body: "", contentType: "text/html" });
  });
  await p.addInitScript((replay) => {
    if (top !== self) return;
    if (!replay) sessionStorage.setItem("kingasterisk.intro.v1", "1");
    localStorage.setItem("ka.sora.hidden.v1", "1");
    localStorage.setItem("king-analytics", "off");
  }, replay);
  p.on("pageerror", (e) => errors.push([p.url(), e.message]));
  p.on("console", (m) => {
    if (m.type() === "error" || /gsap target|invalid property/i.test(m.text()))
      errors.push([p.url(), m.text().slice(0, 110)]);
  });
  return p;
}
async function go(p, path) {
  const response = await p.goto(base + path, { waitUntil: "domcontentloaded" });
  assert(response.ok(), path);
  await p.locator("[data-motion-scene]").first().waitFor({ state: "attached" });
}
async function check(p, slug, path) {
  await go(p, path);
  const scene = await p.locator("[data-motion-scene]").first().getAttribute("data-motion-scene");
  assert.equal(scene, slug, path);
  const missing = await p.evaluate(
    (selectors) => selectors.filter((s) => !document.querySelector(s)),
    (storyboards[slug] || []).map((b) => b[0]),
  );
  // Managed articles may have no cover. Its absence must leave the type intact.
  if (slug !== "article") assert.deepEqual(missing, [], slug + " missing " + missing.join(", "));
  await p.waitForTimeout(320);
  const start = await p.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    effects: [...document.querySelectorAll("main [style]")].filter(
      (n) =>
        /opacity|clip-path|transform/.test(n.getAttribute("style")) &&
        n.getBoundingClientRect().top < innerHeight,
    ).length,
  }));
  if (start.overflow > 1) errors.push([path, "overflow", start.overflow]);
  await p.waitForTimeout(1610);
  await p.evaluate(() => document.fonts.ready);
  const stable = await p.evaluate(() => {
    const main = document.querySelector("main");
    return {
      title: main.querySelector("h1").innerText,
      controls: main.querySelectorAll("a,button,input,summary,select").length,
      invisible: [...main.querySelectorAll("h1,button,a,img")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return (
            r.width &&
            r.height &&
            r.top < innerHeight * 0.8 &&
            r.bottom > 0 &&
            getComputedStyle(el).opacity === "0" &&
            !el.closest("[aria-hidden=true],dialog")
          );
        })
        .map((n) => n.outerHTML.slice(0, 65))
        .slice(0, 5),
      rects: [...main.querySelectorAll("h1,h2,section,form")].map((e) => {
        let b = e.getBoundingClientRect();
        return [b.x, b.y, b.width, b.height].map(Math.round);
      }),
    };
  });
  await p.screenshot({ path: dir + "/1440" + path.replaceAll("/", "_") + ".png" });
  const toggles = await p.evaluate(() => {
    let count = 0;
    for (const d of document.querySelectorAll("main details")) {
      const was = d.open;
      const toggle = d.querySelector("summary");
      if (!toggle || !toggle.getClientRects().length) continue;
      toggle.click();
      if (d.open === was) throw Error("Failed to toggle " + toggle.textContent);
      toggle.click();
      count++;
    }
    return count;
  });
  checks.push({ path, scene, start, toggles, missing, ...stable });
  if (slug === "about-us")
    assert.deepEqual(await p.locator("[data-count]").allTextContents(), ["2,130", "75"]);
  if (["our-culture", "portfolios", "custom-vicidial", "browser-based-mobile-dialer"].includes(slug)) {
    await p.locator('main button[aria-haspopup="dialog"]:visible').first().click();
    await p.locator("main dialog[open] img").first().waitFor();
    await p.keyboard.press("Escape");
    await p.locator("main dialog[open]").waitFor({ state: "detached" });
  }
  const jump = p.locator('main [aria-controls="jump-list"]:visible');
  if (await jump.count()) {
    await jump.click();
    assert.equal(await jump.getAttribute("aria-expanded"), "true");
    await jump.click();
    assert.equal(await jump.getAttribute("aria-expanded"), "false");
  }
  if (await p.locator('main [aria-label="Expand demo"]:visible').count()) {
    await p.locator('main [aria-label="Expand demo"]').click();
    await p.locator('main [aria-label="Compact demo"]').click();
  }
  console.log("OK", slug, start.effects, "effects", toggles, "summaries");
}
async function navigation() {
  const p = await open(1440, true);
  await p.goto(base + "/?intro=replay", { waitUntil: "domcontentloaded" });
  await p.locator(".ka-intro").waitFor();
  await p.locator(".ka-intro").waitFor({ state: "detached" });
  await p.locator("[data-campaign]").waitFor();
  await go(p, "/about-us/");
  for (const button of await p.locator("header button[aria-expanded]:visible").all()) {
    await button.hover();
    await p.locator(".ka-dropdown").waitFor();
    await p.mouse.move(8, 680);
    await p.keyboard.press("Escape");
    await p.locator(".ka-dropdown").waitFor({ state: "detached" });
  }
  for (const path of ["/blog/", "/contact/", "/portfolios/", "/blog/"]) {
    await p
      .locator('header a[href="' + path + '"]')
      .first()
      .click();
    await p.waitForURL(base + path);
    await p.locator('[data-motion-scene="' + path.split("/")[1] + '"]').waitFor();
    await p.waitForFunction(() => !document.documentElement.classList.contains("ka-changing"));
    assert.equal(await p.locator(".ka-intro").count(), 0);
  }
  await p.goBack();
  await p.locator('[data-motion-scene="portfolios"]').waitFor();
  await p.mouse.wheel(0, 650);
  await p.waitForFunction(() => scrollY > 100);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.waitForFunction(() => !document.documentElement.classList.contains("lenis"));
  await p.close();
  const phone = await open(390);
  await go(phone, "/contact/");
  await phone.locator("header button[aria-expanded]:visible").last().tap();
  for (const b of await phone.locator("aside[data-lenis-prevent] button[aria-expanded]").all()) {
    await b.tap();
    assert.equal(await b.getAttribute("aria-expanded"), "true");
    await b.tap();
  }
  await phone.locator("header button[aria-expanded]:visible").last().tap();
  await phone.waitForTimeout(420);
  const cdp = await phone.context().newCDPSession(phone);
  for (const [type, y] of [
    ["touchStart", 685],
    ["touchMove", 455],
    ["touchMove", 212],
    ["touchEnd", 0],
  ])
    await cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y ? [{ x: 255, y }] : [] });
  await phone.waitForFunction(() => scrollY > 50);
  assert(!(await phone.locator("html.lenis").count()));
  await phone.close();
  console.log("OK intro, menus, history, desktop wheel and touch");
}
try {
  const urls = [
    ["home", "/"],
    ...COMPANY_PAGES.map(({ slug }) => [slug, "/" + slug + "/"]),
    ["clients-reviews", "/client-reviews/"],
    ...["portfolios", "contact", "blog", "services", "solutions"].map((s) => [s, "/" + s + "/"]),
    ...SERVICE_PAGES.map(({ slug }) => [slug, "/services/" + slug + "/"]),
    ...SOLUTION_PAGES.map(({ slug }) => [slug, "/solutions/" + slug + "/"]),
    ["archive", "/blog/page/2/"],
  ];
  const xml = await (await fetch(base + "/sitemap.xml")).text();
  const article = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => new URL(m[1]).pathname)
    .find((u) => !routes.includes(u) && !/^\/blog\/page\/\d+\/$/.test(u));
  if (article) urls.push(["article", article]);
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      const p = await open();
      while (urls.length) {
        const [slug, path] = urls.shift();
        try {
          await check(p, slug, path);
        } catch (e) {
          errors.push([path, e.stack.slice(0, 320)]);
          console.log("FAIL", slug, e.message.slice(0, 120));
        }
      }
      await p.close();
    }),
  );
  await navigation();
} finally {
  await browser.close();
  await writeFile(dir + "/results.json", JSON.stringify({ checks, errors }, null, 2));
  console.log(
    checks.length,
    "scenes",
    checks.reduce((s, r) => s + r.toggles, 0),
    "summaries",
    errors.length,
    "errors",
    errors.slice(0, 6),
  );
  if (errors.length) process.exitCode = 1;
}
