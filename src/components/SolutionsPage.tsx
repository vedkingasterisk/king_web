import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, Headphones, Layers3, Network, Workflow } from "lucide-react";
import { solutionContent, type SolutionItem } from "../data/solutionContent";
import { solutionMedia, type SolutionMedia } from "../data/solutionMedia";
import { SOLUTION_PAGES, SOLUTIONS_INDEX, solutionHref, type SolutionPageInfo } from "../data/solutionRoutes";
import { ProductVideoPlayer } from "./ProductVideoPlayer";
import { BrowserCall, SolutionLab } from "./SolutionLab";
import { NetworkDemo } from "./TelephonyDemos";
import { AnimatedBackground } from "./AnimatedBackground";

const wrap = "mx-auto w-full max-w-[1320px] px-4 sm:px-8 lg:px-12";
const heading = "font-display text-[clamp(1.8rem,3vw,3rem)] font-bold leading-tight tracking-tight text-midnight";
const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-midnight transition-colors hover:bg-slate-200";
const outline = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-royal/20 px-4 py-2.5 text-sm font-semibold text-royal transition-colors hover:bg-ice";
const darkLink = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/30 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15";

function Breadcrumb({ name }: { name?: string }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-ice/80">
      <a href="/" className="hover:text-white">Home</a><span aria-hidden="true">/</span>
      {name ? <><a href={solutionHref()} className="hover:text-white">Solutions</a><span aria-hidden="true">/</span><span aria-current="page">{name}</span></> : <span aria-current="page">Solutions</span>}
    </nav>
  );
}

function Chapter({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28">
      <motion.h2
        id={`${id}-title`}
        className={heading}
        initial={reduced ? false : { opacity: 0.45, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: reduced ? 0 : 0.44, ease: "easeOut" }}
      >
        {title}
      </motion.h2>
      <div className="mt-5 sm:mt-7">{children}</div>
    </section>
  );
}

