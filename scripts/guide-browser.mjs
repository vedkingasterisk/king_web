import assert from "node:assert/strict";
import { chromium } from "../local/node_modules/playwright/index.mjs";
import { mkdir } from "node:fs/promises";
const base =
  process.env.GUIDE_ORIGIN ||
  (process.argv.includes("--fixture") ? "http://127.0.0.1:4181" : "http://127.0.0.1:4178");
const out = ".local/sora";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
async function page(width = 1440, reduce = false, lang = "en", intro = false) {
  const p = await browser.newPage({
    viewport: { width, height: width < 600 ? 844 : 920 },
    hasTouch: width <= 768,
    reducedMotion: reduce ? "reduce" : "no-preference",
  });
  p.setDefaultTimeout(6500);
  p.on("pageerror", (e) => errors.push(p.url() + " " + e.stack));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(p.url() + " " + m.location().url + " " + m.text());
  });
  p.on("response", (r) => {
    if (r.url().startsWith(base) && r.status() >= 400) errors.push(r.url() + r.status());
  });
  await p.route("**/*", (r) => {
    const url = new URL(r.request().url());
    if (url.origin === base || url.hostname === "127.0.0.1" || !["https:", "http:"].includes(url.protocol))
      return r.continue();
    return r.fulfill({
      status: 200,
      body: "",
      contentType:
        { stylesheet: "text/css", script: "application/javascript" }[r.request().resourceType()] ||
        "text/html",
    });
  });
  await p.addInitScript(
    ({ lang, intro }) => {
      if (window.top !== window.self) return;
      if (!intro) sessionStorage.setItem("kingasterisk.intro.v1", "1");
      localStorage.setItem("kingasterisk-website-language", lang);
      localStorage.setItem("king-analytics", "off");
    },
    { lang, intro },
  );
  return p;
}
const trigger = ".sora-trigger";
async function go(p, path) {
  await p.goto(base + path, { waitUntil: "domcontentloaded" });
  await p.locator("main [data-guide-id]").first().waitFor({ state: "attached" });
  await p.locator(trigger).waitFor();
  await p.evaluate(() => document.fonts.ready);
}
async function show(p, id) {
  await p.locator(trigger).click();
  await p.locator('[aria-controls="sora-log"]').click();
  for (let i = 0; i < 24; i++) {
    const btn = p.locator('[data-action="' + id + '"]');
    if (await btn.count()) {
      await btn.click();
      return;
    }
    if (!(await p.locator(".sora-next").isVisible())) break;
    await p.locator(".sora-next").click();
  }
  throw Error("missing " + id + " " + (await p.locator(".sora-panel").innerText()));
}
async function capture(p, id, file) {
  await p.locator('[data-sora][data-cue="' + id + '"]').waitFor({ state: "attached" });
  await p.waitForTimeout(800);
  console.log(
    file,
    await p.evaluate(() =>
      Object.fromEntries(
        [".sora-trigger", "[data-sora-point]", ".sora-sign .sora-hint", ".sora-arrow"].map((s) => {
          const b = document.querySelector(s)?.getBoundingClientRect();
          return [s, b && [b.x, b.y, b.width, b.height].map(Math.round)];
        }),
      ),
    ),
  );
  await p.screenshot({ path: out + "/" + file + ".png" });
}
async function cue(p, id) {
  await p.locator('[data-sora][data-cue="' + id + '"]').waitFor({ state: "attached", timeout: 3200 });
  assert.equal(await p.locator("[data-sora-point]").count(), 1);
  assert.equal(await p.locator("[data-sora]").count(), 1);
}
async function checkResting(p) {
  await p.waitForTimeout(60);
  assert(await p.locator(trigger).isVisible(), "Sora should stay visible");
  assert.equal(await p.locator("[data-sora-point]").count(), 0);
}
async function checkDock(p) {
  await p.locator(trigger).waitFor();
  const problems = await p.evaluate(() => {
    const el = document.querySelector(".sora-trigger");
    const r = el.getBoundingClientRect();
    const problems = [];
    const size = innerWidth < 768 ? 60 : 72;
    const img = el.querySelector("svg").getBoundingClientRect();
    if (
      img.width !== size ||
      img.height !== size ||
      r.width !== size ||
      r.height < 44 ||
      r.top < 0 ||
      r.right > innerWidth ||
      r.bottom > innerHeight
    )
      problems.push("bounds " + JSON.stringify(r));
    for (const other of document.querySelectorAll(
      "main :is(a,button,input,textarea,select,.work-image,.archive-input,.edition),[data-guide-avoid],#root header.fixed",
    )) {
      if (other.closest("details:not([open])") || other.closest("[aria-hidden=true]")) continue;
      const b = other.getBoundingClientRect();
      if (
        b.width &&
        b.height &&
        r.left < b.right &&
        b.left < r.right &&
        r.top < b.bottom &&
        b.top < r.bottom
      )
        problems.push(other.outerHTML.slice(0, 78));
    }
    return problems;
  });
  assert.deepEqual(problems, []);
}
async function exercise(name, fn) {
  try {
    await fn();
    console.log("OK", name);
  } catch (e) {
    console.error("FAIL", name, e.stack.slice(0, 890));
    process.exitCode = 1;
  }
}
async function auditRoutes() {
  const { tsImport } = await import("tsx/esm/api");
  const load = (name) => tsImport("../src/" + name + ".ts", import.meta.url);
  const { SERVICE_PAGES } = await load("data/serviceRoutes");
  const { SOLUTION_PAGES } = await load("data/solutionRoutes");
  const { COMPANY_PAGES } = await load("data/companyRoutes");
  const { entries, ids } = await load("guide/registry");
  const seen = new Set();
  const paths = [
    ["/", "home"],
    ["/services/", "services"],
    ["/solutions/", "solutions"],
    ...SERVICE_PAGES.map(({ slug }) => ["/services/" + slug + "/", "services", slug]),
    ...SOLUTION_PAGES.map(({ slug }) => ["/solutions/" + slug + "/", "solutions", slug]),
    ...COMPANY_PAGES.map(({ slug }) => ["/" + slug + "/", "company", slug]),
    ["/client-reviews/", "company", "clients-reviews"],
    ["/portfolios/", "portfolios"],
    ["/contact/", "contact"],
    ["/blog/", "blog"],
  ];
  const p = await page(1440, true);
  for (const [path, family, slug = ""] of paths) {
    await exercise(path, async () => {
      await go(p, path);
      await p.waitForTimeout(260);
      const hooks = await p
        .locator("main [data-guide-id]")
        .evaluateAll((els) => els.map((e) => e.dataset.guideId));
      const allowed = entries(family, slug).map((t) => t.id);
      for (const id of hooks) {
        assert(allowed.includes(id), path + " " + id);
        seen.add(id);
      }
      assert.equal(await p.locator("[data-sora]").count(), 1);
      await checkDock(p);
      if (path === "/") {
        await p.locator("[data-guide-id=demo-agent]").click();
        await p.locator("[data-guide-id=demo-admin]").waitFor();
        seen.add("demo-admin");
      }
      if (path === "/portfolios/") {
        await p.locator(".compare-trigger").click();
        for (const id of ["divider", "side"]) {
          await p
            .locator("[data-guide-id=" + id + "]")
            .first()
            .waitFor({ state: "attached" });
          seen.add(id);
        }
      }
    });
  }
  if (process.argv.includes("--fixture")) {
    await go(p, "/blog/second/");
    await p.locator("[data-guide-id=contents]").first().waitFor({ state: "attached" });
    seen.add("contents");
    await go(p, "/blog/third/");
    await p.locator("[data-guide-id=related]").waitFor({ state: "attached" });
    await show(p, "related");
    await cue(p, "related");
    seen.add("related");
  }
  console.log(
    "Registered actions seen in Chrome",
    seen.size,
    "Conditional or absent",
    ids.filter((id) => !seen.has(id)),
  );
  assert(
    ids.every(
      (id) => seen.has(id) || (!process.argv.includes("--fixture") && ["related", "contents"].includes(id)),
    ),
  );
  await p.close();
}

