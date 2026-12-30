import { chromium } from "playwright";
import assert from "node:assert/strict";
import type { FastifyInstance } from "fastify";

export async function checkBrowser(app: FastifyInstance) {
  const browser = await chromium.launch({ channel: "chrome" });
  const base = "http://127.0.0.1:4291";
  try {
    for (const width of [390, 1440]) {
      const p = await browser.newPage({
        viewport: { width, height: 870 },
        reducedMotion: "reduce",
      });
      const errors: string[] = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.setDefaultTimeout(10000);
      await p.route("**/*", async (route) => {
        const req = route.request();
        const url = new URL(req.url());
        if (url.origin !== base || !["GET", "POST"].includes(req.method()))
          return route.abort();
        const response = await app.inject({
          method: req.method() as "GET" | "POST",
          url: url.pathname + url.search,
          headers: { ...req.headers(), host: url.host },
          payload: req.postDataBuffer() ?? undefined,
        });
        return route.fulfill({
          status: response.statusCode,
          contentType: String(
            response.headers["content-type"] || "application/octet-stream",
          ),
          body: response.rawPayload,
        });
      });
      await p.goto(base + "/blog/", { waitUntil: "domcontentloaded" });
      const story = p.locator(".story a").first();
      await story.waitFor();
      const latest = await story.getAttribute("href");
      await p.locator(".archive-pages [rel=next]").click();
      await p.waitForFunction(
        (path) =>
          document.querySelector(".story a")?.getAttribute("href") !== path &&
          !!document.querySelector(".story"),
        latest,
      );
      await p.locator("#blog-search").fill("VICIdial agent");
      await p
        .locator(".edition p")
        .filter({ hasText: /matching/ })
        .waitFor();
      await story.waitFor();
      await p.getByLabel("Clear search", { exact: true }).click();
      await p.getByLabel("Filter by category").selectOption({ index: 1 });
      await story.waitFor();
      assert.equal(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        true,
      );
      await story.click();
      await p.locator(".reading .prose").first().waitFor();
      assert(
        (await p.locator(".reading .prose").first().innerText()).length > 100,
      );
      await p.goto(base + "/blog/", { waitUntil: "domcontentloaded" });
      await p.locator(".sora-trigger").click();
      const field = p.getByLabel("Message Sora");
      await field.fill("VICIdial WebRTC browser based calling article");
      await field.press("Enter");
      const citation = p.locator(".sora-source").first();
      await citation.waitFor();
      const path = await citation.getAttribute("href");
      assert.equal(path, "/vicidial-webrtc-browser-based-calling/");
      await citation.click();
      await p.waitForURL(base + path);
      await p.locator(".reading .prose").first().waitFor();
      assert.equal(
        await p.locator('link[rel="canonical"]').getAttribute("href"),
        "https://kingasterisk.com" + path,
      );
      const prose = p.locator(".reader .prose");
      await prose.waitFor();
      const fontSize = () =>
        prose.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      const original = await fontSize();
      await p.getByRole("button", { name: "Increase text size" }).click();
      assert((await fontSize()) > original);
      await p.getByRole("button", { name: "Decrease text size" }).click();
      assert.equal(await fontSize(), original);
      const image = p.locator(".reader-zoom").first();
      await image.click();
      await p.locator(".reader-dialog[open]").waitFor();
      await p.keyboard.press("Escape");
      assert.equal(await p.locator(".reader-dialog[open]").count(), 0);
      if (width < 960) await p.locator(".reader-toggle").click();
      const jump = p.locator("#article-index a").nth(1);
      const hash = await jump.getAttribute("href");
      await jump.click();
      await p.waitForFunction(
        (id) =>
          location.hash === id &&
          document
            .querySelector("#article-index [aria-current]")
            ?.getAttribute("href") === id &&
          Math.abs(
            document
              .getElementById(decodeURIComponent(location.hash.slice(1)))
              ?.getBoundingClientRect().top ?? Infinity,
          ) < 180,
        hash,
      );
      assert.equal(await jump.getAttribute("aria-current"), "location");
      const faq = p.locator(".reader details").first();
      if (await faq.count()) {
        await faq.locator("summary").first().click();
        assert(await faq.evaluate((el) => el.hasAttribute("open")));
      }
      assert.equal(await p.locator(".reader-related a").count(), 3);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      );
      assert.deepEqual(errors, []);
      console.log("Compiled blog UI passed", width);
      await p.close();
    }
  } finally {
    await browser.close();
  }
}
