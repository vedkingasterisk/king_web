import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight,
  CirclePlay, Layers3, ListChecks, Network, PhoneCall, Radio,
} from "lucide-react";
import { ProductVideoPlayer } from "./ProductVideoPlayer";
import { IvrDemo, ServiceDemo } from "./TelephonyDemos";
import { AnimatedBackground } from "./AnimatedBackground";
import { SITE_META } from "../data/siteData";
import { serviceContent } from "../data/serviceContent";
import { serviceMedia } from "../data/serviceMedia";
import { SERVICE_PAGES, SERVICES_INDEX, serviceHref, type ServicePageInfo } from "../data/serviceRoutes";

const wrap = "mx-auto w-full max-w-[1370px] px-4 sm:px-8 lg:px-12";
const title = "font-display text-[clamp(1.8rem,3vw,3rem)] font-bold leading-tight tracking-tight text-midnight";
const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-midnight transition-colors hover:bg-slate-200";
const outline = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-royal/20 px-4 py-2.5 text-sm font-semibold text-royal transition-colors hover:bg-ice";
const darkLink = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/30 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/12";
const categories = ["All services", "Dialing", "Contact center", "Telephony"] as const;

function ServiceHeading({ children, id }: { children: string; id?: string }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.h2
      id={id}
      data-service-heading
      className={title}
      initial={reducedMotion ? false : { clipPath: "inset(0 100% 0 0)" }}
      whileInView={{ clipPath: "inset(0 0% 0 0)" }}
      viewport={{ once: true }}
      transition={{ duration: reducedMotion ? 0 : 0.55, ease: "easeOut" }}
    >
      {children}
    </motion.h2>
  );
}

function Breadcrumb({ label }: { label?: string }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-ice/80">
      <a href="/" className="hover:text-white">Home</a><span aria-hidden="true">/</span>
      {label ? <><a href={serviceHref()} className="hover:text-white">Services</a><span aria-hidden="true">/</span><span aria-current="page">{label}</span></> : <span aria-current="page">Services</span>}
    </nav>
  );
}

function ServicesDirectory() {
  const [category, setCategory] = useState<(typeof categories)[number]>("All services");
  const reducedMotion = useReducedMotion();
  const services = SERVICE_PAGES.filter((service) => category === "All services" || service.group === category);

  return (
    <div className="subpage-theme editorial-page text-slate-dark">
      <section id="top" className="editorial-hero ambient-host pt-32 pb-12 sm:pt-36 sm:pb-16" data-layout="directory">
        <AnimatedBackground variant="network" interaction="pointer" speed={28} />
        <div className={`${wrap} relative z-10 grid items-center gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14`}>
          <div>
            <Breadcrumb />
            <h1 className="mt-6 font-display text-[clamp(2.7rem,6vw,5.2rem)] font-bold leading-[.99] tracking-[-.06em]">Services</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ice sm:text-xl">Build a contact center around the way your team works.</p>
            <p className="mt-3 max-w-xl leading-relaxed text-ice/75">Explore dialing modes, VICIdial and CRM customization, and the telephony systems that connect them. We support implementation, integration, and ongoing maintenance.</p>
            <a href="#service-list" className={`${primary} mt-7`}>Explore services <ChevronDown className="size-4" aria-hidden="true" /></a>
          </div>
          <img src={serviceMedia.index.hero} alt="" fetchPriority="high" className="editorial-art aspect-[4/3] w-full object-contain" />
        </div>
      </section>
      <section id="service-list" className={`${wrap} ambient-host scroll-mt-24 py-11 sm:py-16`}>
        <AnimatedBackground variant="light" zone="body" opacity={.062} speed={34} />
        <div className="flex flex-wrap items-end justify-between gap-5">
          <ServiceHeading>Find the service you need</ServiceHeading>
          <div role="group" aria-label="Filter services" className="flex flex-wrap gap-2">
            {categories.map((value) => (
              <button key={value} type="button" aria-pressed={category === value} onClick={() => setCategory(value)} className="demo-control">{value}</button>
            ))}
          </div>
        </div>
        <p role="status" className="mt-4 text-sm text-slate-600">{services.length} services</p>
        <ul className="mt-6 grid divide-y divide-slate-200 border-y border-slate-200 lg:grid-cols-2 lg:gap-x-12">
          {services.map((service) => (
            <motion.li
              key={service.slug}
              initial={reducedMotion ? false : { opacity: 0.72, scale: 0.975 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.24 }}
              transition={{ duration: reducedMotion ? 0 : 0.38, ease: "easeOut" }}
            >
              <a href={serviceHref(service.slug)} className="group grid h-full items-center gap-3 py-4 transition-colors hover:bg-pearl min-[420px]:grid-cols-[minmax(0,.7fr)_minmax(0,1.3fr)] sm:gap-5">
                <img src={serviceMedia[service.slug].hero} alt="" loading="lazy" decoding="async" className="aspect-[16/10] w-full bg-pearl object-contain motion-safe:transition-transform motion-safe:group-hover:scale-[1.025]" />
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-royal">{service.group}</span>
                  <h3 className="mt-1 font-display text-xl font-bold text-midnight">{service.label}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{service.description}</p>
                  <span className="mt-3 flex items-center gap-2 text-sm font-semibold text-royal">Explore service <ArrowRight className="size-4 transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" /></span>
                </div>
              </a>
            </motion.li>
          ))}
        </ul>
      </section>
      <ServiceContact />
    </div>
  );
}

