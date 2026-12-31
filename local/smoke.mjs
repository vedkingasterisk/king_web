import { chromium } from "playwright";
import { readFile, readdir } from "node:fs/promises";
import assert from "node:assert/strict";
const origin = "http://127.0.0.1:4178";
const read = (path, opts = {}) =>
  fetch(origin + path, { redirect: "manual", ...opts });
const staticFiles = (await readdir("dist", { recursive: true })).filter((x) =>
  x.endsWith("index.html"),
);
const paths = staticFiles.map((file) => "/" + file.slice(0, -10));
const home = await (await read("/")).text();
const presentation = JSON.parse(
  home.match(
    /<script type="application\/json" id="snapshot">([^<]+)<\/script>/,
  )[1],
).presentation;
if (presentation) {
  assert.match(presentation, /^http:\/\/127\.0\.0\.1:4578\/king-public\//);
  const stream = await fetch(presentation, {
    headers: { range: "bytes=0-99" },
  });
  assert.equal(stream.status, 206);
  assert.equal(stream.headers.get("content-type"), "video/mp4");
  console.log("Presentation stream range OK");
}
const map = await (await read("/sitemap.xml")).text();
assert(
  !map.includes("/preview/") &&
    !map.includes("/seo/") &&
    !map.includes("/admin/"),
);
for (const path of paths) {
  const res = await read(path);
  assert.equal(res.status, 200, path);
  const html = await res.text();
  assert(html.includes('id="snapshot"'), path);
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1, path);
}
console.log(paths.length, "static routes with one canonical");
const { records } = JSON.parse(
  await readFile(".local/reconciliation.json", "utf8"),
);
let count = 0,
  external = 0,
  first = "",
  embed = "",
  movie = "",
  image = "";
for (const { path } of records) {
  const res = await read(path);
  if (res.status === 302) {
    assert.equal(
      res.headers.get("location"),
      "https://kingasterisk.com" + path,
    );
    assert(!map.includes("<loc>" + origin + path + "</loc>"));
    external++;
    continue;
  }
  assert.equal(res.status, 200, path);
  const html = await res.text();
  assert(map.includes("<loc>" + origin + path + "</loc>"), path);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, path);
  assert(
    html.includes('id="article-body"') &&
      html.includes("BlogPosting") &&
      html.includes("BreadcrumbList"),
    path,
  );
  assert(!/<iframe|<script[^>]*>[^<]*alert\(/i.test(html), path);
  assert(
    !/<(?:img|video)\b[^>]+src="https?:\/\/(?!127\.0\.0\.1:4578\/king-public)/.test(
      html,
    ),
    path,
  );
  first ||= path;
  if (html.includes("data-youtube=")) embed ||= path;
  image ||=
    html.match(
      /<img src="(http:\/\/127.0.0.1:4578\/king-public\/[^"]+)"/,
    )?.[1] || "";
  movie ||=
    html.match(
      /<video [^>]*src="(http:\/\/127.0.0.1:4578\/king-public\/[^"]+)"/,
    )?.[1] || "";
  count++;
}
console.log(
  count,
  "verified HTML snapshots,",
  external,
  "unchanged old-origin destinations",
);
if (image) {
  const res = await fetch(image, { method: "HEAD" });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "image/webp");
  assert.match(res.headers.get("cache-control") || "", /immutable/);
}
if (movie)
  assert.equal(
    (await fetch(movie, { headers: { range: "bytes=0-100" } })).status,
    206,
  );
