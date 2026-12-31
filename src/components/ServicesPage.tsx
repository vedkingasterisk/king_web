import { useEffect, useState, type ReactNode } from "react";
import "../services.css";
import "../serviceLayouts.css";
import {
  PhoneOutgoing, Zap, FileSearch, Activity, UserCheck, ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, CirclePlay, Headphones, Maximize2, MessageCircle, Minimize2, Timer,
} from "lucide-react";
import { ProductVideoPlayer } from "./ProductVideoPlayer";
import { ServiceDemo } from "./TelephonyDemos";
import { methods } from "./DialerWorkspaces";
import { Screens } from "./ServiceScreens";
import { SITE_META } from "../data/siteData";
import { serviceContent } from "../data/serviceContent";
import { serviceMedia } from "../data/serviceMedia";
import { SERVICE_PAGES, SERVICES_INDEX, serviceHref, type ServicePageInfo, type ServiceSlug } from "../data/serviceRoutes";

const wrap = "mx-auto w-full max-w-[1370px] px-4 sm:px-8 lg:px-12";
const title = "font-display text-[clamp(1.8rem,3vw,3rem)] font-bold leading-tight tracking-tight text-midnight";
const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-midnight transition-colors hover:bg-slate-200";
const outline = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-royal/20 px-4 py-2.5 text-sm font-semibold text-royal transition-colors hover:bg-ice";
const darkLink = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/30 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/12";
const categories = ["All services", "Dialing", "Contact center", "Telephony"] as const;

function ServiceHeading({ children, id }: { children: string; id?: string }) {
  return <h2 id={id} data-service-heading className={title}>{children}</h2>;
}

function ProductScreens({ slug, label }: { slug: ServiceSlug; label: string }) {
  const { gallery, galleryTitle } = serviceMedia[slug];
  return <section id="screens" aria-labelledby="screens-title" className="screen-collection" data-chapter>
    <ServiceHeading id="screens-title">{galleryTitle ?? label}</ServiceHeading>
    <Screens items={gallery} />
  </section>;
}

function Breadcrumb({ label }: { label?: string }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-ice/80">
      <a href="/" className="hover:text-white">Home</a><span aria-hidden="true">/</span>
      {label ? <><a href={serviceHref()} className="hover:text-white">Services</a><span aria-hidden="true">/</span><span aria-current="page">{label}</span></> : <span aria-current="page">Services</span>}
    </nav>
  );
}

function CompareLinks() {
  return <div className="mode-list">
    {methods.map(([slug, name, description]) => <a data-guide-id="modes" key={slug} href={serviceHref(slug)}>
      <strong>{name} <ArrowUpRight size={16} aria-hidden /></strong>{description}
    </a>)}
  </div>;
}

