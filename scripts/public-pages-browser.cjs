// Optional Chrome regression checks with Playwright on NODE_PATH and Vite running.
const { chromium } = require("playwright");
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const origin = process.env.PUBLIC_ORIGIN || "http://127.0.0.1:5173";
let browser;
before(async () => { browser = await chromium.launch({channel:"chrome"}); });
after(async () => browser?.close());

async function open(t, width, path) {
  const phone = width < 600;
  const page = await browser.newPage({
    viewport: {width, height:phone ? 844 : 920}, hasTouch:phone, reducedMotion:"reduce",
  });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.url().startsWith(origin) && r.status() >= 400) errors.push(r.status()); });
  t.after(async () => { await page.close(); assert.deepEqual(errors, []); });
  page.setDefaultTimeout(7500);
  await page.goto(origin + path, {waitUntil:"domcontentloaded"});
  await page.locator(".public-pages").waitFor();
  await page.evaluate(() => document.fonts.ready);
  return page;
}

for (const width of [1440,390]) {
  test("Portfolio filters, previews, comparison and native modal at " + width, async t => {
    const p = await open(t,width,"/portfolios/");
    const phone = width < 600;
    const hit = selector => phone ? p.locator(selector).tap() : p.locator(selector).click();
    const filters = p.locator(".work-filters button");
    const rows = p.locator(".work-row");
    const screens = p.locator(".work-preview button.work-image img:last-of-type");
    assert.equal(await filters.count(),9);
    const links = await rows.locator("a").evaluateAll(as => as.map(a=>a.getAttribute("href")));
    assert.equal(new Set(links).size,23);
    assert.ok(links[20].includes("/portfolio-website/"));
    for (const [i,n] of [23,15,1,1,1,1,2,1,1].entries()) {
      const filter = filters.nth(i);
      if (phone) await filter.tap(); else await filter.press("Enter");
      assert.equal(await rows.count(),n);
      assert.equal(await filter.getAttribute("aria-pressed"),"true");
      assert.equal(await rows.first().locator("button").getAttribute("aria-pressed"),"true");
      assert.equal(await p.locator(".work-preview a").getAttribute("href"),await rows.first().locator("a").getAttribute("href"));
      assert.equal(await p.locator(".compare-trigger").count(),i < 2 ? 1 : 0);
      assert.match(await p.locator(".work-index [role=status]").innerText(),new RegExp("^"+n+" project","i"));
    }
    await filters.nth(1).click();
    if (!phone) {
      await rows.nth(2).locator("button").press("Enter");
      await rows.nth(4).hover();
      await p.waitForTimeout(220);
      assert.equal(await p.locator(".work-preview a").getAttribute("href"),links[4]);
      await p.mouse.move(5,5);
      assert.equal(await p.locator(".work-preview a").getAttribute("href"),links[2]);
      await rows.nth(3).locator("button").focus();
      await p.keyboard.press("Tab");
      await p.keyboard.press("Tab");
      assert.equal(await p.locator(".work-preview a").getAttribute("href"),links[4]);
    }
    await rows.evaluateAll(items => [12,8,1,5,7,2].forEach(i=>items[i].querySelector("button").click()));
    await p.waitForFunction(()=>document.querySelector(".work-preview button.work-image img:last-of-type")?.src.endsWith("theme-3.png"));
    await screens.evaluate(img=>img.decode());
    await hit(".compare-trigger");
    assert.equal(await p.locator("dialog[open]").count(),0);
    const a = p.getByLabel("Theme A",{exact:true}), b = p.getByLabel("Theme B",{exact:true});
    assert.equal(await a.locator("option").count(),14);
    assert.notEqual(await b.inputValue(),await a.inputValue());
    await a.selectOption(links[12]);
    await b.selectOption(links[14]);
    assert.equal(await b.locator('option[value="'+links[12]+'"]').count(),0);
    const slider = p.getByLabel("Theme divider");
    if (phone) {
      assert.equal(await slider.isVisible(),false);
      for (const i of [0,1]) {
        await p.locator(".pair-buttons button").nth(i).tap();
        assert.equal(await p.locator(".split-view").getAttribute("data-side"),String(i));
      }
    } else {
      await slider.press("ArrowRight");
      assert.equal(await slider.inputValue(),"51");
      await slider.scrollIntoViewIfNeeded();
      const box=await slider.boundingBox();
      await p.mouse.move(box.x+box.width*.51,box.y+box.height/2);
      await p.mouse.down();
      await p.mouse.move(box.x+box.width*.78,box.y+box.height/2,{steps:8});
      await p.mouse.up();
      assert.ok(Number(await slider.inputValue())>70);
      await hit(".reset-split");
      assert.equal(await slider.inputValue(),"50");
    }
    await p.getByText("Exit comparison").click();
    await hit(".work-preview .work-steps button:last-child");
    assert.equal(await p.locator(".work-preview a").getAttribute("href"), links[3]);
    const enlarge = p.locator(".work-preview button.work-image");
    await enlarge.scrollIntoViewIfNeeded();
    const y = await p.evaluate(()=>scrollY);
    await hit(".work-preview button.work-image");
    await hit("dialog .work-steps button:last-child");
    assert.equal(await p.locator("dialog a.public-link").last().getAttribute("href"),links[4]);
    await hit("dialog .work-steps button:first-child");
    await p.keyboard.press("Escape");
    await p.waitForFunction(()=>document.activeElement===document.querySelector(".work-preview button.work-image"));
    assert.ok(Math.abs(await p.evaluate(()=>scrollY)-y)<3);
    await enlarge.click();
    await p.getByLabel("Close preview").click();
    assert.equal(await p.locator("dialog[open]").count(),0);
  });

  test("Archive navigation, history, multiword search and clearing at " + width, async t => {
    const p = await open(t,width,"/blog/");
    const articles = p.locator("#articles article");
    assert.equal(await articles.count(),6);
    assert.equal(await p.locator(".front-stories").count(),1);
    await p.locator(".archive-pages [rel=next]").click();
    await p.waitForURL("**/blog/page/2/");
    await p.locator(".archive-stories").waitFor();
    await p.reload({waitUntil:"domcontentloaded"});
    await p.locator(".month-line").first().waitFor();
    assert.equal(await articles.count(),6);
    await p.goto(origin+"/blog/page/33/",{waitUntil:"domcontentloaded"});
    const input = p.locator("#blog-search");
    await input.waitFor();
    const start = await p.evaluate(()=>history.length);
    await input.pressSequentially("VIciDial agent");
    assert.equal(await p.evaluate(()=>history.length),start+1);
    assert.ok(await input.evaluate(el=>document.activeElement===el));
    assert.equal(await articles.count(),6);
    for(const text of await articles.allInnerTexts()) { assert.match(text,/vicidial/i); assert.match(text,/agent/i); }
    await p.locator('.archive-pages [aria-label="Next page"]').click();
    assert.match(await p.locator(".edition").innerText(),/Page 2 of/);
    await p.goBack();
    await p.waitForFunction(()=>document.querySelector(".edition p").innerText.includes("Page 1 of"));
    await p.goForward();
    await p.waitForFunction(()=>document.querySelector(".edition p").innerText.includes("Page 2 of"));
    await p.reload({waitUntil:"domcontentloaded"});
    await p.locator(".edition").waitFor();
    assert.match(await p.locator(".edition").innerText(),/Page 2 of/);
    await input.fill("asterisk");
    assert.match(await p.locator(".edition").innerText(),/Page 1 of/);
    await input.fill("zzzzznoresults");
    await p.getByText("No articles found").waitFor();
    await p.locator(".archive-empty button").click();
    assert.match(await p.locator(".edition").innerText(),/193–198 of 394/);
    assert.equal(await input.inputValue(),"");
    await p.locator('.archive-pages [aria-label="Page 66"]').click();
    await p.waitForURL("**/blog/page/66/");
    await p.getByText(/391–394 of 394/).waitFor();
    assert.equal(await articles.count(),4);
    assert.equal(await p.locator(".archive-pages [rel=next]").count(),0);
  });

  test("Inquiry validation, encoded links and opt-in map at " + width, async t => {
    const p = await open(t,width,"/contact/");
    const submit = p.locator('#inquiry button[type="submit"]');
    const frame = p.locator(".visit-map iframe");
    assert.equal(await frame.count(),0);
    assert.equal(await p.locator(".reach-us a").count(),4);
    await submit.click();
    assert.equal(await p.locator("#inquiry [role=alert]").count(),3);
    assert.equal(await p.evaluate(()=>document.activeElement.name),"name");
    const name = p.locator("#callback-name"), email = p.locator("#callback-email"), phone = p.locator("#callback-phone");
    await name.fill("Test & QA");
    await email.fill("bad");
    await phone.fill("bad");
    await submit.click();
    assert.equal(await p.locator("#inquiry [role=alert]").count(),2);
    assert.ok(await name.inputValue()==="Test & QA");
    await email.fill("test+qa@example.com");
    await phone.fill("+1 202 555 0102");
    const msg = "A & B? #4 = 50%\nગુજરાતી";
    await p.locator("#inquiry textarea").fill(msg);
    await submit.click();
    assert.equal(await p.locator(".phone-trace .trace-on").count(),2);
    const links = await p.locator(".draft-ready a").evaluateAll(as=>as.map(a=>a.getAttribute("href")));
    const mail = new URL(links[0]), wa = new URL(links[1]);
    assert.ok(mail.protocol==="mailto:" && mail.pathname==="king@kingasterisk.com");
    assert.ok(wa.origin+wa.pathname==="https://wa.me/17864142610");
    assert.ok(mail.searchParams.get("body").endsWith(msg));
    assert.ok(wa.searchParams.get("text").endsWith(mail.searchParams.get("body")));
    const send = p.getByRole("button", {name:"Send inquiry directly"});
    await p.route("**/api/v1/inquiries", route => route.fulfill({contentType:"text/html", body:"<html></html>"}), {times:1});
    await send.click();
    await p.getByText(/Delivery could not be confirmed/).waitFor();
    await p.route("**/api/v1/inquiries", route => {
      assert.equal(route.request().postDataJSON().source, "/contact/");
      return route.fulfill({json:{status:"received"}});
    });
    await send.click();
    await p.getByText("Inquiry received. Thank you.").waitFor();
    await name.fill("Edited");
    assert.equal(await p.locator(".draft-ready a").count(),0);
    assert.equal(await frame.count(),0);
    await p.route("https://www.google.com/maps/**",route=>route.fulfill({contentType:"text/html",body:""}));
    await p.getByText("Load office map").click();
    assert.match(await frame.getAttribute("src"),/^https:\/\/www.google.com\/maps\/embed/);
  });
}
