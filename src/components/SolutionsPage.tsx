import { Fragment, useEffect, useState, type ComponentType } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { SOLUTION_PAGES, SOLUTIONS_INDEX, solutionHref, type SolutionPageInfo, type SolutionSlug } from "../data/solutionRoutes";
import { solutionMedia } from "../data/solutionMedia";
import { Closing, Contents } from "./SolutionParts";
import { BrowserDialer, VoiceDevelopment, CustomerRecords, CustomProduct } from "./SolutionWorkflows";
import { RouteGrid, Billing, Notes, ExamplePreview } from "./SolutionExamples";
import "../solutions.css";

const pages: Record<SolutionSlug, {body:ComponentType; sections:Record<string,string>}> = {
  "browser-based-mobile-dialer": {body:BrowserDialer, sections:{
    try:"Call simulator",screens:"Screen tour",overview:"Overview","mobile-access":"Smartphone access",
    features:"Calling tools",video:"Video",benefits:"Benefits",
  }},
  "voip-development": {body:VoiceDevelopment, sections:{
    try:"Voice path",overview:"Overview",features:"Capabilities",routing:"Routing scenarios",partner:"Why KingAsterisk",process:"Delivery phases",benefits:"Trade-offs",
  }},
  "crm-development": {body:CustomerRecords, sections:{
    try:"Record handoff",integration:"Field mapping",platforms:"CRM platforms",overview:"Overview",features:"Features",
    "custom-crm":"Custom CRM",screens:"Product screens",video:"Video",benefits:"Benefits",
  }},
  "custom-product-development": {body:CustomProduct, sections:{
    try:"Project brief",overview:"Overview",process:"Delivery",features:"Decisions",screens:"Product screens","custom-crm":"Custom CRM",benefits:"Long-term value",
  }},
  "route-grid": {body:RouteGrid, sections:{try:"Routing simulation",overview:"Rules",features:"Selection",benefits:"Exceptions"}},
  "voip-billing-software": {body:Billing, sections:{try:"Call calculator",screens:"Billing screens",overview:"Call record",features:"Increments",benefits:"Review"}},
  "ai-integration": {body:Notes, sections:{"ai-in-action":"AI in action",try:"Transcript",overview:"Sources",features:"Review",benefits:"CRM fields"}},
};

function Preview({page}: {page:SolutionPageInfo}) {
  const media = solutionMedia[page.slug];
  return <article className="task-preview" aria-label={page.label}>
    {"preview" in media ? <ExamplePreview kind={media.preview}/> :
      <img src={"directoryImage" in media ? media.directoryImage : media.hero} alt="" />}
    <h3>{page.label}</h3><p>{page.description}</p>
    <a className="action" href={solutionHref(page.slug)}>Explore this solution <ArrowRight size={17}/></a>
  </article>;
}

function Directory() {
  const [selected,select] = useState<SolutionSlug>("browser-based-mobile-dialer");
  return <>
    <div className="catalogue solution-hero" data-solution-entry>
      <div><span className="eyebrow">KingAsterisk Solutions</span><h1>What would you like to improve?</h1>
        <p className="lead">Contact center tools shaped around your workflow</p>
        <p>Connect your team, voice systems, and customer data with browser calling, VoIP development, CRM integration, or a product built for your operation.</p>
        <a className="text-link action" href="#solution-finder">Find your solution <ArrowDown size={16}/></a>
      </div>
      <img src={solutionMedia.index.hero} fetchPriority="high" alt="" />
    </div>
    <section id="solution-finder" aria-labelledby="solution-finder-title">
      <h2 id="solution-finder-title" className="eyebrow">
        <span id="all-solutions-title" className="block">Choose a task · {SOLUTION_PAGES.length} solutions</span>
      </h2>
      <div id="all-solutions" className="finder">
        {(["Calling","Operations","Development"] as const).map(group => <Fragment key={group}>
          <h3>{group}</h3>
          {SOLUTION_PAGES.filter(page=>page.group===group).map(page=><Fragment key={page.slug}>
            <div className="task">
              <button data-guide-id="task" onFocus={e=>!e.currentTarget.hasAttribute("data-guide-focus") && select(page.slug)} onClick={()=>select(page.slug)} aria-pressed={page.slug===selected}>
                {page.task} <ChevronDown size={17}/>
              </button>
              <a data-guide-id="solution" href={solutionHref(page.slug)} aria-label={page.label}><ArrowUpRight size={20}/></a>
            </div>
            {selected===page.slug && <Preview page={page}/>}
          </Fragment>)}
        </Fragment>)}
      </div>
    </section>
    <Closing question="What would make your contact center easier to run?">
      <img src="/images/kingasterisk/contact.webp" alt="" loading="lazy"/>
    </Closing>
  </>;
}

export default function SolutionsPage({page}: {page:SolutionPageInfo | typeof SOLUTIONS_INDEX}) {
  const layout = page.slug && pages[page.slug];
  useEffect(()=>{
    let frame = 0;
    const follow = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(()=>{
        const target = document.getElementById(location.hash.slice(1));
        if (!target?.closest(".solutions")) return;
        target.scrollIntoView({behavior:"instant"});
        const position = window.scrollY;
        document.fonts.ready.then(()=>{
          if (target.isConnected && window.scrollY === position && location.hash === "#"+target.id)
            target.scrollIntoView({behavior:"instant"});
        });
      });
    };
    follow();
    window.addEventListener("hashchange",follow);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener("hashchange",follow);};
  },[page.slug]);

  return <div className="solutions subpage-theme editorial-page" data-solution={page.slug || "directory"} id="top">
    <div className="solution-wrap">
      <div className="crumbs">
        <nav aria-label="Breadcrumb"><a href="/">Home</a>
          {layout ? <> / <a href={solutionHref()}>Solutions</a></> : null}
          <span aria-current="page">/ {page.label}</span>
        </nav>
        {layout && <Contents items={layout.sections}/>}
      </div>
      {page.slug === "ai-integration" && <p className="eyebrow phone-name">{page.label}</p>}
      {layout ? <layout.body key={page.slug}/> : <Directory/>}
    </div>
  </div>;
}