function DialingOptions() {
  const [compare, setCompare] = useState(false);
  const icons = [PhoneOutgoing, Zap, FileSearch, Activity, UserCheck];
  return <article className="topic dialing-options">
    <h3>{serviceContent["call-center-dialer"].topics[0].title}</h3>
    <div className="dialing-grid">{methods.map(([slug, label, detail], i) => {
      const Icon = icons[i];
      return <a key={slug} href={serviceHref(slug)} data-guide-id="modes">
        <span aria-hidden="true"><Icon size={23} />0{i + 1}</span>
        <strong>{label}<ArrowRight size={18} aria-hidden /></strong>
        {detail}
      </a>;
    })}</div>
    <button className={outline + " mt-5"} type="button" aria-expanded={compare}
      aria-controls="dialing-comparison" onClick={() => setCompare(!compare)}>
      Compare dialing workflows <ChevronDown className={compare ? "rotate-180" : ""} size={18} aria-hidden />
    </button>
    <div hidden={!compare} id="dialing-comparison" className="mt-4">
      <dl>{serviceContent["call-center-dialer"].topics[0].items.map(([name, text]) =>
        <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
    </div>
  </article>;
}

function ServicesDirectory() {
  const [category, setCategory] = useState<(typeof categories)[number]>("All services");
  const services = SERVICE_PAGES.filter((service) => category === "All services" || service.group === category);
  const platform = services.find(s => s.slug === "call-center-dialer");
  const supporting = services.filter(s => s !== platform && !methods.some(([slug]) => slug === s.slug));

  return (
    <div className="services subpage-theme editorial-page" data-service="index">
      <section id="top" className="editorial-hero ambient-host pt-36 pb-12 sm:pt-36 sm:pb-16" data-layout="directory">
        <div className={`${wrap} relative z-10 grid items-center gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14`}>
          <div data-service-copy>
            <Breadcrumb />
            <h1 data-service-title className="mt-6 font-display text-[clamp(2.7rem,6vw,5.2rem)] font-bold leading-[.99] tracking-[-.06em]">Services</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ice sm:text-xl">Build a contact center around the way your team works.</p>
            <p className="mt-3 max-w-xl leading-relaxed text-ice/75">Explore dialing modes, VICIdial and CRM customization, and the telephony systems that connect them. We support implementation, integration, and ongoing maintenance.</p>
            <a href="#service-list" className={`${primary} mt-7`}>Explore services <ChevronDown className="size-4" aria-hidden="true" /></a>
          </div>
          <img data-service-art src={serviceMedia.index.hero} alt="" fetchPriority="high" className="editorial-art aspect-[4/3] w-full object-contain" />
        </div>
      </section>
      <section id="service-list" className={wrap}>
        <div className="catalog-line">
          <ServiceHeading>Find the service you need</ServiceHeading>
          <div role="group" aria-label="Filter services" className="filters">
            {categories.map(value => <button data-guide-id="category" type="button" key={value} aria-pressed={category === value}
              className="demo-control" onClick={() => setCategory(value)}>{value}</button>)}
          </div>
        </div>
        <p role="status" className="demo-label mt-4">{services.length} services</p>
        {platform && <div className="catalog-feature" data-chapter>
          <a className="platform" href={serviceHref(platform.slug)}>
            <div>
              <span className="demo-label">Inbound and outbound</span>
              <h3>{platform.label}</h3>
              <p>Route incoming calls, assign campaigns and review agent activity from one dashboard.</p>
              <strong>Explore the platform <ArrowRight size={17} aria-hidden /></strong>
            </div>
            <img src={serviceMedia[platform.slug].hero} loading="lazy" alt="Supervisor dashboard" />
          </a>
          <div><h3 className="service-subtitle">Compare five ways to dial</h3><CompareLinks /></div>
        </div>}
        <div data-chapter>
        <h3 className="service-subtitle">{category === "All services" ? "Integrations and phone systems" : category === "Dialing" ? "Agent-guided responses" : category + " services"}</h3>
        <ul className="directory-links">
          {supporting.map(service => <li key={service.slug}>
            <a href={serviceHref(service.slug)}>
              <img src={serviceMedia[service.slug].hero} alt="" loading="lazy" />
              <div>
                <span className="demo-label">{service.group}</span>
                <h4>{service.label}</h4>
                <p>{service.description}</p>
              </div>
              <ArrowRight size={18} aria-hidden />
            </a>
          </li>)}
        </ul>
        </div>
      </section>
      <ServiceContact />
    </div>
  );
}

function ServiceContact({ slug }: { slug?: ServiceSlug }) {
  const vicidial = slug === "custom-vicidial";
  return <section className={`${wrap} py-10`} aria-label="Project consultation">
    <div className="page-dark service-contact">
      <div>
        <h2 className="font-display text-2xl font-bold sm:text-3xl">{vicidial ? "Discuss your VICIdial setup" : "Partner with us"}</h2>
        <p>Work with KingAsterisk to tailor a contact center to your team. Tell us what you use today and what needs to change. For deployments, clients provide the server and voice connectivity.</p>
        <div className="sample-actions">
          <a href="/#submit-request" className={primary}>Request a consultation <ArrowRight size={16} aria-hidden /></a>
          <a href="/contact/" className={darkLink}>Get in touch</a>
        </div>
      </div>
      {!vicidial && <img src={slug ? "/images/services/partner.png" : "/images/kingasterisk/contact.webp"} loading="lazy" alt="" />}
    </div>
  </section>;
}

type Section = "architecture" | "ivr-keypad" | "workflow" | "capabilities" | "screens" | "video" | "questions";
interface Guide {
  scenario: string;
  video?: string;
}
const guides: Record<ServiceSlug, Guide> = {
  "call-center-dialer": { scenario: "Route a delivery inquiry" },
  "auto-dialer": { scenario: "Run a follow-up list" },
  "power-dialer": { scenario: "Work through a sales queue" },
  "preview-dialer": { scenario: "Review a property inquiry" },
  "predictive-dialer": { scenario: "Adjust campaign pacing" },
  "progressive-dialer": { scenario: "Assign one lead per agent" },
  "custom-vicidial": { scenario: "Plan a customization", video: "Follow the operational workflow from agent sign-in to call distribution and supervisor reporting." },
  "crm-dialer": { scenario: "Answer a viewing request", video: "See how calling fits alongside lead details, previous activity and follow-up records." },
  "asterisk-development": { scenario: "Build a dial plan" },
  "pbx-solution": { scenario: "Plan an incoming call", video: "Follow a business call through the phone system and see where extensions and forwarding fit." },
  "multi-language-dialer": { scenario: "Switch the agent language", video: "Explore localized controls and the way agents handle calls in different languages." },
  "avatar-dialer": { scenario: "Choose a hotel response", video: "See how an agent chooses a prerecorded response while listening to the caller." },
  "ivr-solution": { scenario: "Design a voice menu" },
  "voice-broadcasting-software": { scenario: "Send a sample reminder" },
  "cluster-dialer-setup": { scenario: "Plan for a node outage" },
};

function ServiceVideo({ page }: { page: ServicePageInfo }) {
  const {hero, video} = serviceMedia[page.slug];
  if (!video) return null;
  return <section id="video" aria-labelledby="video-title">
    <div>
      <ServiceHeading id="video-title">Watch the walkthrough</ServiceHeading>
      <p className="mt-4 leading-relaxed text-slate-600">{guides[page.slug].video}</p>
      <a href={`https://www.youtube.com/watch?v=${video.id}${video.start ? `&t=${video.start}s` : ""}`} target="_blank" rel="noopener noreferrer" className={`${outline} mt-4`}>Watch on YouTube <ArrowUpRight size={16} aria-hidden /></a>
    </div>
    <ProductVideoPlayer label={page.label} image={hero} video={video} showLink={false} />
  </section>;
}

const articles: Partial<Record<ServiceSlug, string>> = {
  "asterisk-development": "asterisk-development-solutions",
  "ivr-solution": "ivr-solutions/",
  "pbx-solution": "pbx-solution/",
  "voice-broadcasting-software": "voice-broadcasting-software/",
};

function Resources({ page }: { page: ServicePageInfo }) {
  const {slug} = page;
  const vicidial = slug === "custom-vicidial";
  if (!vicidial && !articles[slug]) return null;
  return <div className="resources">
    {articles[slug] && <a className={`${outline} mt-4`} href={`https://kingasterisk.com/category/${articles[slug]}`}>Read related articles <ArrowUpRight size={16} aria-hidden /></a>}
    {vicidial && <aside className="mt-6 grid gap-3">
      <a className="font-semibold text-royal underline" href="/portfolios/">Browse customization projects</a>
    </aside>}
  </div>;
}

const titles: Record<Section, string> = {
  architecture: "Architecture", "ivr-keypad": "Keypad", workflow: "Workflow", screens: "Product screens", video: "Video", capabilities: "Capabilities", questions: "Questions",
};

function parts(page: ServicePageInfo) {
  const { label, slug } = page;
  const media = serviceMedia[slug];
  const content = serviceContent[slug];
  const vicidial = slug === "custom-vicidial";
  const { scenario } = guides[slug];
  const image = media.illustration ?? media.hero;
  const art = <img className="service-art" src={image}
    srcSet={import.meta.env.PROD && image.endsWith("-section.png")
      ? `/images/thumbs${image}.576.webp 576w, /images/thumbs${image}.1152.webp 1152w` : undefined}
    sizes="(min-width: 1024px) 48vw, 100vw" loading="lazy" decoding="async" alt="" />;
  const stage = <section id="workflow" aria-label={scenario}><ServiceDemo slug={slug} /></section>;
  const video = <ServiceVideo page={page} />;
  const gallery = <section id="screens" aria-label="Product screens">
    <Screens items={media.gallery} vicidial={vicidial}
      panorama={slug === "call-center-dialer"} />
  </section>;
  const flow = <ol className="flow-notes">
    {content.flow.map(([name, detail], i) => <li key={name}><span>0{i+1}</span><h3>{name}</h3><p>{detail}</p></li>)}
  </ol>;
  const topic = (i: number, layout = "columns", icons?: typeof Timer[]) => {
    const group = content.topics[i];
    return <article className={`topic ${layout}`} key={group.title}>
      <h3>{group.title}</h3>
      <dl>{group.items.map(([name, text], index) => {
        const Icon = icons?.[index];
        return <div key={name}><dt>{Icon && <Icon aria-hidden />}{name}</dt><dd>{text}</dd></div>;
      })}</dl>
    </article>;
  };
  const capabilities = <ServiceHeading>{`What ${label} can do`}</ServiceHeading>;
  return {art, stage, video, gallery, flow, topic, capabilities,
    screenChapter: <ProductScreens slug={slug} label={`${label} screens`} />,
    heading: <ServiceHeading>{scenario}</ServiceHeading>,
    questions: content.faq && <section id="questions" className={vicidial ? "flow-split" : ""}>
      <div>
        <ServiceHeading>Frequently asked questions</ServiceHeading>
        {content.faq.map(([question, answer]) => <details key={question}>
          <summary>{question}<ChevronDown size={18} className="shrink-0" aria-hidden /></summary>
          <p>{answer}</p>
        </details>)}
      </div>
      {vicidial && <img src="/images/services/vicidial-faq.png" alt="" loading="lazy" />}
    </section>,
  };

}
type Parts = ReturnType<typeof parts>;
interface Composition {
  order: Section[];
  opening?: ReactNode;
  chapters: ReactNode;
  closing: "band" | "columns" | "letter";
}

function Chapter({children, id, style = ""}: {children: ReactNode; id?: Section; style?: string}) {
  return <section id={id} className={`chapter ${style}`} data-chapter>{children}</section>;
}

function Pair({children, style = ""}: {children: ReactNode; style?: string}) {
  return <div className={`service-pair ${style}`}>{children}</div>;
}

function AutoPhases() {
  const {topics} = serviceContent["auto-dialer"];
  const [benefits, tools, roles] = topics.map(group => group.items);
  const phases = [
    ["Before the call", [roles[0], benefits[1], tools[3]]],
    ["During the call", [tools[0], tools[1], roles[1]]],
    ["After the call", [tools[2], benefits[2], benefits[0]]],
  ] as const;
  return <>
    <p className="demo-label">{topics.map(t => t.title).join(" · ")}</p>
    <div className="phases">{phases.map(([phase, entries]) => <article key={phase}>
      <h3>{phase}</h3>
      <dl>{entries.map(([name, detail]) => <div key={name}><dt>{name}</dt><dd>{detail}</dd></div>)}</dl>
    </article>)}</div>
  </>;
}

const layouts: Record<ServiceSlug, (parts: Parts) => Composition> = {
  "call-center-dialer": ({gallery,stage,heading,art,flow,topic,capabilities,questions}) => ({
    order:["screens","workflow","capabilities","questions"], closing:"band",
    opening:<div className="panorama"><ServiceHeading>Product screens</ServiceHeading>{gallery}</div>,
    chapters:<>
      <Chapter><Pair>{heading}{stage}</Pair>{flow}</Chapter>
      <Chapter id="capabilities">{capabilities}<DialingOptions /><Pair style="contact-settings">{topic(1,"checklist")}{art}</Pair>{topic(2,"contrast")}</Chapter>
      {questions}
    </>,
  }),
  "auto-dialer": ({screenChapter,stage,art,flow,heading,capabilities}) => ({
    order:["workflow","capabilities","screens"], closing:"columns",
    opening:<div className="queue-intro">{stage}</div>,
    chapters:<>
      <Chapter><Pair style="process"><div>{heading}{flow}</div>{art}</Pair></Chapter>
      <Chapter id="capabilities">{capabilities}<AutoPhases /></Chapter>
      {screenChapter}
    </>,
  }),
  "power-dialer": ({screenChapter,heading,stage,art,flow,topic,capabilities}) => ({
    order:["workflow","capabilities","screens"], closing:"letter",
    opening:<Pair style="sales-desk">{heading}{stage}</Pair>,
    chapters:<>
      <Chapter><Pair style="sales-story">{art}{topic(0,"list")}</Pair></Chapter>
      <Chapter id="capabilities">{capabilities}{topic(1,"matrix")}{flow}</Chapter>
      {screenChapter}
    </>,
  }),
  "preview-dialer": ({screenChapter,heading,stage,art,flow,topic,capabilities}) => ({
    order:["workflow","capabilities","screens"], closing:"band",
    opening:<div className="file-layout"><aside>{heading}</aside>{stage}</div>,
    chapters:<>
      <Chapter id="capabilities" style="essay"><aside>{capabilities}{art}</aside>{topic(0,"list")}</Chapter>
      <Chapter>{flow}{topic(1,"editorial")}</Chapter>
      {screenChapter}
    </>,
  }),
  "predictive-dialer": ({screenChapter,heading,stage,art,flow,topic,capabilities}) => ({
    order:["workflow","capabilities","screens"], closing:"columns",
    opening:<div className="report-title">{heading}{stage}</div>,
    chapters:<>
      <Chapter id="capabilities" style="annotations">{capabilities}{topic(1,"numbered")}</Chapter>
      <Chapter><Pair>{topic(0,"list")}{art}</Pair>{flow}</Chapter>
      {screenChapter}
    </>,
  }),
  "progressive-dialer": ({screenChapter,heading,stage,art,flow,topic,capabilities}) => ({
    order:["workflow","capabilities","screens"], closing:"letter",
    opening:<div className="lane-layout">{stage}<div>{heading}</div></div>,
    chapters:<>
      <Chapter id="capabilities"><Pair><div>{capabilities}
        <a className="jump" href={serviceHref("predictive-dialer")}>Compare predictive pacing <ArrowRight size={16} /></a></div>
        {topic(1,"checklist")}</Pair></Chapter>
      <Chapter><Pair style="lane-story">{art}<div>{topic(0,"list")}{flow}</div></Pair></Chapter>
      {screenChapter}
    </>,
  }),
  "custom-vicidial": ({gallery,art,flow,topic,heading,capabilities,video,questions}) => ({
    order:["screens","capabilities","workflow","video","questions"], closing:"columns",
    opening:<div className="intro-stage"><ServiceHeading>Tour the VICIdial workspace</ServiceHeading>{gallery}</div>,
    chapters:<>
      <Chapter id="capabilities">{capabilities}{topic(0,"catalog-grid")}</Chapter>
      <Chapter id="workflow"><Pair style="process">{art}<div>{heading}{flow}</div></Pair></Chapter>
      <Chapter>{topic(1)}{video}</Chapter>
      {topic(2,"matrix")}{questions}
    </>,
  }),
  "crm-dialer": ({heading,stage,screenChapter,art,flow,topic,capabilities,video}) => ({
    order:["workflow","screens","capabilities","video"], closing:"letter",
    opening:<div className="customer-story">{heading}{stage}</div>,
    chapters:<>
      {screenChapter}
      <Chapter id="capabilities">{capabilities}{topic(2,"catalog-grid")}{topic(1,"numbered")}</Chapter>
      {video}<Pair><div>{topic(0,"list")}{flow}</div>{art}</Pair>{topic(3,"contrast")}
    </>,
  }),
  "asterisk-development": ({screenChapter,art,flow,topic,heading,capabilities}) => ({
    order:["architecture","capabilities","workflow","screens"], closing:"columns",
    chapters:<>
      <Chapter id="capabilities" style="manual-list">{capabilities}{topic(1,"numbered")}{topic(0,"numbered")}{topic(2,"numbered")}</Chapter>
      <Chapter id="workflow"><Pair style="process"><div>{heading}{flow}</div>{art}</Pair></Chapter>
      {screenChapter}
    </>,
  }),
  "pbx-solution": ({screenChapter,art,flow,topic,heading,capabilities,video}) => ({
    order:["architecture","video","capabilities","workflow","screens"], closing:"band",
    chapters:<>
      <Chapter>{video}</Chapter>
      <Chapter id="capabilities">{capabilities}{topic(1,"contrast")}{topic(0,"editorial")}</Chapter>
      <Chapter id="workflow"><Pair>{art}<div>{heading}{flow}</div></Pair></Chapter>
      {screenChapter}
    </>,
  }),
  "multi-language-dialer": ({heading,stage,flow,topic,capabilities,video}) => ({
    order:["workflow","screens","video","capabilities"], closing:"columns",
    opening:<div className="language-map">{heading}{stage}</div>,
    chapters:<>
      <Chapter>{video}</Chapter>
      <Chapter id="capabilities">{capabilities}{flow}{topic(0,"editorial")}{topic(2)}</Chapter>
      {topic(1,"editorial")}
    </>,
  }),
  "avatar-dialer": ({screenChapter,heading,stage,video,art,flow,topic,capabilities}) => ({
    order:["video","workflow","capabilities","screens"], closing:"letter",
    opening:<div className="studio"><Pair>{heading}{video}</Pair>{stage}</div>,
    chapters:<>
      <Chapter id="capabilities"><Pair>{topic(2,"list")}{art}</Pair></Chapter>
      <Chapter>{capabilities}{topic(0,"contrast")}{flow}{topic(1)}</Chapter>
      {screenChapter}
    </>,
  }),
  "ivr-solution": ({art,flow,topic,heading,capabilities}) => ({
    order:["ivr-keypad","workflow","capabilities"], closing:"band",
    chapters:<>
      <Chapter id="workflow" style="branch-flow">{heading}{flow}</Chapter>
      <Chapter id="capabilities"><Pair>{art}<div>{capabilities}{topic(1,"list")}</div></Pair>{topic(0,"matrix")}{topic(2,"columns ivr-benefits",[Timer,MessageCircle,Headphones])}</Chapter>
    </>,
  }),
  "voice-broadcasting-software": ({heading,stage,art,flow,topic,capabilities,screenChapter}) => ({
    order:["workflow","capabilities","screens"], closing:"letter",
    opening:<div className="dispatch">{heading}{stage}</div>,
    chapters:<>
      <Chapter id="capabilities">{topic(2,"contrast")}<Pair>{capabilities}{art}</Pair></Chapter>
      <Chapter>{topic(0,"numbered")}{flow}</Chapter>
      {screenChapter}{topic(1)}
    </>,
  }),
  "cluster-dialer-setup": ({art,flow,topic,heading,capabilities,screenChapter}) => ({
    order:["architecture","capabilities","workflow","screens"], closing:"columns",
    chapters:<>
      <Chapter id="capabilities">{capabilities}
        <Pair>{topic(0,"checklist")}{topic(2,"checklist")}</Pair></Chapter>
      <Chapter id="workflow">{heading}{flow}<Pair>{topic(1,"list")}{art}</Pair></Chapter>
      {screenChapter}
    </>,
  }),
};

const expandedDemoClass = {
  "ivr-solution": "phone-invite",
  "asterisk-development": "manual",
  "pbx-solution": "office",
  "cluster-dialer-setup": "infrastructure",
};

function ServiceHero({page, target, action}: {page: ServicePageInfo; target: Section; action: string}) {
  const {slug, label, group} = page;
  const content = serviceContent[slug];
  const media = serviceMedia[slug];
  const vicidial = slug === "custom-vicidial";
  const [expanded, setExpanded] = useState(false);
  const toggleLabel = expanded ? "Compact demo" : "Expand demo";
  const layout = slug === "ivr-solution" ? "interactive" : group === "Telephony" ? "architecture" :
    group === "Dialing" ? "product" : "integration";

  return <section id="top" className="editorial-hero pt-36 pb-12 sm:pb-16" data-layout={layout}>
    <div className={`${wrap} editorial-hero-grid`} data-expanded={expanded}>
      <div data-service-copy>
        <Breadcrumb label={label} />
        <h1 data-service-title className="mt-6 font-display font-bold tracking-[-.05em]">{label}</h1>
        <p className="mt-5 text-xl font-semibold leading-snug text-ice sm:text-2xl">{content.headline}</p>
        <p className="mt-3 max-w-prose leading-relaxed text-ice/80">{content.intro}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a data-guide-id={target === "workflow" ? "workflow" : undefined} className={primary} href={`#${target}`}>{action} <ArrowRight size={16} aria-hidden /></a>
          {media.video ? <a className={darkLink} href="#video">Watch video <CirclePlay size={16} aria-hidden /></a> :
            media.live && <a className={darkLink} href="/#live-demo">Live demo <ArrowUpRight size={16} aria-hidden /></a>}
        </div>
      </div>
      {group === "Telephony" ? <div className="relative">
        <button type="button" className="demo-control absolute -top-5 right-3 z-10" aria-controls={target}
          aria-expanded={expanded} onClick={() => setExpanded(!expanded)} aria-label={toggleLabel} title={toggleLabel}>
          {expanded ? <Minimize2 size={17} aria-hidden /> : <Maximize2 size={17} aria-hidden />}
        </button>
        <div id={target} className={expanded ? expandedDemoClass[slug] : undefined} tabIndex={-1} onFocus={event => {
          if (event.target !== event.currentTarget) return;
          const controls = event.currentTarget.querySelectorAll<HTMLElement>("button, select");
          Array.from(controls).find(control => control.getClientRects().length)?.focus({ preventScroll: true });
        }}>
          <ServiceDemo slug={slug} compact={!expanded} />
        </div>
      </div> : slug === "avatar-dialer" ? (
        <div className="avatar-art" aria-hidden="true">
          <img data-service-art className="editorial-art w-full" src={media.hero} alt="" fetchPriority="high" />
          <div className="avatar-wave">
            {[22,45,75,50,96,62,36,82,68,42,21].map((height,i) =>
              <span key={i} style={{height: height+"%", animationDelay: (2+i*.055)+"s"}} />)}
          </div>
        </div>
      ) : <img data-service-art src={media.hero}
        alt={vicidial ? "VICIdial agent and dialer dashboard" : slug === "call-center-dialer" ? "Contact center dashboard" : ""}
        fetchPriority="high" className="editorial-art w-full object-contain" />}
    </div>
  </section>;
}

function ServiceDetail({ page }: { page: ServicePageInfo }) {
  const { slug } = page;
  const { order, opening, chapters, closing } = layouts[slug](parts(page));
  const current = SERVICE_PAGES.findIndex(service => service.slug === slug);
  const next = SERVICE_PAGES[(current + 1) % SERVICE_PAGES.length];
  const primaryTarget = slug === "avatar-dialer" || slug === "call-center-dialer" ? "workflow" : order[0];
  const primaryAction = primaryTarget === "ivr-keypad" ? "Try the keypad" :
    primaryTarget === "architecture" ? slug === "cluster-dialer-setup" ? "Test the cluster" : "Explore the call path" :
    primaryTarget === "screens" ? "Tour six screens" : guides[slug].scenario;
  const [expanded, setExpanded] = useState(false);
  return <div className="services subpage-theme editorial-page" data-service={slug} data-close={closing}>
    <ServiceHero page={page} target={primaryTarget} action={primaryAction} />
    <div className={wrap}>
      <div className="service-tools">
        <nav aria-label="On this service page" className="editorial-section-nav"
          onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false); }}
          onKeyDown={event => {
            if (event.key === "Escape") {
              setExpanded(false);
              event.currentTarget.querySelector("button")?.focus();
            }
          }}>
          <a href={serviceHref()}><ArrowLeft size={16} aria-hidden /> All services</a>
          <button type="button" aria-controls="jump-list" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>On this page <ChevronDown size={16} aria-hidden /></button>
          <div hidden={!expanded} id="jump-list">
            {order.map(id => <a key={id} href={`#${id}`} onClick={() => setExpanded(false)}>{titles[id]}</a>)}
          </div>
        </nav>
      </div>
      {opening}
    </div>
    <div className={`${wrap} service-body`}>
      {chapters}
      <Resources page={page} />
      <div className="follow-links">
        {serviceMedia[slug].live ? (
          <a href={SITE_META.demoUrl} target="_blank" rel="noopener noreferrer" className={outline}>Live demo <ArrowUpRight size={16} aria-hidden /></a>
        ) : <>
          <a href={`#${primaryTarget}`} className="jump">{primaryAction} <ArrowRight size={16} aria-hidden /></a>
          {serviceMedia[slug].video && <a className={outline} href="#video">Watch video</a>}
        </>}
      </div>
      <nav aria-label="Related services" className="related">
        <h2>Related services</h2>
        <a href={serviceHref(next.slug)}>{next.label} <ArrowRight size={16} aria-hidden /></a>
      </nav>
    </div>
    <ServiceContact slug={slug} />
  </div>;
}

export default function ServicesPage({ page }: { page: ServicePageInfo | typeof SERVICES_INDEX }) {
  useEffect(() => {
    let revision = 0;
    function followAnchor() {
      const current = ++revision;
      const target = document.getElementById(location.hash === "#examples" ? "screens" : location.hash.slice(1));
      if (!target?.closest(".services")) return;
      const disclosure = target.closest("details");
      if (disclosure) disclosure.open = true;
      target.scrollIntoView({ behavior: "instant" });
      // Recheck a cold load after web fonts reflow the preceding chapters.
      // Leave the reader in control if they have already moved on.
      const position = window.scrollY;
      void document.fonts.ready.then(() => {
        if (current === revision && window.scrollY === position && target.isConnected) {
          target.scrollIntoView({ behavior: "instant" });
        }
      });
    }
    followAnchor();
    window.addEventListener("hashchange", followAnchor);
    return () => {
      revision++;
      window.removeEventListener("hashchange", followAnchor);
    };
  }, [page.slug]);
  return page.slug ? <ServiceDetail key={page.slug} page={page} /> : <ServicesDirectory />;
}