function FeatureGrid({ items }: { items: SolutionItem[] }) {
  return (
    <dl className="divide-y divide-slate-200 border-y border-slate-200">
      {items.map(({ title, text }) => (
        <div key={title} className="grid gap-2 py-4 sm:grid-cols-[minmax(0,.7fr)_minmax(0,1.3fr)] sm:gap-6">
          <dt className="font-display text-lg font-bold text-midnight">{title}</dt>
          <dd className="max-w-prose leading-relaxed text-slate-700">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

function ContactPanel() {
  return (
    <section aria-labelledby="solution-contact-title" className="page-dark grid items-center gap-6 rounded-3xl p-6 text-white sm:p-9 md:grid-cols-[1.4fr_.8fr]">
      <div>
        <h2 id="solution-contact-title" className="font-display text-3xl font-bold tracking-tight">Partner with us</h2>
        <p className="mt-3 max-w-prose leading-relaxed text-ice">Tell us what you use today, where your team gets stuck, and what you want to improve. We’ll use that to discuss a solution for your workflow.</p>
        <a href="/#submit-request" className={`${primary} mt-5`}>Schedule a consultation <ArrowRight className="size-4" aria-hidden="true" /></a>
      </div>
      <img src="/images/kingasterisk/contact.webp" alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-full max-w-sm justify-self-center object-contain" />
    </section>
  );
}

function SolutionsDirectory() {
  const [selected, setSelected] = useState(0);
  const solution = SOLUTION_PAGES[selected];
  const media = solutionMedia[solution.slug];
  const goals = ["Call from any device", "Build a voice system", "Connect a CRM", "Develop a custom product"];
  const icons = [Headphones, Network, Workflow, Layers3];

  return (
    <div className="subpage-theme editorial-page text-slate-dark">
      <section id="top" className="editorial-hero ambient-host pt-32 pb-12 sm:pt-36 sm:pb-16" data-layout="directory">
        <AnimatedBackground variant="contour" interaction="scroll" speed={32} />
        <div className={`${wrap} relative z-10 grid items-center gap-8 md:grid-cols-[1.05fr_1fr] lg:gap-14`}>
          <div>
            <Breadcrumb />
            <h1 className="mt-6 font-display text-[clamp(3rem,7vw,5.6rem)] font-bold leading-none tracking-[-.065em]">Solutions</h1>
            <p className="mt-5 max-w-xl text-xl font-semibold leading-relaxed text-ice sm:text-2xl">Contact center tools shaped around your workflow</p>
            <p className="mt-3 max-w-xl leading-relaxed text-ice/85">Connect your team, voice systems, and customer data with browser calling, VoIP development, CRM integration, or a product built for your operation.</p>
            <a href="#solution-finder" className={`${primary} mt-7`}>Find your solution <ArrowDown className="size-4" aria-hidden="true" /></a>
          </div>
          <img src={solutionMedia.index.hero} alt="" fetchPriority="high" className="aspect-[4/3] w-full rounded-3xl border border-white/20 bg-white/8 p-3 object-contain" />
        </div>
      </section>
      <div className={`${wrap} ambient-host grid gap-11 py-10 sm:gap-16 sm:py-16`}>
        <AnimatedBackground variant="light" zone="body" opacity={.062} speed={34} />
        <Chapter id="solution-finder" title="What can we help you do?">
          <div className="grid overflow-hidden rounded-3xl border border-royal/15 page-surface md:grid-cols-[.8fr_1.4fr]">
            <div role="group" aria-label="Choose a business goal" className="page-band grid content-start gap-2 p-4 sm:p-6">
              {goals.map((goal, index) => {
                const Icon = icons[index];
                return <button key={goal} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)} className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-2.5 text-left font-semibold text-[var(--page-ink)] hover:bg-white/60 aria-pressed:bg-[var(--page-ink)] aria-pressed:text-white"><Icon className="size-5 shrink-0" aria-hidden="true" />{goal}</button>;
              })}
            </div>
            <div key={solution.slug} className="solution-state-change grid items-center gap-4 p-5 min-[560px]:grid-cols-[1.15fr_.85fr] sm:p-7">
              <div>
                <h3 className="font-display text-2xl font-bold text-midnight">{solution.label}</h3>
                <p className="mt-2 leading-relaxed text-slate-700">{solution.description}</p>
                <a href={solutionHref(solution.slug)} className={`${outline} mt-4`}>Explore this solution <ArrowRight className="size-4" aria-hidden="true" /></a>
              </div>
              <img src={media.directoryImage ?? media.hero} alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-full object-contain" />
            </div>
          </div>
        </Chapter>
        <Chapter id="all-solutions" title="Explore all four solutions">
          <ul className="divide-y divide-slate-200 border-y border-slate-200">
            {SOLUTION_PAGES.map((page, index) => {
              const Icon = icons[index];
              return (
                <li key={page.slug}>
                  <a href={solutionHref(page.slug)} className="group grid items-center gap-3 py-6 hover:bg-pearl sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_auto] sm:gap-5">
                    <h3 className="flex items-center gap-3 font-display text-xl font-bold text-midnight"><Icon className="size-5 shrink-0 text-royal" aria-hidden="true" />{page.label}</h3>
                    <p className="max-w-prose text-slate-700">{page.description}</p>
                    <ArrowRight className="size-5 text-royal motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ul>
        </Chapter>
        <ContactPanel />
      </div>
    </div>
  );
}

function ScreensGallery({ items }: { items: NonNullable<SolutionMedia["gallery"]> }) {
  const [selected, setSelected] = useState(0);
  const current = items[selected];
  function move(direction: -1 | 1) {
    setSelected((index) => (index + direction + items.length) % items.length);
  }
  return (
    <Chapter id="screens" title="Explore the product screens">
      <div className="page-surface page-surface-alt overflow-hidden rounded-3xl border">
        <div className="grid gap-3 p-3 sm:p-5 lg:grid-cols-[minmax(10rem,.65fr)_minmax(0,2fr)]">
          <div role="group" aria-label="Choose a screenshot" className="flex gap-1 overflow-x-auto pb-2 lg:grid lg:content-start lg:overflow-visible lg:pb-0">
            {items.map(({ label, src }, index) => (
              <button key={src} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)} className="shrink-0 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-[var(--page-ink)] hover:bg-white/70 aria-pressed:bg-[var(--page-ink)] aria-pressed:text-white">{label}</button>
            ))}
          </div>
          <figure className="min-w-0">
            <img key={current.src} src={current.src} alt={current.label} loading="lazy" decoding="async" className="solution-state-change h-[min(56svh,33rem)] w-full rounded-2xl bg-midnight/95 p-2 object-contain sm:p-4" />
            <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => move(-1)} aria-label="Previous screenshot" className={outline}><ChevronLeft className="size-4" aria-hidden="true" /></button>
                <button type="button" onClick={() => move(1)} aria-label="Next screenshot" className={outline}><ChevronRight className="size-4" aria-hidden="true" /></button>
                <span role="status" className="text-sm font-semibold text-slate-700">{selected + 1} of {items.length} · {current.label}</span>
              </div>
              <a href={current.src} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-royal hover:underline">Open full image <ArrowUpRight className="size-4" aria-hidden="true" /></a>
            </figcaption>
          </figure>
        </div>
      </div>
    </Chapter>
  );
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

const browserStages = [
  ["Open the browser", "Start in a supported browser and open the dialer workspace.", 6],
  ["Access the calling interface", "Sign in and review the customer information available to the agent.", 0],
  ["Receive a call", "An incoming call opens the calling workspace so the agent can see the context.", 5],
  ["Manage the conversation", "Use the call controls to mute, hold, resume, or end the conversation.", 1],
  ["Complete the workflow", "Record the outcome and return to the next contact or task.", 2],
] as const;

function BrowserJourney({ gallery }: { gallery: NonNullable<SolutionMedia["gallery"]> }) {
  const [stage, setStage] = useState(0);
  const screen = gallery[browserStages[stage][2]];
  return (
    <section aria-label="Browser calling journey" className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)]">
      <figure className="demo-stage hidden min-w-0 p-4 lg:sticky lg:top-32 lg:block">
        <img key={screen.src} src={screen.src} alt={screen.label} loading="lazy" decoding="async" className="editorial-art aspect-video w-full object-contain" />
        <figcaption className="mt-3 text-sm font-semibold text-royal">{screen.label}</figcaption>
      </figure>
      <ol className="grid gap-5">
        {browserStages.map(([title, text, index], step) => (
          <motion.li key={title} viewport={{ margin: "-35% 0px -35% 0px", amount: .28 }} onViewportEnter={() => setStage(step)} className="grid content-center gap-2 border-t border-slate-200 py-5 lg:min-h-[30vh]">
            <h3 className="font-display text-xl font-bold text-midnight">{title}</h3>
            <p className="leading-relaxed text-slate-700">{text}</p>
            <img src={gallery[index].src} alt={gallery[index].label} loading="lazy" decoding="async" className="mt-3 aspect-video w-full bg-pearl object-contain lg:hidden" />
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

function SolutionDetail({ page }: { page: SolutionPageInfo }) {
  const content = solutionContent[page.slug];
  const media = solutionMedia[page.slug];
  const mobile = page.slug === "browser-based-mobile-dialer";
  const voip = page.slug === "voip-development";
  const crm = page.slug === "crm-development";
  const custom = page.slug === "custom-product-development";
  const links = [
    ["overview", "Overview"],
    ["features", "Features"],
    ["try", custom ? "Product options" : "Interactive preview"],
    ...(media.gallery ? [["screens", "Product screens"]] : []),
    ...(voip ? [["partner", "Why KingAsterisk"], ["process", "Development phases"]] : []),
    ...(crm ? [["integration", "Dialer integration"], ["platforms", "CRM platforms"]] : []),
    ...(custom ? [["custom-crm", "Custom CRM development"]] : []),
    ...(media.video ? [["video", "Video walkthrough"]] : []),
    ["benefits", "Benefits"],
  ];

  return (
    <div className="subpage-theme editorial-page text-slate-dark">
      <section id="top" className="editorial-hero ambient-host pt-32 pb-12 sm:pt-36 sm:pb-16" data-layout={mobile ? "interactive" : voip ? "architecture" : crm ? "integration" : "product"}>
        <AnimatedBackground variant={mobile ? "signal" : voip ? "network" : "blueprint"} interaction={voip ? "pointer" : "none"} speed={29} />
        <div className={`${wrap} editorial-hero-grid`}>
          <div>
            <Breadcrumb name={page.label} />
            <h1 className="mt-6 font-display text-[clamp(2.5rem,5.3vw,5rem)] font-bold leading-[1.02] tracking-[-.055em]">{page.label}</h1>
            <p className="mt-4 max-w-xl text-xl font-semibold leading-snug text-ice sm:text-2xl">{content.headline}</p>
            <p className="mt-3 max-w-prose leading-relaxed text-ice/85">{content.description}</p>
            <ul className="mt-5 grid gap-2 text-sm font-medium text-ice sm:grid-cols-2">
              {content.highlights.map((point) => <li key={point} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-sky-brand" aria-hidden="true" />{point}</li>)}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#try" className={primary}>{custom ? "Explore product options" : "Try the interactive preview"} <ArrowRight className="size-4" aria-hidden="true" /></a>
              <a href={media.video ? "#video" : "/#submit-request"} className={darkLink}>{media.video ? "Watch the video" : "Discuss your project"} <ArrowUpRight className="size-4" aria-hidden="true" /></a>
            </div>
          </div>
          {mobile ? <div id="try" className="min-w-0 scroll-mt-28"><BrowserCall /></div> : voip ? (
            <NetworkDemo title="Follow a sample voice connection" stages={[["Browser endpoint", "A browser starts the call and negotiates a media session."], ["Telephony server", "The server applies the dial plan and chooses the next hop."], ["Connected system", "The configured queue or extension receives the call."], ["Media stream", "The participants exchange voice through the negotiated media path."]]} />
          ) : <img src={media.hero} alt="" fetchPriority="high" className="editorial-art aspect-[4/3] w-full object-contain" />}
        </div>
      </section>
      <div className={`${wrap} ambient-host grid min-w-0 gap-9 py-9 sm:py-14`}>
        <AnimatedBackground variant={mobile ? "wave" : "light"} zone="body" density="low" opacity={.06} speed={33} />
        <nav aria-label="On this solution page" className="editorial-section-nav">
          {links.map(([id, label]) => <a key={id} href={`#${id}`} className="rounded-lg px-3 py-2 text-sm font-semibold text-[var(--page-ink)] hover:bg-white/70">{label}</a>)}
          <a href={solutionHref()} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[var(--page-ink)] hover:bg-white/70"><ArrowLeft className="size-4" aria-hidden="true" /> All solutions</a>
        </nav>
        <div className="grid min-w-0 gap-10 sm:gap-14">
          <Chapter id="overview" title={content.overview.title}>
            <p className="max-w-prose text-lg leading-relaxed text-slate-700">{content.overview.text}</p>
            {content.resource && <a className={`${outline} mt-4`} href={content.resource.href}>{content.resource.label} <ArrowUpRight className="size-4" aria-hidden="true" /></a>}
          </Chapter>
          {crm && <Chapter id="try" title="See caller information appear in the CRM"><SolutionLab slug={page.slug} /></Chapter>}
          {voip && <img src={media.hero} alt="" loading="lazy" decoding="async" className="mx-auto aspect-[3/1] w-full bg-pearl object-contain" />}
          {mobile && media.gallery && <><BrowserJourney gallery={media.gallery} /><ScreensGallery items={media.gallery} /></>}
          {mobile && (
            <Chapter id="mobile-access" title="Instant calling from a smartphone">
              <p className="max-w-prose leading-relaxed text-slate-700">Open the dialer in a supported phone browser, sign in, and give the browser access to your audio device when required. Agents can reach customer records and call controls from the same workspace.</p>
            </Chapter>
          )}
          <Chapter id="features" title={content.featureTitle}><FeatureGrid items={content.features} /></Chapter>
          {voip && media.photos && (
            <>
              <Chapter id="partner" title="Why work with KingAsterisk on VoIP?">
                <FeatureGrid items={[
                  { title: "Asterisk expertise", text: "Use Asterisk development and integration experience for custom call flows and deployment needs." },
                  { title: "Tailored systems", text: "Design for the size of your team and the features your business actually uses." },
                  { title: "Ongoing support", text: "Discuss monitoring, incident response, and maintenance for the deployment." },
                ]} />
                <details className="mt-4">
                  <summary className="cursor-pointer font-semibold text-royal">View the VoIP support overview</summary>
                  <img src={media.photos[0]} alt="Original overview of Asterisk expertise, tailored design, and ongoing support" loading="lazy" decoding="async" className="mt-3 w-full rounded-2xl bg-white/75 p-3" />
                </details>
              </Chapter>
              <DeliveryProcess diagram={media.photos[1]} />
            </>
          )}
          {crm && media.gallery && (
            <>
              <Chapter id="custom-crm" title="Custom CRM development">
                <p className="max-w-prose leading-relaxed text-slate-700">Build a centralized workspace for leads, conversations, opportunities, and sales activity, with reporting and permissions tailored to the roles on your team.</p>
              </Chapter>
              <ScreensGallery items={media.gallery} />
              <Chapter id="integration" title="Integrate your dialer with your CRM">
                <FeatureGrid items={[
                  { title: "Click-to-call", text: "Place calls directly from the relevant customer record." },
                  { title: "Automatic call logging", text: "Save the outcome and call activity against the record." },
                  { title: "Call and sales visibility", text: "Report on activity and outcomes in the context of the customer and sales workflow." },
                ]} />
              </Chapter>
              <CrmPlatforms />
            </>
          )}
          {custom && media.photos && (
            <Chapter id="custom-crm" title="Developing a custom CRM for your team">
              <div className="page-surface page-surface-warm grid items-center gap-5 rounded-2xl border p-5 md:grid-cols-2 sm:p-7">
                <p className="leading-relaxed text-slate-700">Assess needs and define the features users depend on. Build a scalable CRM around those workflows, connect it to existing tools, and plan support and data access for the rollout.</p>
                <img src={media.photos[0]} alt="Custom CRM planning covers needs assessment, scalable solutions, feature development, integrations, support, and data security" loading="lazy" decoding="async" className="w-full rounded-xl bg-white/85 p-2" />
              </div>
            </Chapter>
          )}
          {!mobile && !crm && <Chapter id="try" title={custom ? "Custom product development options" : "Explore the workflow"}>
            {custom && <div className="mb-6"><NetworkDemo title="Explore the development process" stages={[["Discovery", "Identify who uses the product, what they need to do, and what systems it must connect to."], ["Design", "Map the workflow and review the proposed screens with the users."], ["Development", "Build the interface, calling logic, and integrations around the agreed workflow."], ["Testing", "Validate the call flows, permissions, data handling, and recovery paths."], ["Deployment", "Roll out the product in your environment and document handover and support."]]} /></div>}
            <SolutionLab slug={page.slug} />
          </Chapter>}
          {media.video && <Chapter id="video" title="Watch the walkthrough"><ProductVideoPlayer label={page.label} image={media.hero} video={{ id: media.video }} /></Chapter>}
          <Chapter id="benefits" title={content.benefitTitle}><FeatureGrid items={content.benefits} /></Chapter>
          {mobile && media.photos && (
            <Chapter id="efficiency" title="Make everyday browser calling easier">
              <img src={media.photos[0]} alt="Simplify calling and help mobile teams connect with customers faster using a browser dialer" loading="lazy" decoding="async" className="w-full rounded-2xl" />
            </Chapter>
          )}
          <ContactPanel />
        </div>
      </div>
    </div>
  );
}

export default function SolutionsPage({ page }: { page: SolutionPageInfo | typeof SOLUTIONS_INDEX }) {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, [page.slug]);

  return page.slug ? <SolutionDetail key={page.slug} page={page} /> : <SolutionsDirectory />;
}