console.log("Public image and MP4 checks", !!image, !!movie);
assert.equal(
  (await fetch("http://127.0.0.1:4578/king-private/original/probe")).status,
  403,
);
const unknown = await read("/api/v1/unknown");
assert.equal(unknown.status, 404);
await unknown.json();
assert.equal((await read("/unknown/route/")).status, 404);
assert.equal((await read("/api/v1/admin/staff")).status, 401);
for (const path of ["/admin/", "/seo/"]) {
  const res = await read(path);
  assert(
    !res.headers
      .get("content-security-policy")
      .includes("https://demo.kingasterisk.com"),
  );
  assert.match(res.headers.get("cache-control"), /no-store/);
  assert.match(res.headers.get("x-robots-tag"), /noindex/);
}
if (first) assert((await (await read("/feed.xml")).text()).includes(first));
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "chrome",
});
try {
  if (process.argv.includes("--routes")) {
    const audit = await browser.newPage({
      viewport: { width: 1280, height: 900 },
      reducedMotion: "reduce",
    });
    // The route crawl exceeds the normal analytics quota. Exercise the site's
    // existing opt-out here and leave event delivery to the API tests.
    await audit.addInitScript(() => localStorage.setItem("king-analytics", "off"));
    const failures = [];
    audit.on("pageerror", (e) =>
      failures.push([new URL(audit.url()).pathname, e.message]),
    );
    audit.on("response", (r) => {
      const u = new URL(r.url());
      if (u.hostname === "127.0.0.1" && r.status() >= 400)
        failures.push([u.pathname, r.status()]);
    });
    for (const path of paths) {
      await audit.goto(origin + path, { waitUntil: "domcontentloaded" });
      await audit
        .locator("#main-content h1")
        .first()
        .waitFor({ state: "attached", timeout: 5000 });
      await audit.locator("footer").waitFor({ state: "attached" });
      const check = await audit.evaluate(() => ({
        canonical: document.querySelectorAll('link[rel="canonical"]').length,
        stories: document.querySelectorAll(".story").length,
        articles: JSON.parse(document.getElementById("snapshot").textContent)
          .posts.length,
        heading: document.querySelector("#main-content h1").textContent.trim(),
      }));
      if (!check.heading || check.canonical !== 1) failures.push([path, check]);
      if (
        (path === "/blog/" || path.startsWith("/blog/page/")) &&
        !check.articles &&
        check.stories !== (path === "/blog/page/66/" ? 4 : 6)
      )
        failures.push([path, check]);
    }
    await audit.close();
    assert.deepEqual(failures, []);
    console.log(
      "Chrome rendered",
      paths.length,
      "routes with headings, canonical metadata, footer and archive counts",
    );
  }
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  // Keep Chrome's real frame policy in force while making the test independent
  // of the remote portal's uptime and authentication.
  const demoOrigin = "https://demo.kingasterisk.com";
  await page.route(demoOrigin + "/**", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: new URL(route.request().url()).pathname,
    }),
  );
  await page.goto(origin + "/#live-demo", { waitUntil: "domcontentloaded" });
  const demo = page.locator("#live-demo");
  const view = (name) => demo.getByRole("button", { name, exact: true });
  async function verifyFrame(path) {
    await demo
      .frameLocator("iframe")
      .getByText(path, { exact: true })
      .waitFor();
    assert.equal(
      await demo
        .getByRole("link", { name: "Preview in New Tab" })
        .getAttribute("href"),
      demoOrigin + path,
    );
  }
  await verifyFrame("/theme-14/dialer/admin.php");
  await view("Live Demo").tap();
  await page.waitForFunction(() => {
    const frame = document.querySelector("#live-demo-preview");
    const player = document
      .querySelector(".live-demo-player")
      .getBoundingClientRect();
    return (
      document.activeElement === frame &&
      player.top >= 80 &&
      player.bottom <= innerHeight
    );
  });
  await view("Agent Interface").tap();
  await verifyFrame("/theme-14/agent/dialer.php");
  await view("Multilingual Themes").tap();
  await verifyFrame("/multi-language-custom-theme/dialer/index.php");
  await demo.locator("select").selectOption("French");
  await verifyFrame("/french-language-custom-theme/dialer/welcome.php");
  console.log(
    "Demo embed, mobile focus, views, language and new-tab target OK",
  );
  await page.goto(origin + "/blog/");
  const menu = page.getByRole("button", { name: "Open navigation menu" });
  await menu.tap();
  await page.getByRole("button", { name: "Close navigation menu" }).waitFor();
  await page.keyboard.press("Escape");
  await menu.waitFor();
  await menu.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Close navigation menu" }).waitFor();
  await page.keyboard.press("Escape");
  const languages = page.locator(
    "select[aria-label='Choose website language']",
  );
  await languages.selectOption("es");
  await page.waitForFunction(() => document.documentElement.lang === "es");
  await page.locator("header select").first().selectOption("en");
  await page.waitForFunction(() => document.documentElement.lang === "en");
  assert(
    await page.locator('a[href^="https://demo.kingasterisk.com"]').count(),
  );
  await page.locator("footer").waitFor({ state: "attached" });
  if (first) {
    await page.goto(origin + first);
    await page.locator(".reading h1").waitFor();
    assert(
      await page
        .locator(".reading .prose")
        .innerText()
        .then((s) => s.length > 150),
    );
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 2 });
    assert(await page.evaluate(() => visualViewport.scale >= 1.9));
    await cdp.send("Emulation.setPageScaleFactor", { pageScaleFactor: 1 });
    await page.screenshot({ path: ".local/legacy-phone.png" });
    if (embed) {
      await page.goto(origin + embed);
      assert.equal(await page.locator(".reading iframe").count(), 0);
      const button = page.locator("[data-youtube]").first();
      const source = await button.getAttribute("data-youtube");
      await page.route("https://www.youtube-nocookie.com/**", (r) => r.abort());
      await button.tap();
      assert(
        (
          await page.locator(".reading iframe").first().getAttribute("src")
        ).includes(source),
      );
    }
  }
  await page.goto(origin + "/brochure/");
  const pdf = page.locator('a[download][href$=".pdf" i]').first();
  await pdf.waitFor({ state: "attached" });
  const download = await read(await pdf.getAttribute("href"), {
    headers: { range: "bytes=0-99" },
  });
  assert.equal(download.status, 206);
  assert.match(download.headers.get("content-type"), /application\/pdf/);
  const client = await page.context().newCDPSession(page);
  await client.send("Network.enable");
  await client.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: 200000,
    uploadThroughput: 90000,
  });
  await page.route("http://127.0.0.1:4578/king-public/**", (r) => r.abort());
  await page.route("https://kingasterisk.com/**", (r) => r.abort());
  // The static archive also ships same-origin WebP covers. Exercise the
  // missing-image state regardless of which storage backend supplied them.
  await page.route(origin + "/images/kingasterisk/{blog-*,archive-post-*}", (route) => route.abort());
  await page.goto(origin + "/blog/", {
    waitUntil: "domcontentloaded",
    timeout: 45000,
  });
  await page.locator("#blog-search").fill("vicidial", { timeout: 30000 });
  await page.locator(".story a").first().waitFor();
  await page.locator(".story-cover span").first().waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Touch, menu keyboard and Escape, language, demo, footer, zoom, click-to-load embed",
    !!embed,
    "PDF and slow archive missing-image fallback OK",
  );
} finally {
  await browser.close();
}
