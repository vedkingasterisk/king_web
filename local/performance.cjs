const { chromium } = require("playwright"),
  fs = require("fs");
(async () => {
  const browser = await chromium.launch({
      channel: process.env.BROWSER_CHANNEL || "chrome",
    }),
    results = [];
  for (const width of process.argv[2] === "before"
    ? [390, 1440]
    : [360, 390, 768, 1024, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
      hasTouch: width <= 768,
    });
    page.on("response", (r) => {
      if (r.status() >= 400)
        console.error("HTTP", r.status(), new URL(r.url()).pathname);
    });
    page.on("console", (m) => {
      if (m.type() === "error") console.error(m.text().slice(0, 170));
    });
    page.on("pageerror", (e) => console.error(e.message));
    await page.addInitScript(() => {
      window.metrics = { cls: 0, lcp: 0 };
      for (const type of ["largest-contentful-paint", "layout-shift"])
        new PerformanceObserver((l) =>
          l.getEntries().forEach((e) => {
            if (e.value && !e.hadRecentInput) metrics.cls += e.value;
            else if (e.element) metrics.lcp = e.startTime;
          }),
        ).observe({ type, buffered: true });
    });
    for (const path of [
      "/",
      "/blog/",
      "/services/auto-dialer/",
      "/solutions/",
      "/portfolios/",
      "/contact/",
      "/career/",
      "/",
    ]) {
      await page.goto("http://127.0.0.1:4178" + path, {
        waitUntil: "domcontentloaded",
      });
      await page.waitForTimeout(path === "/" ? 2850 : 880);
      results.push([
        path,
        width,
        await page.evaluate(() => {
          let list = performance.getEntriesByType("resource");
          return {
            ...window.metrics,
            bytes: list.reduce((a, b) => a + b.transferSize, 0),
            media: list.filter((e) => /images|videos|king-public/.test(e.name))
              .length,
            overflow: document.body.scrollWidth > innerWidth,
          };
        }),
      ]);
      if (path === "/blog/") {
        const box = page.locator("#blog-search");
        const before = Date.now();
        await box.fill("vicidial");
        await page.evaluate(
          () =>
            new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(() => r(1))),
            ),
        );
        results.at(-1)[2].inputMs = Date.now() - before;
        await box.fill("");
      }
      await page.screenshot({
        path:
          ".local/" +
          process.argv[2] +
          width +
          path.replaceAll("/", "_") +
          ".png",
      });
    }
    await page.close();
    fs.writeFileSync(
      ".local/" + process.argv[2] + ".json",
      JSON.stringify(results),
    );
  }
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
