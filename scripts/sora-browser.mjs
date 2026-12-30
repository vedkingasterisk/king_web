import assert from "node:assert/strict";
import { chromium } from "../local/node_modules/playwright/index.mjs";
import { mkdir } from "node:fs/promises";
const base = process.env.GUIDE_ORIGIN || "http://127.0.0.1:4178";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
await mkdir(".local/sora", { recursive: true });
try {
  // Serve the built HTML without a CMS snapshot and simulate a static host.
  const staticPage = await browser.newPage({ reducedMotion: "reduce" });
  staticPage.setDefaultTimeout(6000);
  staticPage.on("pageerror", e => errors.push(e.message));
  await staticPage.route("**/*", r => {
    const url = new URL(r.request().url());
    if (url.origin !== base) return r.fulfill({ status: 200, body: "" });
    if (url.pathname === "/about-us/") return r.fulfill({ path: "dist/about-us/index.html" });
    if (url.pathname === "/api/v1/sora") return r.fulfill({ status: 404, body: "" });
    return r.continue();
  });
  await staticPage.goto(base + "/about-us/", {waitUntil:"domcontentloaded"});
  await staticPage.locator(".sora-trigger").click();
  const input = staticPage.getByLabel("Message Sora");
  for (const [message, target] of [
    ["Show me predictive dialer", "/services/predictive-dialer/"],
    ["How much?", "/pricing/"],
    ["Request a callback", "/contact/"],
    ["Who is your CEO?", "/our-team/"],
  ]) {
    await input.fill(message);
    await input.press("Enter");
    const turn = staticPage.locator(".sora-turn").filter({hasText: message}).last();
    await turn.locator("a").first().waitFor();
    assert.equal(await turn.locator("a").first().getAttribute("href"), target, await turn.innerText());
  }
  await staticPage.close();
  console.log("Static site without the Sora API verified");
  for (const width of [1440, 390, 320]) {
    const phone = width < 680;
    const p = await browser.newPage({
      viewport: { width, height: phone ? 800 : 920 },
      hasTouch: phone,
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 190));
    });
    p.setDefaultTimeout(8500);
    await p.addInitScript(() => {
      if (self !== top) return;
      sessionStorage.setItem("kingasterisk.intro.v1", "1");
      localStorage.setItem("king-analytics", "off");
    });
    await p.route(/^https:/, (r) => r.fulfill({ status: 200, body: "" }));
    const button = p.locator(".sora-trigger"),
      panel = p.locator(".sora-panel"),
      field = p.getByLabel("Message Sora");
    async function open() {
      if (phone) await button.tap();
      else await button.click();
      await panel.waitFor();
      await p.waitForTimeout(650);
      const rect = await panel.boundingBox(),
        s = await button.boundingBox();
      assert(
        s.x >= rect.x && s.x + 50 < rect.x + rect.width && s.y >= rect.y && s.y < rect.y + 32,
        JSON.stringify({ s, rect }),
      );
      assert(rect.x >= 0 && rect.x + rect.width <= width);
      assert.equal(await p.locator(".sora-trigger svg").count(), 1);
    }
    async function ask(q) {
      await field.fill(q);
      await field.press("Enter");
      await p.waitForFunction(
        () => document.querySelector(".sora-turn:last-of-type") || document.querySelector(".sora-turn"),
      );
      await p.waitForFunction(
        () =>
          document.querySelector(".sora-turn:last-of-type a") ||
          Array.from(document.querySelectorAll(".sora-turn")).at(-1)?.querySelector("a"),
      );
      console.log(width, q, (await p.locator(".sora-turn").last().innerText()).slice(0, 110));
    }
    async function follow(path) {
      await p.locator(".sora-turn").last().locator("a").first().click();
      await p.waitForURL(base + path);
      await p.locator("[data-sora-point]").first().waitFor({ state: "attached" });
      console.log("pointing", await p.locator("[data-sora-point]").first().getAttribute("data-guide-id"));
    }
    try {
      await p.goto(base + "/about-us/");
      await open();
      await panel.screenshot({ path: ".local/sora/chat-" + width + ".png" });
      assert.equal(await p.locator(".sora-choices button").count(), 4);
      assert.equal(await p.locator(".sora-actions").count(), 0);
      const pick = async id => {
        await panel.locator('[data-topic="' + id + '"]').click();
        await panel.locator(".sora-replies").waitFor();
        const count = await panel.locator(".sora-replies button").count();
        assert(count >= 3 && count <= 5);
        assert(await panel.evaluate(el => el.scrollWidth <= el.clientWidth));
      };
      await pick("find");
      await pick("outbound");
      await pick("predictive");
      assert.equal(await panel.locator(".sora-source").last().getAttribute("href"), "/services/predictive-dialer/");
      await pick("predictivePrice");
      assert.match(await panel.locator(".sora-turn").last().innerText(), /Predictive Dialer.*\$/s);
      await panel.getByRole("button", {name:"Main menu"}).click();
      await pick("support");
      await pick("audio");
      assert.match(await panel.locator(".sora-turn").last().innerText(), /headset/);
      await pick("contact");
      assert.equal(await panel.locator(".sora-source").last().getAttribute("href"), "/contact/");
      await panel.locator('[aria-controls="sora-log"]').click();
      await panel.locator(".sora-actions").waitFor();
      await panel.getByRole("button", {name:"Back to chat"}).click();
      await panel.getByLabel("Clear conversation").click();
      await ask("Show me predictive dialer");
      assert.equal(
        await p.locator(".sora-source").first().getAttribute("href"),
        "/services/predictive-dialer/",
      );
      await p.waitForTimeout(360);
      await panel.screenshot({ path: ".local/sora/answer-" + width + ".png" });
      await follow("/services/predictive-dialer/");
      await p.waitForTimeout(750);
      await open();
      assert.equal(await p.locator(".sora-turn").count(), 1);
      await ask("Where can I see pricing?");
      await follow("/pricing/");
      await p.waitForTimeout(700);
      await open();
      await ask("मुझे प्रेडिक्टिव डायलर दिखाओ");
      await ask("તમારો સંપર્ક કેવી રીતે કરવો?");
      await p.keyboard.press("Escape");
      await panel.waitFor({ state: "detached" });
      await p.reload();
      await open();
      assert.equal(await p.locator(".sora-turn").count(), 4);
      await p.getByLabel("Clear conversation").click();
      assert.equal(await p.locator(".sora-turn").count(), 0);
      await p.locator(".sora-choices button").nth(3).click();
      await p.locator(".sora-source").first().waitFor();
      assert.equal(
        await p.locator(".sora-source").last().getAttribute("href"),
        "https://demo.kingasterisk.com/",
      );
      await follow("/");
      await p.waitForTimeout(700);
      await open();
      await p.getByRole("button", { name: "Minimize", exact: true }).click();
      await panel.waitFor({ state: "detached" });
      console.log("verified", width);
    } catch (e) {
      await p.screenshot({ path: ".local/sora/failure.png" });
      throw e;
    }
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
