// Optional local Chrome run with Playwright available on NODE_PATH and Vite running.
const {chromium}=require("playwright");
const {test,before,after}=require("node:test");
const assert=require("node:assert/strict");
const origin=process.env.SOLUTIONS_ORIGIN || "http://127.0.0.1:5173";
const routes=["","browser-based-mobile-dialer","voip-development","crm-development","custom-product-development","route-grid","voip-billing-software","ai-integration"];
const urls=routes.map(slug=>"/solutions/"+(slug?slug+"/":""));
let browser;
before(async()=>{browser=await chromium.launch({channel:"chrome"});});
after(async()=>browser?.close());

for(const width of [1440,390]) for(const [index,url] of urls.entries()){
  test(url+" at "+width,async t=>{
    const phone=width<600;
    const page=await browser.newPage({viewport:{width,height:phone?844:900},hasTouch:phone,reducedMotion:"reduce"});
    t.after(()=>page.close());
    page.setDefaultTimeout(5500);
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("response",r=>{if(r.url().startsWith(origin)&&r.status()>=400)errors.push(r.url());});
    await page.route("https://www.youtube-nocookie.com/**",route=>route.fulfill({body:"",contentType:"text/html"}));
    if(index===4||index===7) await page.addInitScript(denied=>{
      Object.defineProperty(navigator,"clipboard",{value:{async writeText(value){
        if(denied) throw new DOMException("Denied","NotAllowedError");
        window.copiedText=value;
      }}});
    },phone);
    await page.goto(origin+url,{waitUntil:"domcontentloaded"});
    const root=page.locator(".solutions");
    const button=name=>root.getByRole("button",{name,exact:true});
    const hit=async name=>phone?button(name).tap():button(name).click();
    const text=async (selector,fragment)=>assert.ok((await root.locator(selector).innerText()).includes(fragment),fragment);
    const verifyCopy=async label=>{
      const field=root.locator(".copy-text textarea");
      await hit("Copy "+label);
      if(phone){
        await text(".copy-text [role=status]","Text selected");
        assert.ok(await field.evaluate(el=>el===document.activeElement && el.selectionStart===0 && el.selectionEnd===el.value.length));
      }else{
        assert.equal(await page.evaluate(()=>window.copiedText),await field.inputValue());
        await text(".copy-text [role=status]","Copied to clipboard");
      }
    };
    const canonical=page.locator('link[rel="canonical"]');
    await root.waitFor();
    assert.equal(await canonical.getAttribute("href"),"https://kingasterisk.com"+url);
    if(!index){
      const tasks=root.locator(".task");
      assert.equal(await tasks.count(),7);
      for(const task of await tasks.all()){
        const item=task.locator("button");
        if(phone)await item.tap();else await item.press("Enter");
        assert.equal(await item.getAttribute("aria-pressed"),"true");
        assert.equal(await root.locator(".task-preview a").getAttribute("href"),await task.locator("a").getAttribute("href"));
        if(!phone)assert.ok(await item.evaluate(e=>e===document.activeElement));
        if(await root.locator(".mini button").count()){
          const status=root.locator(".mini [role=status]");
          const old=await status.innerText();
          await root.locator(".mini button").click();
          assert.notEqual(await status.innerText(),old);
        }
      }
    }
    if(index===1){
      await hit("Simulate incoming call"); await hit("Desktop");
      await text("#try","Incoming sample call");await hit("Answer call"); await hit("Mute");await hit("Hold call");await hit("Mobile");
      await text("#try","on hold");await hit("Resume call");await text("#try","Microphone muted");await hit("Unmute");await hit("End call");
      await hit("Desktop");await text("#try","call ended");await hit("Start sample call");await hit("End call");await hit("Simulate incoming call");await hit("Decline call");
    }
    if(index===2){
      const stages=root.locator(".signal-path button");
      for(const stage of await stages.all()){await stage.click();assert.equal(await stage.getAttribute("aria-pressed"),"true");}
      await text("#try","negotiated media path");
      await hit("Agents busy");await text("#routing","Overflow queue");await hit("After hours");await text("#routing","voicemail");await hit("Business hours");
      await hit("Optimization and maintenance");await text("#process","Review performance");
      await root.locator("#process summary").click();await root.locator("#process img").evaluate(img=>img.decode());
    }
    if(index===3){
      for(const [label,field] of [["Simulate incoming call","Demo account"],["Log sample call","Incoming call logged"],["Create follow-up","Call back"]]){
        await hit(label);await text(".record [data-changed=true]",field);
      }
      await hit("Reset sample");await text(".record","No record open");
      await hit("Vtiger CRM");await text("#platforms","Link Vtiger");await hit("SuiteCRM");
    }
    if(index===1||index===3||index===4||index===6){
      const choices=root.locator(".filmstrip button");
      const count=index===1?7:index===4?6:index===6?10:9;
      assert.equal(await choices.count(),count);
      for(let i=0;i<count;i++){
        await choices.nth(i).click();
        await text("#screens figcaption",(i+1)+" of "+count);
        await root.locator(".enlarge img").evaluate(img=>img.decode());
      }
      await choices.last().press("Home");
      const enlarge=root.locator(".enlarge");
      await enlarge.click();
      const dialog=root.locator("dialog[open]");
      await dialog.waitFor();
      await page.keyboard.press("ArrowRight");
      await text("dialog","2 of "+count);
      await page.keyboard.press("Escape");await dialog.waitFor({state:"hidden"});
      assert.ok(await enlarge.evaluate(e=>e===document.activeElement));
      await hit("Previous screenshot");await hit("Next screenshot");
      if(phone){
        await enlarge.evaluate(e=>e.scrollIntoView({block:"center"}));
        const box=await enlarge.boundingBox();
        const cdp=await page.context().newCDPSession(page);
        for(const x of [300,235,180,90])await cdp.send("Input.dispatchTouchEvent",{type:x===300?"touchStart":"touchMove",touchPoints:[{x,y:box.y+60}]});
        await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
        await text("#screens figcaption","3 of "+count);
      }
      assert.equal(await root.locator("iframe").count(),0);
    }
    if(index===1||index===3){
      await root.locator("[data-video-frame] button").click();
      const video=root.locator("iframe");
      assert.ok((await video.getAttribute("src")).includes(index===1?"_weiraZ9wz8":"Fxuxg5xk6k8"));
      assert.ok(await video.evaluate(e=>e.allowFullscreen));
    }
    if(index===4){
      for(const [name,slug] of [["Voice Messaging Solutions","voice-broadcasting-software"],["PBX","pbx-solution"],["Contact Center Software","call-center-dialer"]]){
        await hit(name);assert.equal(await root.locator(".document a").getAttribute("href"),"/services/"+slug+"/");
      }
      await root.getByLabel("Reporting").check();
      const brief=root.getByLabel("Brief",{exact:true});
      assert.match(await brief.inputValue(),/Priorities — Reporting/);
      await verifyCopy("brief");await hit("Reset brief");assert.match(await brief.inputValue(),/To be discussed/);
      await hit("Deployment");await text("#process","handover");
    }
    if(index===5){
      const toggle=letter=>root.getByRole("switch",{name:"Carrier "+letter+" availability"}).click();
      const decision=fragment=>text(".route-grid [role=status]",fragment);
      await text(".carrier-options [data-picked=true]","Carrier B");
      await decision("Carrier B");await toggle("B");await decision("North → Carrier C");
      await text(".carrier-options [data-picked=true]","Carrier C");
      await hit("Preferred carrier");await decision("North → Carrier A");
      await toggle("C");await toggle("A");await decision("No eligible route");
      assert.equal(await root.locator(".carrier-map [data-picked=true]").count(),0);
      assert.equal(await root.locator("[data-winner=true]").count(),0);
      await hit("Reset");await hit("South");await decision("South → Carrier C");await hit("Preferred carrier");await decision("South → Carrier B");
      assert.deepEqual(await root.locator("tbody th").allInnerTexts(),["Carrier A","Carrier B","Carrier C"]);
    }
    if(index===6){
      await text(".amount","$0.20");await hit("60/6");await text(".amount","$0.11");
      await text(".bill-comparison [data-selected=true]","$0.11");
      const seconds=root.getByLabel("Answered seconds");
      for(const invalid of ["","-1","a","1.5","86401"]){await seconds.fill(invalid);await text(".amount","whole seconds");}
      await hit("Reset");await root.getByLabel("Connection status").selectOption("Unanswered");await text(".amount","$0.00");
      assert.deepEqual(await root.locator(".bill-comparison strong").allTextContents(),["$0.00","$0.00"]);
      await root.getByLabel("Rate in USD per minute").fill("oops");await text(".amount","Enter a rate");
    }
    if(index===7){
      const dashboard=root.locator(".ai-console");
      const clock=dashboard.locator(".ai-line time");
      await text(".ai-tips","Objection Detected");
      await text(".ai-stats strong","92%");
      await hit("Play demo");
      await page.waitForFunction(()=>document.querySelector(".ai-line time")?.textContent!=="00:01:24");
      await hit("Hold");
      const held=await clock.innerText();
      await hit("Mute");
      assert.equal(await button("Unmute").getAttribute("aria-pressed"),"true");
      await page.waitForTimeout(1100);
      assert.equal(await clock.innerText(),held);
      await hit("Unmute");await hit("Resume");
      await hit("Pause demo");
      await hit("Minimize dashboard");
      assert.equal(await dashboard.locator(".ai-panes").count(),0);
      await hit("Restore dashboard");
      for(const [step,signal,score] of [
        ["Greeting","Call Connected",85],["Customer Need","Need Identified",89],
        ["Objection","Objection Detected",92],["AI Suggestion","Objection Addressed",96],
        ["Close","Next Step Identified",98],
      ]){
        await hit(step);
        await text(".ai-tips",signal);
        await text(".ai-stats strong",score+"%");
        await text(".ai-flow [aria-current=step]",step);
      }
      await hit("Transfer");await hit("Cancel");
      await hit("Transfer");await hit("Support");
      await text(".ai-line","Transferred to Support");
      await hit("Restart demo");await hit("End Call");
      await text(".ai-line","Ended");
      await hit("Restart demo");await text(".ai-chat","Who’s calling?");
      assert.ok(await dashboard.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      for(const [i,time] of ["00:04","00:09","00:14"].entries()){
        const source=root.locator(".source-link").nth(i);
        if(phone)await source.tap();else await source.press("Enter");
        await text("blockquote[data-active=true]",time);
        if(phone)assert.ok(await root.locator(".inline-quote").isVisible());
      }
      await root.getByLabel("Summary",{exact:true}).fill("Reviewed by agent");
      await hit("Remove Task");await hit("Preview reviewed note");
      const preview=await root.getByLabel("Note",{exact:true}).inputValue();
      assert.match(preview,/Reviewed by agent/);assert.doesNotMatch(preview,/this afternoon/);
      await verifyCopy("note");await hit("Edit suggestions");assert.equal(await root.getByLabel("Summary",{exact:true}).inputValue(),"Reviewed by agent");
      await hit("Restore sample");assert.equal(await root.locator(".suggestion").count(),3);
    }
    assert.deepEqual(errors,[]);
  });
}