function ServiceContact() {
  return (
    <section className={`${wrap} py-8 sm:py-12`} aria-label="Project consultation">
      <div className="page-dark flex flex-wrap items-center justify-between gap-5 rounded-2xl p-6 text-white sm:p-9">
        <div>
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Discuss your contact center project</h2>
          <p className="mt-2 max-w-prose leading-relaxed text-ice/85">Tell us what your team uses today, what you need to change, and how many agents you support. For deployments, clients provide the server and voice connectivity.</p>
        </div>
        <a href="/#submit-request" className={primary}>Request a consultation <ArrowRight className="size-4" aria-hidden="true" /></a>
      </div>
    </section>
  );
}

function WorkflowPreview({ flow, live, demo }: { flow: [string, string][]; live?: boolean; demo?: ReactNode }) {
  const [active, setActive] = useState(0);
  const [label, description] = flow[active];
  const StepIcon = [Layers3, PhoneCall, ListChecks][active % 3];
  return (
    <section id="workflow" className="scroll-mt-28" aria-labelledby="workflow-title">
      <ServiceHeading id="workflow-title">Try the workflow</ServiceHeading>
      <p className="mt-3 max-w-prose leading-relaxed text-slate-600">Step through a sample scenario to see what happens at each stage.</p>
      {demo && <div className="mt-6">{demo}</div>}
      <div className="page-surface mt-6 overflow-hidden rounded-2xl border">
        <div className="grid gap-0 sm:grid-cols-[minmax(0,.75fr)_minmax(0,1.6fr)]">
          <div role="group" aria-label="Workflow steps" className="page-band grid content-start gap-1 border-b border-royal/10 p-3 sm:border-r sm:border-b-0 sm:p-4">
            {flow.map(([step], index) => (
              <button key={step} type="button" aria-pressed={active === index} onClick={() => setActive(index)} className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-royal hover:bg-white aria-pressed:bg-royal aria-pressed:text-white">
                <span aria-hidden="true" className="min-w-5 tabular-nums">{String(index + 1).padStart(2, "0")}</span>{step}
              </button>
            ))}
          </div>
          <div className="grid min-w-0 content-between gap-5 p-5 sm:p-7 lg:p-9">
            <div key={active} role="status" className="service-step-enter">
              <span className="mb-4 grid size-12 place-items-center rounded-xl bg-ice text-royal"><StepIcon className="size-6" aria-hidden="true" /></span>
              <h3 className="font-display text-2xl font-bold text-midnight">{label}</h3>
              <p className="mt-2 max-w-prose leading-relaxed text-slate-700">{description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={`${outline} disabled:opacity-40`} onClick={() => setActive((step) => step - 1)} disabled={!active}><ChevronLeft className="size-4" aria-hidden="true" /> Previous</button>
              {active + 1 < flow.length ? <button type="button" className={outline} onClick={() => setActive((step) => step + 1)}>Next step <ChevronRight className="size-4" aria-hidden="true" /></button> : <button type="button" className={outline} onClick={() => setActive(0)}>Start again</button>}
            </div>
          </div>
        </div>
        {live && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-royal/10 px-5 py-4 sm:px-7">
            <a href="/#live-demo" className="text-sm font-semibold text-royal hover:underline">Try the embedded live demo</a>
            <a href={SITE_META.demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline">Open demo portal <ArrowUpRight className="size-4" aria-hidden="true" /></a>
          </div>
        )}
      </div>
    </section>
  );
}

const vicidialScreenNotes = [
  "Explore the administrator’s workspace for managing campaigns, users, and system settings.",
  "See the controls and customer information an agent works with during a call.",
  "See how an administrator enters the VICIdial management portal.",
  "See the login view used to open the agent workspace.",
  "Explore the reporting view supervisors use to monitor activity.",
  "See the workspace for configuring and managing dialing campaigns.",
];

function Screens({ items, vicidial }: { items: { image: string; label: string }[]; vicidial: boolean }) {
  const [selected, setSelected] = useState(0);
  const screenChoices = useRef<HTMLDivElement>(null);
  function followHotspot(index: number) {
    setSelected(index);
    screenChoices.current?.querySelectorAll("button")[index]?.focus({ preventScroll: true });
  }
  return (
    <section id="screens" className="scroll-mt-28" aria-labelledby="screens-title">
      <ServiceHeading id="screens-title">Product screens</ServiceHeading>
      <div className="page-surface page-surface-alt mt-6 overflow-hidden rounded-2xl border">
        <div ref={screenChoices} role="group" aria-label="Choose a product screen" className="page-band flex flex-wrap gap-2 border-b border-royal/10 p-3">
          {items.map(({ label, image }, index) => (
            <button key={image} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)} className="rounded-lg px-3 py-2 text-left text-sm font-semibold text-royal hover:bg-ice aria-pressed:bg-royal aria-pressed:text-white">{label}</button>
          ))}
        </div>
        <figure className="p-3 sm:p-5">
          <div className="relative">
            <img key={items[selected].image} src={items[selected].image} alt={items[selected].label} loading="lazy" decoding="async" className={`editorial-art w-full bg-ice/60 object-contain ${vicidial && selected === 0 ? "aspect-[72/31]" : "aspect-video"}`} />
            {vicidial && selected === 0 && (
              <>
                <button type="button" aria-label="Explore real-time reports" className="screen-hotspot absolute top-[30%] left-[91%]" onClick={() => followHotspot(4)}>+</button>
                <button type="button" aria-label="Explore campaign management" className="screen-hotspot absolute top-[31%] left-[53%]" onClick={() => followHotspot(5)}>+</button>
              </>
            )}
            {vicidial && <button type="button" className="demo-control absolute right-2 bottom-2" onClick={() => setSelected((selected + 1) % items.length)}>Next screen <ArrowRight className="size-4" aria-hidden="true" /></button>}
          </div>
          <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
            <span>{items[selected].label}</span>
            <a href={items[selected].image} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-royal hover:underline">Open full image <ArrowUpRight className="size-4" aria-hidden="true" /></a>
          </figcaption>
          {vicidial && <p role="status" className="mt-3 text-sm leading-relaxed text-slate-700">{vicidialScreenNotes[selected]}</p>}
        </figure>
      </div>
    </section>
  );
}

