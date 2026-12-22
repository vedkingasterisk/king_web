// Optional local browser suite. Start Vite and make Playwright available on NODE_PATH.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { test, before, after } = require("node:test");
const { readFileSync } = require("node:fs");
const origin = process.env.SERVICES_ORIGIN || "http://127.0.0.1:5173";
const slugs = ["", ...Array.from(readFileSync("src/data/serviceRoutes.ts", "utf8")
  .matchAll(/slug: "([^"]+)"/g), match => match[1])];

let browser;
before(async () => { browser = await chromium.launch({ channel: "chrome" }); });
after(async () => browser?.close());

async function checkDemo(root, slug) {
  const click = name => root.getByRole("button", {name, exact:true}).click();
  const check = async text => assert.ok((await root.innerText()).includes(text), text);
  const next = () => root.locator(".sample-next").click();
  const sequence = async states => {
    for (const text of states) { await next(); await check(text); }
  };
  switch (slug) {
    case "":
      for (const [label, count] of [["Dialing",7],["Contact center",4],["Telephony",4],["All services",15]]) {
        const filter = root.getByRole("button", {name:label, exact:true});
        await filter.press("Enter");
        assert.ok(await filter.evaluate(node => node === document.activeElement));
        assert.equal(await root.locator("#service-list a").count(),count);
        await check(count + " services");
      }
      break;
    case "call-center-dialer":
      await sequence(["Mira waiting","Connected to Mira","Address change logged","Idle"]);
      break;
    case "auto-dialer":
      await click("Run automatically");
      await root.locator(".sample-readout").getByText("Dialing", {exact:true}).waitFor();
      await click("Pause list");
      await sequence(["Connected","Completed"]);
      await click("Preview");
      await click("Auto");
      assert.equal(await root.locator(".sample-readout dd").first().innerText(),"Ready");
      for (let i=0;i<9;i++) await next();
      await sequence(["Start list"]);
      break;
    case "power-dialer":
      await sequence(["Current lead · Leon","Current lead · June","Queue cleared","Current lead · Mira"]);
      break;
    case "preview-dialer":
      await click("Review");
      await check("Reviewed · Ready for your decision.");
      if (await root.locator(".record-tabs").isVisible()) {
        await check("two-bedroom flat");
        await click("History");
        await check("Viewed a studio");
      }
      await click("Skip record");
      await check("Skipped");
      await sequence(["Waiting for your decision","Mira requests a viewing"]);
      break;
    case "predictive-dialer":
      await root.locator("input").press("End");
      await check("Planned attempts · 6");
      await sequence(["Agent 1 connected","Planned attempts · 3"]);
      await root.locator("input").press("Home");
      await check("Campaign paused");
      break;
    case "progressive-dialer":
      await sequence(["Assigned to agent 1","Assigned to agent 2","Assigned to agent 3","Waiting"]);
      break;
    case "crm-dialer":
      await click("Answer call");
      await root.locator("textarea").fill("Saturday sample");
      await root.locator("select").selectOption({label:"Viewing booked"});
      await click("End call and save");
      assert.match(await root.locator(".sample ol").innerText(),/Viewing booked · Saturday sample/);
      await next();
      assert.doesNotMatch(await root.locator(".sample ol").innerText(),/Saturday sample/);
      break;
    case "asterisk-development":
      if (await root.getByLabel("Jump to stage").isVisible()) {
        await root.getByLabel("Jump to stage").selectOption("2");
      } else {
        await click("3. IVR");
      }
      await check("caller chooses repairs");
      await root.locator(".demo-stage svg g").last().click();
      await check("technician at extension 204");
      break;
    case "pbx-solution":
      for (const [index,ext] of ["201","202","203","204"].entries()) {
        await root.locator(".path-options button").nth(index).click();
        await check("extension " + ext);
      }
      break;
    case "multi-language-dialer":
      for(const [locale,screen] of [[3,1],[4,2],[5,3],[6,4],[7,6],[8,7],[12,8],[2,5]]) {
        await root.locator("select").selectOption(String(locale));
        assert.equal(await root.locator("#screens .screen-frame img").getAttribute("src"),
          "/images/services/multi-language-dialer-"+screen+".png");
      }
      await check("Ficha del cliente");
      await root.locator("select").selectOption("1");
      await check("Répondre");
      await root.locator("#screens .screen-options button").first().click();
      assert.equal(await root.locator("select").inputValue(),"3");
      assert.equal(await root.evaluate(el=>el.ownerDocument.documentElement.lang),"en");
      break;
    case "avatar-dialer":
      await click("Product information");
      await check("garden suite");
      await click("Wrap-up");
      await check("after our call");
      break;
    case "ivr-solution":
      await click("2");
      await check("support queue");
      await root.locator('#ivr-keypad [aria-pressed=true]').press("9");
      await check("no option for 9");
      await click("Reset keypad");
      await check("Waiting for a keypad choice");
      break;
    case "voice-broadcasting-software":
      await sequence(["Dialing","No answer","Delivered on retry","Queued"]);
      break;
    case "cluster-dialer-setup":
      assert.equal(await root.locator(".servers > div").count(),4);
      await click("Heavy load");
      await check("54 calls");
      await click("Interruption");
      await check("Offline");
      await click("Recovery");
      await check("health check");
      break;
    case "custom-vicidial":
      await click("Explore real-time reports");
      await check("5 / 6");
      await click("Admin interface");
      await click("Explore campaign management");
      await check("6 / 6");
      break;
    default: assert.fail(slug);
  }
}

for (const width of [1440,390]) for (const slug of slugs) {
  test(`${slug || "directory"} at ${width}px`, async t => {
    const page = await browser.newPage({viewport:{width,height:900},reducedMotion:"reduce",hasTouch:width<640});
    t.after(() => page.close());
    page.setDefaultTimeout(4500);
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("response",r=>{if(r.url().startsWith(origin) && r.status()>=400) errors.push(r.url());});
    await page.route("https://www.youtube-nocookie.com/**",r=>r.fulfill({body:"",contentType:"text/html"}));
    await page.goto(origin + "/services/" + (slug ? slug + "/" : ""),{waitUntil:"domcontentloaded"});
    const root=page.locator(".services");
    await root.waitFor();
    const canonical = page.locator('link[rel="canonical"]');
    assert.equal(await canonical.getAttribute("href"), "https://kingasterisk.com" + new URL(page.url()).pathname);
    if (slug) {
      const jump = root.locator('[aria-controls="jump-list"]');
      await jump.press("Enter");
      assert.equal(await jump.getAttribute("aria-expanded"), "true");
      await page.keyboard.press("Escape");
      assert.ok(await jump.evaluate(e => e.matches(":focus-visible")));
      await jump.press("Enter");
      const first = root.locator("#jump-list a").first();
      const id = await first.getAttribute("href");
      await first.click();
      await page.waitForURL(url => url.hash === id);
      assert.equal(await jump.getAttribute("aria-expanded"), "false");
    }
    await checkDemo(root,slug);
    const expandedDemo = {
      "asterisk-development": ".dial-plan", "pbx-solution": ".switchboard",
      "ivr-solution": ".ivr-result", "cluster-dialer-setup": ".topology",
    }[slug];
    if (expandedDemo) {
      const hero = root.locator("#top");
      const status = hero.locator("[role=status]");
      const selection = await status.innerText();
      await hero.getByRole("button", {name:"Expand demo"}).click();
      assert.ok(await hero.locator(expandedDemo).isVisible());
      assert.equal(await status.innerText(),selection);
      await checkDemo(root,slug);
      await hero.getByRole("button", {name:"Compact demo"}).click();
      assert.equal(await status.innerText(),selection);
    }
    if (await root.locator(".dial-lab").count()) {
      const group = root.getByRole("group", {name:"Dialing method"});
      for (const [mode, selector] of Object.entries({
        Power:".station", Preview:".dossier", Predictive:".pacing", Progressive:".assignments", Auto:".queue-board",
      })) {
        const control = group.getByRole("button", {name:mode,exact:true});
        if (width < 640) await control.tap();
        else await control.press("Enter");
        assert.ok(await root.locator(selector).isVisible());
        assert.equal(await control.getAttribute("aria-pressed"),"true");
        assert.ok(await root.evaluate(el => el.scrollWidth <= innerWidth + 1), mode);
      }
      assert.equal(await root.locator(".queue-board dd").first().innerText(),"Ready");
    }
    for (const summary of await root.locator("#questions summary").all()) {
      await summary.click();
      assert.ok(await summary.evaluate(e=>e.parentNode.open));
    }
    if (await root.locator("#screens").count()) {
      const first=root.locator("#screens .screen-options button").first();
      if (slug === "custom-vicidial" && width > 960) {
        await root.locator("#capabilities").scrollIntoViewIfNeeded();
        assert.match(await root.locator("#screens figcaption").innerText(), /6 \/ 6/);
      }
      await first.click();
      await first.press("ArrowRight");
      assert.equal(await root.locator("#screens .screen-options button").nth(1).getAttribute("aria-pressed"),"true");
      const enlarge=root.locator("#screens [aria-haspopup=dialog]");
      await enlarge.click();
      const dialog=root.locator("dialog[open]");
      await dialog.waitFor();
      await page.keyboard.press("ArrowRight");
      await dialog.locator("img").evaluate(img=>img.decode());
      await page.keyboard.press("Escape");
      await dialog.waitFor({state:"hidden"});
      assert.ok(await enlarge.evaluate(e=>e===document.activeElement));
    }
    if (await root.locator("#video").count()) {
      assert.equal(await root.locator("iframe").count(),0);
      await root.locator("[data-video-frame] button").click();
      const frame=root.locator("iframe");
      assert.ok(await frame.evaluate(el=>el.allowFullscreen));
      const link=new URL(await root.locator("#video a").getAttribute("href"));
      const url=new URL(await frame.getAttribute("src"));
      assert.equal(url.pathname,"/embed/"+link.searchParams.get("v"));
      if(slug==="multi-language-dialer") assert.equal(url.searchParams.get("start"),"15");
    }
    const examples = root.locator(".service-examples");
    assert.equal(await examples.evaluate(el=>el.open),slug==="ivr-solution");
    if (slug==="ivr-solution") {
      await examples.locator("summary").click();
      assert.equal(await examples.evaluate(el=>el.open),false);
    }
    await examples.locator("summary").click();
    const image = examples.locator("figure img");
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(img=>img.decode());
    assert.deepEqual(errors,[]);
  });
}
