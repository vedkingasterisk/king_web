import { HeroCopy, ProductBlueprint, VoiceWave } from "./SolutionHero";
import { useState } from "react";
import { Headphones, Monitor, Network, Server } from "lucide-react";
import { solutionContent } from "../data/solutionContent";
import { solutionMedia } from "../data/solutionMedia";
import { ProductVideoPlayer } from "./ProductVideoPlayer";
import { NetworkDemo } from "./TelephonyDemos";
import { BrowserCall, CallRouting, CrmWorkflow, ProductOptions } from "./SolutionLab";
import { Chapter, Closing, Overview, Topics } from "./SolutionParts";
import { Gallery } from "./SolutionGallery";

function Video({slug,label}: {slug:"browser-based-mobile-dialer"|"crm-development"; label:string}) {
  const {hero,video} = solutionMedia[slug];
  return <Chapter id="video" title="Watch the walkthrough">
    <div className="film"><ProductVideoPlayer label={label} image={hero} video={{id:video}} /></div>
  </Chapter>;
}

export function BrowserDialer() {
  const slug = "browser-based-mobile-dialer";
  const c = solutionContent[slug];
  const media = solutionMedia[slug];
  return <>
    <div className="solution-hero dialer-hero" data-solution-entry>
      <HeroCopy label="Browser calling" title="Browser Based Mobile Dialer" lead={c.headline} action="Try the dialer"/>
      <section id="try" aria-label="One call across devices">
        <BrowserCall/>
        <p className="device-note">Switch devices at any step. This sample uses no microphone and makes no calls.</p>
      </section>
    </div>
    <Gallery items={media.gallery}/>
    <Overview slug={slug}><img src={media.hero} loading="lazy" alt="Browser dialer on a mobile device"/></Overview>
    <Chapter id="mobile-access" title="Instant calling from a smartphone">
      <p>Open the dialer in a supported phone browser, sign in, and give the browser access to your audio device when required. Agents can reach customer records and call controls from the same workspace.</p>
    </Chapter>
    <Chapter id="features" title={c.featureTitle}><Topics items={c.features}/></Chapter>
    <div className="watch-pair">
      <Video slug={slug} label="Browser Based Mobile Dialer"/>
      <Chapter id="benefits" title={c.benefitTitle}><Topics items={c.benefits}/></Chapter>
    </div>
    <Closing question="Which devices do your agents use to take calls?"/>
  </>;
}
const deliverySteps = [
  { title: "Discovery", text: "Map business requirements, existing phone systems, and the users and destinations each call may reach." },
  { title: "Design, build, and test", text: "Choose the architecture, develop the call flows, and test normal, busy, and fallback scenarios." },
  { title: "Deployment and support", text: "Roll out the solution and help the team get started with its endpoints and administration tools." },
  { title: "Optimization and maintenance", text: "Review performance, maintain the installation, and refine routing as requirements change." },
];

function DeliveryProcess({ diagram }: { diagram: string }) {
  const [step, setStep] = useState(0);
  return (
    <Chapter id="process" title="Our step-by-step VoIP approach">
      <div className="page-surface page-surface-alt rounded-3xl border p-5 sm:p-7">
        <div role="group" aria-label="VoIP development phases" className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {deliverySteps.map(({ title }, index) => (
            <button key={title} type="button" aria-pressed={step === index} onClick={() => setStep(index)} className="rounded-xl border border-royal/15 bg-white/65 px-3 py-3 text-left text-sm font-semibold text-[var(--page-ink)] hover:bg-white aria-pressed:bg-[var(--page-ink)] aria-pressed:text-white">{title}</button>
          ))}
        </div>
        <div key={step} role="status" className="solution-state-change mt-4 rounded-xl bg-white/75 p-4 leading-relaxed text-slate-700">{deliverySteps[step].text}</div>
        <details className="mt-4">
          <summary className="cursor-pointer font-semibold text-royal">View the process diagram</summary>
          <img src={diagram} alt="Requirements gathering, design and testing, deployment and support, then optimization and maintenance" loading="lazy" decoding="async" className="mt-3 w-full rounded-xl bg-white/80 p-3" />
        </details>
      </div>
    </Chapter>
  );
}