function ServiceVideo({ label, image, video }: { label: string; image: string; video: { id: string; start?: number } }) {
  return (
    <section id="video" className="scroll-mt-28" aria-labelledby="video-title">
      <ServiceHeading id="video-title">Watch the walkthrough</ServiceHeading>
      <ProductVideoPlayer label={label} image={image} video={video} />
    </section>
  );
}

function ServiceDetail({ page }: { page: ServicePageInfo }) {
  const reducedMotion = useReducedMotion();
  const content = serviceContent[page.slug];
  const media = serviceMedia[page.slug];
  const related = SERVICE_PAGES.filter((service) => service.slug !== page.slug && service.group === page.group).slice(0, 3);
  const ivr = page.slug === "ivr-solution";
  const architecture = !ivr && page.group === "Telephony";
  const vicidial = page.slug === "custom-vicidial";
  const background = ivr ? "branch" : architecture ? "blueprint" : page.slug === "crm-dialer" ? "blueprint" : page.slug === "call-center-dialer" ? "network" : page.group === "Dialing" ? "wave" : "signal";
  const demo = ivr || vicidial ? undefined : <ServiceDemo slug={page.slug} flow={content.flow} />;
  const sections = [
    ["workflow", "Workflow preview"],
    ["capabilities", "Capabilities"],
    ...(media.gallery ? [["screens", "Product screens"]] : []),
    ...(media.video ? [["video", "Video"]] : []),
    ...(content.faq ? [["questions", "Frequently asked questions"]] : []),
  ];

  return (
    <div className="subpage-theme editorial-page text-slate-dark">
      <section id="top" className="editorial-hero ambient-host pt-32 pb-12 sm:pt-36 sm:pb-16" data-layout={ivr ? "interactive" : page.group === "Telephony" ? "architecture" : page.group === "Dialing" ? "product" : "integration"}>
        <AnimatedBackground variant={background} interaction={background === "wave" ? "scroll" : background === "network" ? "pointer" : "none"} />
        <div className={`${wrap} editorial-hero-grid`}>
          <div>
            <Breadcrumb label={page.label} />
            <h1 className="mt-6 font-display text-[clamp(2.5rem,5.5vw,4.75rem)] font-bold leading-[1.02] tracking-[-.055em]">{page.label}</h1>
            <p className="mt-5 text-xl font-semibold leading-snug text-ice sm:text-2xl">{content.headline}</p>
            <p className="mt-3 max-w-prose leading-relaxed text-ice/80">{content.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a className={primary} href={ivr ? "#ivr-keypad" : "#workflow"}>{ivr ? "Try the keypad" : "Try the workflow"} <ArrowRight className="size-4" aria-hidden="true" /></a>
              {architecture && <a className={darkLink} href="#architecture">Explore the call path <ArrowUpRight className="size-4" aria-hidden="true" /></a>}
              {media.video ? <a className={darkLink} href="#video">Watch video <CirclePlay className="size-4" aria-hidden="true" /></a> : media.live && <a className={darkLink} href="/#live-demo">Live demo <ArrowUpRight className="size-4" aria-hidden="true" /></a>}
            </div>
          </div>
          {ivr ? <div id="ivr-keypad" className="min-w-0 scroll-mt-28"><IvrDemo /></div> : architecture
            ? <div id="architecture" className="min-w-0 scroll-mt-28">{demo}</div>
            : <img src={vicidial ? media.gallery?.[0].image ?? media.hero : media.hero} alt={vicidial ? "VICIdial administrator workspace" : ""} fetchPriority="high" className="editorial-art aspect-[4/3] w-full object-contain" />}
        </div>
      </section>
      {page.slug === "custom-vicidial" && (
        <aside className="page-band border-b border-royal/15" aria-label="Seasonal VICIdial offer">
          <div className={`${wrap} flex flex-wrap items-center justify-between gap-3 py-4`}>
            <p className="text-sm text-slate-dark"><strong className="text-midnight">2026 Christmas offer</strong><span aria-hidden="true"> · </span>60% off eligible custom VICIdial theme projects.</p>
            <a href="https://kingasterisk.com/get-60-off-custom-vicidial-theme/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:underline">
              Check offer details <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </aside>
      )}
      <div className={`${wrap} ambient-host grid min-w-0 gap-10 py-9 sm:gap-16 sm:py-14`}>
        <AnimatedBackground variant={background === "wave" ? "signal" : "light"} zone="body" density="low" opacity={.065} speed={34} />
        <nav aria-label="On this service page" className="editorial-section-nav">
          {sections.map(([id, name]) => (
            <a key={id} href={`#${id}`} className="rounded-lg px-3 py-2 text-sm font-semibold text-royal hover:bg-ice">{name}</a>
          ))}
          <a href={serviceHref()} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-royal hover:bg-ice"><ArrowLeft className="size-4" aria-hidden="true" /> All services</a>
        </nav>
        <div className="grid min-w-0 gap-11 sm:gap-16">
          <WorkflowPreview flow={content.flow} live={media.live} demo={architecture ? undefined : demo} />
          {architecture && <img src={media.hero} alt="" loading="lazy" decoding="async" className="mx-auto aspect-[3/1] w-full bg-pearl object-contain" />}
          <section id="capabilities" className="scroll-mt-28">
            <ServiceHeading>{`What ${page.label} can do`}</ServiceHeading>
            <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
              {content.topics.map(({ title: heading, items }, index) => {
                const Icon = [Network, Radio, Layers3][index % 3];
                return (
                  <motion.article
                    key={heading}
                    initial={reducedMotion ? false : { opacity: 0.75, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.24 }}
                    transition={{ duration: reducedMotion ? 0 : 0.4, ease: "easeOut" }}
                    className="grid gap-5 py-6 sm:py-8 md:grid-cols-[minmax(0,.75fr)_minmax(0,1.4fr)] lg:gap-8"
                  >
                    <div>
                      <span className="page-accent mb-3 grid size-11 place-items-center rounded-xl"><Icon className="size-6" aria-hidden="true" /></span>
                      <h3 className="font-display text-xl font-bold leading-tight text-midnight sm:text-2xl">{heading}</h3>
                    </div>
                    <dl className="grid gap-4 border-l border-sky-brand/40 pl-4 sm:pl-5">
                      {items.map(([name, description]) => (
                        <div key={name}>
                          <dt className="font-semibold text-midnight">{name}</dt>
                          <dd className="mt-1 text-sm leading-relaxed text-slate-600 sm:text-base">{description}</dd>
                        </div>
                      ))}
                    </dl>
                  </motion.article>
                );
              })}
            </div>
          </section>
          {media.gallery && <Screens items={media.gallery} vicidial={vicidial} />}
          {media.video && <ServiceVideo label={page.label} image={media.hero} video={media.video} />}
          {content.faq && (
            <section id="questions" className="scroll-mt-28">
              <ServiceHeading>Frequently asked questions</ServiceHeading>
              <div className="mt-6 grid gap-3">
                {content.faq.map(([question, answer]) => (
                  <details key={question} className="page-surface page-surface-alt group rounded-xl border">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-semibold text-midnight hover:text-royal sm:px-6 [&::-webkit-details-marker]:hidden">{question}<ChevronDown className="size-4 shrink-0 text-royal group-open:rotate-180" aria-hidden="true" /></summary>
                    <p className="border-t border-royal/10 px-4 py-4 leading-relaxed text-slate-700 sm:px-6">{answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}
          <section aria-label="Related services" className="border-t border-royal/10 pt-6">
            <h2 className="font-display text-xl font-bold text-midnight">Related services</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {related.map((service) => <li key={service.slug}><a href={serviceHref(service.slug)} className={outline}>{service.label} <ArrowRight className="size-4" aria-hidden="true" /></a></li>)}
            </ul>
          </section>
        </div>
      </div>
      <ServiceContact />
    </div>
  );
}

export default function ServicesPage({ page }: { page: ServicePageInfo | typeof SERVICES_INDEX }) {
  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: "instant" });
  }, [page.slug]);

  return page.slug ? <ServiceDetail key={page.slug} page={page} /> : <ServicesDirectory />;
}