async function moveChecks() {
  const p = await page(1440);
  try {
    await go(p, "/blog/");
    const el = p.locator(trigger);
    await cue(p, "search");
    await p.waitForTimeout(780);
    const start = await el.boundingBox();
    const drag = async (x, y) => {
      const b = await el.boundingBox();
      await p.mouse.move(b.x + 24, b.y + 32);
      await p.mouse.down();
      await p.mouse.move(x + 24, y + 32, { steps: 10 });
      await p.waitForTimeout(80);
      assert.equal(await el.getAttribute("data-moving"), "");
      const during = await el.boundingBox();
      assert(Math.abs(during.x - x) < 1 && Math.abs(during.y - y) < 1, JSON.stringify(during));
      await p.mouse.up();
      await p.waitForTimeout(220);
      assert.equal(await p.locator(".sora-panel,[data-sora-point]").count(), 0);
      assert.equal(await el.getAttribute("data-moving"), null);
    };
    await drag(488, 375);
    const pinned = await el.boundingBox();
    assert.notEqual(pinned.x, start.x);
    await show(p, "search");
    await cue(p, "search");
    await p.waitForTimeout(800);
    assert.notDeepEqual(await el.boundingBox(), pinned);
    await checkDock(p);
    await p.locator("[data-sora-point]").waitFor({state:"detached"});
    await p.waitForTimeout(760);
    assert.deepEqual(await el.boundingBox(), pinned);
    await p.mouse.wheel(0, 620);
    await p.waitForFunction(() => scrollY > 0);
    await p.locator("[data-sora-point]").waitFor();
    await p.keyboard.press("Escape");
    await p.locator("[data-sora-point]").waitFor({state:"detached"});
    assert.deepEqual(await el.boundingBox(), pinned);
    await p.locator('header a[href="/contact/"]').first().click();
    await p.waitForURL(base + "/contact/");
    await p.waitForTimeout(600);
    assert.deepEqual(await el.boundingBox(), pinned);
    await p.reload();
    await el.waitFor();
    await p.locator("[data-sora-point]").waitFor();
    await p.keyboard.press("Escape");
    await p.locator("[data-sora-point]").waitFor({state:"detached"});
    assert.deepEqual(await el.boundingBox(), pinned);
    await el.press("ArrowRight");
    assert.equal((await el.boundingBox()).x, pinned.x + 10);
    await el.press("Shift+ArrowDown");
    assert.equal((await el.boundingBox()).y, pinned.y + 40);
    const before = await el.boundingBox();
    await p.mouse.move(before.x + 36, before.y + 36);
    await p.mouse.down();
    await p.mouse.move(20, 3, { steps: 7 });
    await p.waitForTimeout(80);
    const edge = await el.boundingBox();
    assert(edge.x >= 0 && edge.y >= 0 && edge.x < 30 && edge.y < 200);
    await p.keyboard.press("Escape");
    await p.mouse.up();
    await p.waitForTimeout(240);
    assert.deepEqual(await el.boundingBox(), before);
    assert.equal(await p.locator(".sora-panel").count(), 0);
    await p.mouse.move(before.x + 36, before.y + 36);
    await p.mouse.down();
    await p.mouse.move(before.x + 38, before.y + 37);
    await p.mouse.up();
    await p.getByRole("button", { name: "Reset position" }).click();
    await p.locator(".sora[data-journey]").waitFor({state:"detached"});
    await checkDock(p);
    assert.notDeepEqual(await el.boundingBox(), before);
    const rect = await p.locator("[data-guide-id=callback]").boundingBox();
    await drag(Math.round(rect.x + rect.width / 2) - 24, Math.round(rect.y + rect.height / 2) - 32);
    assert.equal(p.url(), base + "/contact/");
    await drag(1110, 605);
    await p.setViewportSize({ width: 390, height: 530 });
    await p.waitForTimeout(400);
    const small = await el.boundingBox();
    assert(small.x + small.width <= 390 && small.y + small.height <= 530);
    await el.press("Home");
    await p.waitForTimeout(200);
    await checkDock(p);
    console.log("Mouse drag, cue interruption, scroll, navigation, keyboard, cancel, reset and resize OK");
  } finally {
    await p.close();
  }
  const phone = await page(390, true);
  try {
    await go(phone, "/contact/");
    await phone.waitForTimeout(350);
    const el = phone.locator(trigger);
    const b = await el.boundingBox();
    const cdp = await phone.context().newCDPSession(phone);
    const touch = (type, x, y) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1 }],
      });
    await touch("touchStart", b.x + b.width / 2, b.y + b.height / 2);
    await touch("touchMove", 200, 420);
    await touch("touchMove", 155, 340);
    await touch("touchEnd");
    await phone.waitForTimeout(350);
    const at = await el.boundingBox();
    assert(Math.abs(at.x - 125) < 1 && Math.abs(at.y - 310) < 1, JSON.stringify(at));
    assert.equal(await phone.evaluate(() => scrollY), 0);
    assert.equal(await phone.locator(".sora-panel").count(), 0);
    await el.tap();
    await phone.locator(".sora-panel").waitFor();
    await phone.getByRole("button", { name: "Reset position" }).tap();
    await phone.locator(".sora[data-journey]").waitFor({state:"detached"});
    await phone.waitForTimeout(120);
    await checkDock(phone);
    console.log("Touch drag, tap and reset with reduced motion OK");
  } finally {
    await phone.close();
  }
}