const platforms = [
  { title: "SuiteCRM", text: "Connect SuiteCRM with the dialer and other applications to give agents a shared customer record. Map fields and call outcomes so teams see the same customer context." },
  { title: "Vtiger CRM", text: "Link Vtiger to the systems that handle customer communication and lead follow-up. Synchronize relevant information and automate the agreed next steps." },
];

function CrmPlatforms() {
  const [platform, setPlatform] = useState(0);
  return (
    <Chapter id="platforms" title="CRM platforms we integrate">
      <div className="page-surface page-surface-alt rounded-3xl border p-5 sm:p-7">
        <div role="group" aria-label="CRM platforms" className="flex flex-wrap gap-2">
          {platforms.map(({ title }, index) => (
            <button key={title} type="button" aria-pressed={index === platform} onClick={() => setPlatform(index)} className="rounded-xl border border-royal/15 bg-white/75 px-4 py-3 font-semibold text-[var(--page-ink)] hover:bg-white aria-pressed:bg-[var(--page-ink)] aria-pressed:text-white">{title}</button>
          ))}
        </div>
        <div role="status" key={platform} className="solution-state-change mt-4 grid gap-2 text-slate-700">
          <h3 className="font-display text-xl font-bold text-midnight">{platforms[platform].title}</h3>
          <p className="max-w-prose leading-relaxed">{platforms[platform].text}</p>
        </div>
      </div>
    </Chapter>
  );
}


const path = [
  {title:"Browser endpoint",icon:Monitor,text:"A browser starts the call and negotiates a media session."},
  {title:"Telephony server",icon:Server,text:"The server applies the dial plan and chooses the next hop."},
  {title:"Connected system",icon:Network,text:"The configured queue or extension receives the call. An integration can link this event to a customer record."},
  {title:"Media stream",icon:Headphones,text:"The participants exchange voice through the negotiated media path."},
];

export function VoiceDevelopment() {
  const [step,select] = useState(0);
  const slug="voip-development";
  const c = solutionContent[slug];
  const media = solutionMedia[slug];
  return <>
    <div className="solution-hero voice-hero" data-solution-entry>
      <VoiceWave/>
      <HeroCopy label="Voice infrastructure" title="VoIP Development" lead={c.headline} action="Explore the call path"/>
      <VoiceWave/>
    </div>
    <section id="try" className="signal-path" data-solution-entry>
      <h2 id="try-title" className="eyebrow">Follow a sample voice connection</h2>
      <div role="group" aria-label="Connection stages">
        {path.map(({title,icon:Icon},i)=><button data-guide-id="stage" key={title} onClick={()=>select(i)} aria-pressed={step===i}>
          <span><Icon size={29}/></span>0{i+1} · {title}
        </button>)}
      </div>
      <p role="status" className="updated" key={step}><strong>{path[step].title}</strong>{path[step].text}</p>
    </section>
    <Overview slug={slug}><img src={media.hero} alt="Business voice connection" loading="lazy"/></Overview>
    <Chapter id="features" title={c.featureTitle} style="catalog-index"><Topics items={c.features}/></Chapter>
    <section id="routing" data-chapter><CallRouting/></section>
    <Chapter id="partner" title="Why work with KingAsterisk on VoIP?" style="with-image">
      <Topics items={[
        {title:"Asterisk expertise",text:"Use Asterisk development and integration experience for custom call flows and deployment needs."},
        {title:"Tailored systems",text:"Design for the size of your team and the features your business actually uses."},
        {title:"Ongoing support",text:"Discuss monitoring, incident response, and maintenance for the deployment."},
      ]}/>
      <details open>
        <summary>View the VoIP support overview</summary>
        <img src={media.photos[0]}
          srcSet={import.meta.env.PROD ? `/images/thumbs${media.photos[0]}.576.webp 576w, /images/thumbs${media.photos[0]}.1152.webp 1152w` : undefined}
          sizes="(min-width: 1024px) 48vw, 100vw" width={4800} height={3369}
          decoding="async" alt="VoIP agent, SIP connection and call analytics" loading="lazy"/>
      </details>
    </Chapter>
    <DeliveryProcess diagram={media.photos[1]}/>
    <Chapter id="benefits" title={c.benefitTitle}>
      <Topics items={c.benefits}/>
      <p>Compare the cost of connectivity and support with the control you need. Each custom rule also needs an owner to test and maintain it.</p>
    </Chapter>
    <Closing question="Where should a call go when your team is busy?" action="Discuss your project"/>
  </>;
}

