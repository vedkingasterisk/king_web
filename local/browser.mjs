import { chromium } from "playwright";
import assert from "node:assert/strict";
export async function verify({ origin, pass, clients, link, pool }) {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 950 },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.setDefaultTimeout(9000);
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.on("dialog", (d) => d.accept());
  const button = (name) =>
    page.getByRole("button", { name: new RegExp("^" + name + "$", "i") });
  const goto = (path) =>
    page.goto(origin + path, { waitUntil: "domcontentloaded" });
  async function login(role) {
    await goto("/seo/");
    await page.getByLabel("Work email").fill(role + "@example.test");
    await page.getByLabel("Password", { exact: true }).fill(pass);
    await button("Sign in").click();
    await page.getByText("Editorial overview").waitFor();
  }
  try {
    await login("editor");
    assert.equal((await page.request.get(origin + link)).status(), 410);
    await page.screenshot({ path: ".local/studio.png" });
    await goto("/seo/media/");
    await page
      .getByLabel("Alternative text")
      .fill("Fixture by editorial staff");
    await page
      .locator("input[type=file]")
      .setInputFiles("public/images/kingasterisk/king-logo-with-out-bg.webp");
    await page.getByText(/Uploaded. Processing/).waitFor();
    await page
      .getByText("Fixture by editorial staff", { exact: false })
      .first()
      .waitFor();
    await goto("/seo/write/");
    await page
      .getByLabel("Article title")
      .fill("Browser fixture with formatting");
    await page.locator(".tiptap").click();
    await button("Bold").click();
    await button("Color").click();
    await button("Highlight").click();
    await page.keyboard.type(
      "KingAsterisk verifies the local editorial experience with a structured document.",
    );
    await button("Theme").click();
    await page.locator(".inspector select").first().selectOption("Case Study");
    await page.keyboard.press("Control+s");
    await page
      .getByText(/Saved /)
      .first()
      .waitFor();
    await page.screenshot({ path: ".local/writer.png" });
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.locator(".tiptap strong").waitFor();
    await page.locator(".tiptap mark").waitFor();
    assert(await page.locator(".tiptap span[style]").count());
    await button("Preview").click();
    await page.frameLocator("iframe").locator("article.Case").waitFor();
    await button("Close preview").click();
    await button("submit").click();
    await page.getByText(/review · v/i).waitFor();
    assert.equal((await page.request.get(origin + "/admin/")).status(), 403);
    await button("Sign out").click();
    await login("publisher");
    await goto("/seo/posts/");
    await page
      .getByRole("link", { name: "Browser fixture with formatting" })
      .click();
    await button("approve").click();
    await button("publish").click();
    await page.getByText("View live").waitFor();
    await goto("/blog/browser-fixture-with-formatting/");
    await page.locator(".reading strong").last().waitFor();
    assert.equal(await page.locator("h1").count(), 1);
    await page.waitForTimeout(1800);
    await page.screenshot({ path: ".local/reader.png" });
    await goto("/blog/?q=browser+fixture");
    await page.getByText("Browser fixture with formatting").first().waitFor();
    await goto("/blog/page/67/");
    await page.locator(".story").first().waitFor();
    assert.equal(await page.locator(".story").count(), 1);
    console.log(
      "Editor, Publisher, rich text, typed theme, preview, raw and browser article, archive and search OK",
    );
    if (process.argv.includes("--admin"))
      await (
        await import("./admin-browser.mjs")
      ).verifyAdmin({ page, clients, button, login, goto, pool, origin });
    assert.deepEqual(errors, []);
  } catch (e) {
    await page.screenshot({ path: ".local/error.png" });
    console.log((await page.locator("body").innerText()).slice(0, 850));
    throw e;
  } finally {
    await browser.close();
  }
}
