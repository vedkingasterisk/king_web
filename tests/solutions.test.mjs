import assert from "node:assert/strict";
import {access,readFile} from "node:fs/promises";
import {after,test} from "node:test";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {createServer} from "vite";

const vite=await createServer({server:{middlewareMode:true,ws:false,hmr:false,watch:null},optimizeDeps:{noDiscovery:true}});
after(()=>vite.close());
const load=name=>vite.ssrLoadModule("/src/data/"+name+".ts");
const {getSolutionPage,solutionHref,SOLUTIONS_INDEX,SOLUTION_PAGES}=await load("solutionRoutes");
const {solutionMedia}=await load("solutionMedia");
const {SOLUTIONS_NAV}=await load("siteData");
const {rateCall,rankRoutes,suggestions,reviewedNote,transcript}=await load("solutionExamples");
const {default:SolutionsPage}=await vite.ssrLoadModule("/src/components/SolutionsPage.tsx");

test("Solutions navigation links match the registry",()=>{
  assert.equal(SOLUTION_PAGES.length,7);
  assert.deepEqual(SOLUTIONS_NAV.map(item=>item.href),SOLUTION_PAGES.map(page=>solutionHref(page.slug)));
  assert.equal(getSolutionPage("/solutions/unknown/"),undefined);
  assert.equal(new Set([SOLUTIONS_INDEX,...SOLUTION_PAGES].map(p=>p.description)).size,8);
});
for(const page of [SOLUTIONS_INDEX,...SOLUTION_PAGES]){
  const url=solutionHref(page.slug);
  test(url+" resolves, has its own metadata, ordered sections and original assets",async()=>{
    for(const path of [url,url.slice(0,-1),url+"index.html"]) assert.equal(getSolutionPage(path),page);
    const html=await readFile("dist"+url+"index.html","utf8");
    assert.ok(html.includes('rel="canonical" href="https://kingasterisk.com'+url+'"'));
    assert.equal(html.match(/name="description"\s+content="([^"]+)"/)[1],page.description);
    const output=renderToStaticMarkup(createElement(SolutionsPage,{page}));
    assert.equal(output.match(/<h1\b/g).length,1);
    assert.doesNotMatch(output,/<iframe|<form|src="undefined"/);
    assert.match(output,/href="\/#submit-request"/);
    assert.match(output,/href="\/contact\/"/);
    const ids=Array.from(output.matchAll(/ id="([^"]+)"/g),m=>m[1]);
    assert.equal(ids.length,new Set(ids).size);
    for(const [,id] of output.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id),id);
    if(page.slug){
      const nav=output.match(/aria-label="Page sections">(.*?)<\/nav>/s)[1];
      const links=Array.from(nav.matchAll(/href="#([^"]+)"/g),m=>m[1]);
      assert.deepEqual(links,ids.filter(id=>links.includes(id)));
      assert.ok(links.includes("try"));
    }else for(const detail of SOLUTION_PAGES) assert.ok(output.includes(solutionHref(detail.slug)));
    if (page.slug === "ai-integration") {
      assert.match(output, /id="ai-in-action".*?<h1 .*?class="notes-title".*?id="try"/s);
    }
    const m=solutionMedia[page.slug||"index"];
    if (m.video) {
      assert.ok(output.includes("/images/youtube/"+m.video+".jpg"));
      await access("dist/images/youtube/"+m.video+".jpg");
    }
    for(const file of [m.hero,m.directoryImage,...m.photos??[],...m.gallery?.map(s=>s.src)??[]].filter(Boolean)) await access("dist"+file);
    if(page.slug==="custom-product-development"){
      assert.equal(m.gallery.length,6);
      for(const screen of m.gallery) assert.ok(output.includes(screen.label));
    }else if(m.gallery){
      const browser=page.slug==="browser-based-mobile-dialer";
      const billing=page.slug==="voip-billing-software";
      assert.equal(m.gallery.length,browser?7:billing?10:9);
      if (billing) {
        for(const screen of m.gallery) assert.ok(output.includes(screen.label));
      } else {
        assert.equal(m.video,browser?"_weiraZ9wz8":"Fxuxg5xk6k8");
        assert.ok(output.includes("watch?v="+m.video));
      }
      for(const [index,screen] of m.gallery.entries())assert.equal(screen.src,"/images/kingasterisk/solution-"+page.slug+"-screen-"+(index+1)+".webp");
    }
  });
}
test("Carrier ranking excludes unavailable routes and never mutates row order",()=>{
  for(const [area,policy,order] of [["North","Lowest rate","BCA"],["North","Preferred carrier","ABC"],["South","Lowest rate","CAB"],["South","Preferred carrier","BCA"]]){
    for(let mask=0;mask<8;mask++){
      const offline=["A","B","C"].filter((_,i)=>mask&(1<<i));
      assert.equal(rankRoutes(area,policy,offline).map(r=>r.id).join(""),[...order].filter(x=>!offline.includes(x)).join(""));
    }
  }
});
test("Both increments rate boundaries once, round half up and reject invalid input",()=>{
  for(const [s,full,six] of [[0,0,0],[1,60,60],[59,60,60],[60,60,60],[61,120,66],[66,120,66],[67,120,72],[120,120,120]]){
    for(const [rule,billed] of [["60/60",full],["60/6",six]]){
      const b=rateCall(String(s),"0.10",true,rule);
      assert.equal(b.billed,billed);
      assert.equal(b.cents,billed/6);
      assert.equal(b.adjustment,billed-s);
      assert.equal(rateCall(String(s),"0.10",false,rule).cents,0);
    }
  }
  assert.equal(rateCall("61","0.05",true,"60/6").cents,6);
  assert.equal(rateCall("60",".005",true,"60/60").cents,1);
  assert.equal(rateCall("60","0",true,"60/6").cents,0);
  for(const value of ["","-1","bad","1.5","86401","1e3"])assert.ok(rateCall(value,".1",true,"60/6").error);
  for(const value of ["","-1","NaN",".12345","1001","1e2"])assert.ok(rateCall("61",value,true,"60/60").error);
});
test("Reviewed notes include only retained edits and map to the supplied sources",()=>{
  assert.deepEqual(suggestions.map(n=>transcript[n.source][0]),["00:04","00:09","00:14"]);
  const original=reviewedNote(suggestions);
  const edited=[{...suggestions[0],text:"  Revised summary "},{...suggestions[2],text:"  "}];
  assert.equal(reviewedNote(edited),"Summary — Revised summary");
  assert.equal(reviewedNote([]),"");
  assert.equal(reviewedNote(suggestions),original);
});