export function CustomerRecords() {
  const slug="crm-development";
  const c=solutionContent[slug];
  const media=solutionMedia[slug];
  return <>
    <div className="solution-hero crm-hero" data-solution-entry>
      <HeroCopy label="Customer data" title="CRM Integration" lead={c.headline} action="Try a CRM handoff"/>
      <CrmWorkflow/>
    </div>
    <Chapter id="integration" title="Integrate your dialer with your CRM">
      <p>Example field mapping for the same customer</p>
      <dl className="field-map">
        <div><dt>Caller ID</dt><dd>Contact number · Click-to-call from the matched record</dd></div>
        <div><dt>Call outcome</dt><dd>Activity history · Automatic call logging</dd></div>
        <div><dt>Follow-up request</dt><dd>Task owner · Report on calls and outcomes alongside sales activity</dd></div>
      </dl>
    </Chapter>
    <CrmPlatforms/>
    <Overview slug={slug}><img src={media.photos[0]} alt="CRM lead list inside the VICIdial agent workspace" loading="lazy"/></Overview>
    <Chapter id="features" title={c.featureTitle}><Topics items={c.features}/></Chapter>
    <Chapter id="custom-crm" title="Custom CRM development">
      <p>Build a centralized workspace for leads, conversations, opportunities, and sales activity, with reporting and permissions tailored to the roles on your team.</p>
    </Chapter>
    <Gallery items={media.gallery} variant="crm"/>
    <Video slug={slug} label="CRM Integration"/>
    <Chapter id="benefits" title={c.benefitTitle}><Topics items={c.benefits}/></Chapter>
    <Closing question="Which call details should appear in your customer records?">
      <a className="text-link" href="/solutions/ai-integration/">Review an after-call note</a>
    </Closing>
  </>;
}

export function CustomProduct() {
  const slug="custom-product-development";
  const c=solutionContent[slug];
  const media=solutionMedia[slug];
  return <>
    <div className="solution-hero product-hero" data-solution-entry>
      <HeroCopy label="Custom software" title="Custom Product Development" lead={c.headline} action="Build a project brief"/>
      <ProductBlueprint/>
    </div>
    <ProductOptions/>
    <Overview slug={slug}><figure><img src={media.hero} alt="" loading="lazy"/><figcaption>{c.headline}</figcaption></figure></Overview>
    <Chapter id="process" title="From requirements to handover">
      <NetworkDemo title="Explore the development process" stages={[
        ["Discovery","Identify who uses the product, what they need to do, and what systems it must connect to."],
        ["Design","Map the workflow and review the proposed screens with the users."],
        ["Development","Build the interface, calling logic, and integrations around the agreed workflow."],
        ["Testing","Validate the call flows, permissions, data handling, and recovery paths."],
        ["Deployment","Roll out the product in your environment and document the handover for support."],
      ]}/>
    </Chapter>
    <Chapter id="features" title={c.featureTitle} style="decision-guide"><Topics items={c.features}/></Chapter>
    <Gallery items={media.gallery} variant="custom"/>
    <Chapter id="custom-crm" title="Developing a custom CRM for your team" style="with-image">
      <p>Assess needs and define the features users depend on. Build a scalable CRM around those workflows, connect it to existing tools, and plan support and data access for the rollout.</p>
      <img src={media.photos[0]} alt="VICIdial agent workspace with an integrated CRM" loading="lazy"/>
    </Chapter>
    <Chapter id="benefits" title={c.benefitTitle}><Topics items={c.benefits}/></Chapter>
    <Closing question="Which workflow should your first release cover?" action="Discuss your project" />
  </>;
}