async function sectionChecks() {
  for (const width of [1440, 390]) {
    const p = await page(width);
    try {
      await go(p, "/");
      await cue(p, "demo");
      const session = () => p.evaluate(() => sessionStorage.getItem("ka.sora.session.v1"));
      const saved = await session();
      assert(JSON.parse(saved).families.includes("home"));
      await p.reload({waitUntil:"domcontentloaded"});
      await cue(p, "demo");
      assert.equal(await session(), saved, "refresh should preserve guide history");
      assert.equal(await p.locator(".sora-panel").count(), 0);
      const sections = await p.locator("main section[id]").all();
      assert(sections.length >= 16);
      for (const section of sections.slice(1)) {
        const id = await section.getAttribute("id");
        await section.evaluate(el => {
          const r = el.getBoundingClientRect();
          scrollBy({top:r.top+r.height/2-innerHeight*.55,behavior:"instant"});
        });
        await section.locator("[data-sora-point]").first().waitFor({timeout:3200});
        await p.waitForTimeout(820);
        assert.equal(await p.locator("[data-sora-point]").count(),1,id);
        assert(await section.locator("[data-sora-point]").isVisible(),id);
        assert(await p.evaluate(() => {
          const pet = document.querySelector(".sora-trigger").getBoundingClientRect();
          const item = document.querySelector("[data-sora-point]").getBoundingClientRect();
          return pet.right <= item.left || pet.left >= item.right || pet.top >= item.bottom || pet.bottom <= item.top;
        }),id + " overlaps Sora");
        console.log(width, id, await p.locator("[data-sora]").getAttribute("data-cue"));
        if (id === "live-demo") {
          // The section is already painted. Time a small repeat scroll
          // from the actual scroll event until the next automatic hint.
          const delay = await section.evaluate(section => new Promise(resolve => {
            window.addEventListener("scroll", () => {
              const start = performance.now();
              const observer = new MutationObserver(() => {
                if (!section.querySelector("[data-sora-point]")) return;
                observer.disconnect();
                resolve(performance.now() - start);
              });
              observer.observe(section, {subtree:true, attributes:true, attributeFilter:["data-sora-point"]});
              setTimeout(() => {observer.disconnect(); resolve(Infinity)}, 1000);
            }, {once:true});
            window.scrollBy({top:12,behavior:"instant"});
          }));
          console.log(width, "repeat scroll to hint (ms)", Math.round(delay));
          assert(delay < 500);
          assert.equal(await p.locator(".sora-panel").count(), 0);
        }
      }
      await p.emulateMedia({reducedMotion:"reduce"});
      await p.evaluate(() => window.scrollTo({top:0,behavior:"instant"}));
      await p.waitForTimeout(1200);
      await checkResting(p);
    } finally {
      await p.close();
    }
  }
}
async function motionChecks() {
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    const p = await page(width);
    try {
      await go(p, "/blog/");
      const field = p.locator("#blog-search");
      await cue(p, "search");
      await p.waitForTimeout(780);
      assert.equal(await p.locator(trigger + " span").getAttribute("data-mood"), "pointing");
      const during = await p.locator(trigger).boundingBox();
      assert(during.x >= 0 && during.x + during.width <= width);
      const b = await field.boundingBox();
      assert(
        b.x + b.width <= during.x ||
          b.y + b.height <= during.y ||
          during.y + during.height <= b.y ||
          during.x + during.width <= b.x,
      );
      await checkDock(p);
      if (width === 390) await p.screenshot({ path: out + "/mobile-search.png" });
      await p.mouse.wheel(0, 500);
      await p.locator("[data-sora-point]").waitFor({ state: "detached" });
      await p.waitForFunction(() => scrollY > 0);
      assert(await p.locator(trigger).isVisible());
      // Sample consecutive frames in the browser so driver latency cannot
      // insert a long pause between scroll events.
      const positions = await p.evaluate(async () => {
        const button = document.querySelector(".sora-trigger");
        const samples = [];
        for (let step = 0; step < 11; step++) {
          scrollBy({ top: 50, behavior: "instant" });
          await new Promise(requestAnimationFrame);
          const { x, y } = button.getBoundingClientRect();
          samples.push([x, y, getComputedStyle(button).visibility]);
        }
        return samples;
      });
      for (const [x, y, visibility] of positions) {
        assert.equal(visibility, "visible");
        assert.deepEqual([x, y], positions[0].slice(0, 2));
      }
      await p.waitForTimeout(550);
      if (width === 360) await p.screenshot({ path: out + "/scrolled-360.png" });
      await checkDock(p);
      await p.locator(trigger).click();
      await p.locator(".sora-panel").waitFor();
      console.log("Animated search, clearance and persistent launcher during scroll", width);
    } finally {
      await p.close();
    }
  }
  const p = await page(1440);
  await go(p, "/#live-demo");
  await p.locator("[data-guide-id=fullscreen]").click();
  await p.waitForFunction(() => !!document.fullscreenElement);
  await p.locator(trigger).waitFor({ state: "hidden" });
  await p.evaluate(() => document.exitFullscreen());
  await p.locator(trigger).waitFor();
  await p.close();
  console.log("Fullscreen suppression and recovery OK");
}
async function matrix() {
  if (!process.argv.includes("--quick"))
    for (const [width, lang] of [
      [360, "hi"],
      [390, "es"],
      [768, "fr"],
      [1024, "en"],
      [1440, "en"],
      [1920, "fr"],
    ]) {
      await exercise(width + " " + lang, async () => {
        const p = await page(width, true, lang);
        try {
          for (const path of ["/", "/portfolios/", "/blog/page/2/", "/contact/"]) {
            await go(p, path);
            await p.waitForTimeout(300);
            await checkDock(p);
            const el = p.locator(trigger);
            assert.equal(await p.locator("[data-sora]").getAttribute("lang"), lang);
            assert.equal(await p.locator("[data-sora][data-cue]").count(), 0);
            assert.equal(await el.locator("span").getAttribute("data-mood"), "idle");
            if (width <= 768) await el.tap();
            else await el.press("Space");
            const menu = p.locator(".sora-panel");
            await menu.waitFor();
            const r = await menu.boundingBox();
            assert(
              r.x >= 0 && r.x + r.width <= width && r.y >= 0 && r.height + r.y <= p.viewportSize().height,
            );
            if (path === "/contact/" && width === 390)
              await p.screenshot({ path: out + "/mobile-menu.png" });
            await p.keyboard.press("Escape");
            assert(await el.evaluate((e) => e === document.activeElement));
            if (path === "/" && width === 390) {
              const nav = p.locator("header button[aria-expanded]:visible").last();
              await nav.tap();
              await p.locator("aside[data-lenis-prevent]").waitFor();
              await p.waitForTimeout(450);
              await checkResting(p);
              assert(
                await el.evaluate((button) => {
                  const r = button.getBoundingClientRect();
                  return button.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
                }),
              );
              await nav.tap();
              await p.waitForTimeout(450);
            }
            if (path === "/") {
              await show(p, "demo");
              await cue(p, "demo");
              assert.equal(await el.locator("span").getAttribute("data-mood"), "idle");
              await p.keyboard.press("Escape");
            }
          }
        } catch (e) {
          console.error(p.url());
          await p.screenshot({ path: out + "/fail" + width + ".png" });
          throw e;
        } finally {
          await p.close();
        }
      });
    }
  await exercise("non-interference with menus, geometry and exclusions", async () => {
    const p = await page(1440, true);
    await go(p, "/contact/");
    const menu = p.locator("header button[aria-expanded]:visible").first();
    await menu.hover();
    await p.locator("header [aria-expanded=true]").first().waitFor();
    await checkResting(p);
    await p.mouse.move(16, 660);
    await p.keyboard.press("Escape");
    await p.locator(trigger).waitFor();
    const geometry = () =>
      p.evaluate(() => [
        document.body.scrollHeight,
        ...Array.from(document.querySelectorAll("main h1,main input,main [data-guide-id]")).flatMap((e) => {
          const b = e.getBoundingClientRect();
          return [b.x, b.y, b.width, b.height];
        }),
      ]);
    const before = await geometry();
    await show(p, "prepare");
    await cue(p, "prepare");
    assert.deepEqual(await geometry(), before);
    await checkDock(p);
    await p.evaluate(() => document.querySelector("[data-sora-point]").remove());
    await p.locator("[data-sora][data-cue]").waitFor({ state: "detached" });
    const frame = await p.evaluateHandle(() => {
      const frame = document.createElement("iframe");
      frame.src = "/contact/";
      document.body.append(frame);
      return frame;
    });
    const embedded = await frame.asElement().contentFrame();
    await embedded.locator("#callback-name").waitFor();
    await p.waitForTimeout(1250);
    assert.equal(await embedded.locator("[data-sora]").count(), 0);
    await p.close();
  });
  await exercise("consent, event fields and actual CTA", async () => {
    const p = await page(1440, true);
    const counts = [];
    p.on("request", (r) => {
      if (r.url().endsWith("/guide-events")) counts.push(r.postDataJSON());
    });
    await go(p, "/portfolios/");
    await p.locator(trigger).click();
    await p.keyboard.press("Escape");
    assert.deepEqual(counts, []);
    await p.evaluate(() => localStorage.setItem("king-analytics", "on"));
    await show(p, "compare");
    await cue(p, "compare");
    await p.locator(".compare-trigger").click();
    await p.waitForTimeout(180);
    assert.deepEqual(
      counts.map((e) => e.kind),
      ["opened", "requested", "shown", "cta"],
    );
    assert(
      counts.every(
        (e) =>
          e.family === "portfolios" &&
          Object.keys(e).every((k) => ["kind", "family", "target"].includes(k)),
      ),
    );
    await p.close();
  });
  await exercise("keyboard, preference, privacy and cleanup", async () => {
    const p = await page(1440, true);
    await go(p, "/blog/");
    const el = p.locator(trigger);
    await el.press("Enter");
    await p.locator('[aria-controls="sora-log"]').press("Enter");
    await p.locator("[data-action=search]").press("Enter");
    await p.waitForFunction(() => document.activeElement.id === "blog-search");
    await checkResting(p);
    await p.keyboard.type("sample");
    await checkResting(p);
    await p.locator("#blog-search").blur();
    await el.click();
    await p.locator(".sora-foot button").last().click();
    await p.locator(".sora-restore").waitFor();
    await p.reload();
    await p.locator(".sora-restore").waitFor();
    assert.equal(await el.count(), 0);
    await p.locator(".sora-restore").click();
    await el.waitFor();
    await go(p, "/contact/");
    await show(p, "prepare");
    await cue(p, "prepare");
    await p.locator("#callback-name").focus();
    await checkResting(p);
    assert.equal(await p.locator("[data-sora-point],.draft-ready").count(), 0);
    await p.locator("#callback-name").blur();
    await el.waitFor();
    await p.emulateMedia({ media: "print" });
    await el.waitFor({ state: "hidden" });
    await p.close();
  });
  await exercise("SPA, history, dialogs, on request comparison", async () => {
    const p = await page(1440, true);
    await go(p, "/portfolios/");
    await p.locator(".work-preview .work-image").click();
    await p.locator("dialog[open]").waitFor();
    await p.locator(trigger).waitFor({ state: "hidden" });
    await p.keyboard.press("Escape");
    await p.locator(trigger).waitFor();
    await p.locator(".compare-trigger").click();
    await show(p, "divider");
    await cue(p, "divider");
    await p.evaluate(() => (window.guide = document.querySelector("[data-sora]")));
    for (const path of ["/blog/", "/contact/", "/portfolios/", "/blog/"]) {
      await p
        .locator('header a[href="' + path + '"]')
        .first()
        .click();
      await p.waitForURL(base + path);
      await p.locator(trigger).waitFor();
      assert(await p.evaluate(() => window.guide === document.querySelector("[data-sora]")));
      assert.equal(await p.locator("[data-sora]").count(), 1);
      assert.equal(await p.locator("[data-sora-point]").count(), 0);
    }
    await p.goBack();
    await p.waitForURL(base + "/portfolios/");
    await p.goForward();
    await p.waitForURL(base + "/blog/");
    await p.locator("#blog-search").waitFor();
    await checkDock(p);
    await p.close();
  });
  await exercise("explicit scroll to simulation, hash, video, zoom", async () => {
    const p = await page(1440, true);
    await go(p, "/services/call-center-dialer/");
    await show(p, "queue");
    await cue(p, "queue");
    assert.match(await p.locator("[data-guide-id=queue]").innerText(), /Simulate incoming call/);
    await p.evaluate(() => {
      scrollBy(0, 410);
      scrollBy(0, 410);
      scrollBy(0, 410);
    });
    await p.locator("[data-sora-point]").waitFor({ state: "detached" });
    await go(p, "/#live-demo");
    await p.waitForTimeout(550);
    await show(p, "demo-agent");
    await cue(p, "demo-agent");
    assert.equal(await p.locator("[data-guide-id=demo-agent]").getAttribute("aria-pressed"), "false");
    await go(p, "/our-culture/");
    await p.locator("[data-guide-id=video]").click();
    await p.locator("[data-video-frame] iframe").waitFor();
    await checkResting(p);
    await go(p, "/solutions/route-grid/");
    await show(p, "policy");
    await cue(p, "policy");
    await p.setViewportSize({ width: 720, height: 460 });
    await p.waitForTimeout(450);
    await checkDock(p);
    const cdp = await p.context().newCDPSession(p);
    await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
    assert.equal(await p.evaluate(() => visualViewport.scale), 2);
    await p.waitForTimeout(450);
    await checkDock(p);
    assert(
      await p
        .locator(trigger)
        .evaluate(
          (e) => e.getBoundingClientRect().bottom <= visualViewport.offsetTop + visualViewport.height,
        ),
    );
    await p.close();
  });
  await exercise("intro, session limits, managed article, blocked storage", async () => {
    const p = await page(1440, false, "en", true);
    await p.goto(base + "/?intro=replay", { waitUntil: "domcontentloaded" });
    await p.locator(".ka-intro").waitFor();
    assert.equal(await p.locator(".sora-trigger:visible").count(), 0);
    await p.locator(".ka-intro").waitFor({ state: "detached" });
    await p.locator("[data-sora][data-cue=demo]").waitFor({ state: "attached" });
    await p.waitForTimeout(4600);
    assert.equal(await p.locator("[data-sora-point]").count(), 0);
    await go(p, "/blog/");
    await p.waitForTimeout(1700);
    assert.equal(await p.locator("[data-sora-point]").count(), 0);
    if (process.argv.includes("--fixture")) {
      await go(p, "/blog/second/");
      await p.waitForTimeout(1500);
      assert.equal(await p.locator("[data-sora-point]").count(), 0);
      await show(p, "contents");
      await cue(p, "contents");
    }
    await p.addInitScript(() => {
      for (const storage of ["localStorage", "sessionStorage"])
        Object.defineProperty(window, storage, {
          get() {
            throw new DOMException("Blocked", "SecurityError");
          },
        });
    });
    await go(p, "/faq/");
    await show(p, "faq");
    await cue(p, "faq");
    await p.close();
  });
}
try {
  if (process.argv.includes("--sections")) await sectionChecks();
  else if (process.argv.includes("--move")) await moveChecks();
  else if (process.argv.includes("--motion")) await motionChecks();
  else if (process.argv.includes("--routes")) await auditRoutes();
  else if (process.argv.includes("--matrix")) await matrix();
  else
    for (const [path, id, name] of [
      ["/", "demo", "demo"],
      ["/portfolios/", "compare", "compare"],
      ["/blog/", "search", "blog"],
      ["/contact/", "prepare", "contact"],
    ]) {
      const p = await page(id === "search" ? 1920 : 1440, false, "en", path === "/");
      try {
        await go(p, path);
        // The callback submit button sits below the contact hero. Bring it into
        // view just as a visitor scrolling to the form would, without opening chat.
        if (id === "prepare") {
          await p.locator('[data-guide-id="prepare"]').evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
        }
        if (id === "compare") {
          await p.waitForTimeout(900);
          await show(p, id);
        }
        await capture(p, id, name);
      } catch (e) {
        console.error(
          path,
          e.message,
          await p.evaluate(() => [
            document.documentElement.outerHTML.slice(0, 160),
            document.activeElement.tagName,
            !!document.querySelector(".ka-intro"),
            document.hidden,
          ]),
          await p.locator("[data-sora]").evaluateAll((es) => es.map((e) => e.outerHTML.slice(0, 600))),
        );
        await p.screenshot({ path: out + "/fail" + name + ".png" });
        process.exitCode = 1;
      } finally {
        await p.close();
      }
    }
  assert.deepEqual([...new Set(errors)], []);
} finally {
  await browser.close();
}
