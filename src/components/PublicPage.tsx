import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, Expand, Mail, MapPin, MessageCircle, Phone, X } from "lucide-react";
import { contactDraft } from "../data/contactDraft";
import { portfolioSections } from "../data/portfolioContent";
import type { PublicPageInfo } from "../data/publicRoutes";
import { SITE_META } from "../data/siteData";
import { EnterView } from "./EnterView";
import { PublicPageHero, publicButton, publicHeading, publicOutline, publicWrap } from "./PublicPageHero";

type Project = (typeof portfolioSections)[number]["projects"][number];

function PortfolioPage() {
  const [category, setCategory] = useState("");
  const [preview, setPreview] = useState<Project>();
  const dialog = useRef<HTMLDialogElement>(null);
  const sections = category ? portfolioSections.filter(({ title }) => title === category) : portfolioSections;
  const count = sections.reduce((total, { projects }) => total + projects.length, 0);

  function openPreview(project: Project) {
    setPreview(project);
    dialog.current?.showModal();
  }

  return (
    <div className="subpage-theme editorial-page">
      <PublicPageHero title="Portfolio" description="See how we adapt dialers, CRM, telephony, and billing software to the teams who use them." image="/images/kingasterisk/service-call-center-dialer-screen-2.webp" destination="#projects" action="Explore our work" layout="product" />
      <div className={`${publicWrap} space-y-12 py-10 sm:space-y-16 sm:py-16`}>
        <section id="projects" aria-labelledby="portfolio-title" className="scroll-mt-28">
          <EnterView className="page-surface rounded-3xl border p-5 sm:p-8">
            <h2 id="portfolio-title" className={publicHeading}>Our Portfolio</h2>
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter portfolio projects">
              {["", ...portfolioSections.map(({ title }) => title)].map((title) => (
                <button key={title} type="button" aria-pressed={category === title} onClick={() => setCategory(title)} className="min-h-11 rounded-full border border-royal/20 bg-white/65 px-4 py-2 text-sm font-bold text-royal hover:bg-ice aria-pressed:border-royal aria-pressed:bg-royal aria-pressed:text-white">
                  {title || "All projects"}
                </button>
              ))}
            </div>
            <p role="status" className="mt-4 text-sm font-medium text-slate-700">{count} {count === 1 ? "project" : "projects"}</p>
          </EnterView>
          <div className="mt-8 space-y-10">
            {sections.map(({ title, projects }) => (
              <section key={title} aria-label={title}>
                <h3 className="mb-4 font-display text-2xl font-bold tracking-tight text-midnight sm:text-3xl">{title}</h3>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {projects.map((project, index) => (
                    <article key={project.url} className={`public-card page-surface flex min-w-0 flex-col overflow-hidden rounded-2xl border ${index % 2 ? "page-surface-alt" : ""}`}>
                      <button type="button" onClick={() => openPreview(project)} aria-label={`Enlarge image for ${project.title}`} className="group relative grid w-full place-items-center overflow-hidden bg-midnight/10 p-2.5">
                        <img src={project.image} alt="" loading="lazy" decoding="async" className="aspect-[16/9] w-full rounded-lg object-contain transition-transform duration-500 motion-safe:group-hover:scale-[1.04]" />
                        <Expand className="absolute right-3 bottom-3 size-9 rounded-full bg-midnight/90 p-2 text-white" aria-hidden="true" />
                      </button>
                      <div className="flex flex-1 flex-col items-start gap-2 px-4 py-4 sm:px-5">
                        <h4 className="font-display text-lg font-bold text-midnight">{project.title}</h4>
                        <a href={project.url} className="mt-auto inline-flex min-h-10 items-center gap-2 text-sm font-bold text-royal hover:underline" aria-label={`View project: ${project.title}`}>View project <ArrowUpRight className="size-4" aria-hidden="true" /></a>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>
        <EnterView as="section" className="page-dark grid items-center gap-6 rounded-3xl p-6 text-white sm:p-9 md:grid-cols-[1.2fr_.8fr]">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight">Partner with us</h2>
            <p className="mt-3 max-w-prose leading-relaxed text-ice">Tell us about your contact center and the customer experience you want to deliver. We can help you choose or customize a solution around that workflow.</p>
            <a href="/contact/" className={`${publicButton} mt-5`}>Schedule a consultation <ArrowRight className="size-4" aria-hidden="true" /></a>
          </div>
          <img src="/images/kingasterisk/contact.webp" alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-full max-w-xs justify-self-center object-contain" />
        </EnterView>
      </div>
      <dialog ref={dialog} onClose={() => setPreview(undefined)} aria-labelledby="project-preview-title" className="m-auto max-h-[92dvh] w-[min(94vw,68rem)] max-w-none overflow-auto rounded-2xl border border-white/20 bg-midnight p-4 text-white backdrop:bg-[#020a15]/85 sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h2 id="project-preview-title" className="font-display text-xl font-bold">{preview?.title}</h2>
          <form method="dialog"><button type="submit" aria-label="Close preview" className="grid size-11 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"><X className="size-5" aria-hidden="true" /></button></form>
        </div>
        {preview && <img src={preview.image} alt={`Project artwork for ${preview.title}`} className="max-h-[70dvh] w-full object-contain" />}
      </dialog>
    </div>
  );
}

const mapEmbed = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d117481.35380870129!2d72.58477689599515!3d23.049742752351047!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e871f5c655555%3A0xcd95ed5013ec6da8!2sKingAsterisk%20Technologies!5e0!3m2!1sen!2sin!4v1704959093631!5m2!1sen!2sin";
const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE_META.brand + ", " + SITE_META.address)}`;
const contactMethods = [
  { title: "Location", icon: MapPin, links: [{ label: SITE_META.address, href: directions }] },
  { title: "Email address", icon: Mail, links: [{ label: SITE_META.email, href: `mailto:${SITE_META.email}` }] },
  { title: "Office numbers", icon: Phone, links: SITE_META.phones },
  { title: "WhatsApp number", icon: MessageCircle, links: [SITE_META.whatsapp] },
];

function ContactForm() {
  const [draft, setDraft] = useState<ReturnType<typeof contactDraft>>();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setDraft(contactDraft({
      name: String(data.get("name")).trim(),
      email: String(data.get("email")).trim(),
      phone: String(data.get("phone")).trim(),
      message: String(data.get("message")).trim(),
    }));
  }

  return (
    <EnterView as="section" id="inquiry" className="page-surface page-surface-warm grid scroll-mt-28 gap-6 rounded-3xl border p-5 sm:p-8 md:grid-cols-[.85fr_1.15fr] lg:p-10">
      <div>
        <h2 className={publicHeading}>Request a callback</h2>
        <p className="mt-3 max-w-md leading-relaxed text-slate-700">Ask a question, tell us about a project, or share the best number to reach you. You can send your inquiry by email or WhatsApp.</p>
      </div>
      <div>
        <form onSubmit={submit} onChange={() => setDraft(undefined)} className="grid gap-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <label className="public-field">Name <input name="name" autoComplete="name" maxLength={120} pattern={".*\\S.*"} required /></label>
            <label className="public-field">Email <input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
          </div>
          <label className="public-field">Phone <input name="phone" type="tel" autoComplete="tel" maxLength={32} pattern={".*\\d.*"} required /></label>
          <label className="public-field">Comment or message (optional)<textarea name="message" rows={4} maxLength={3000} /></label>
          <button type="submit" className={`${publicButton} justify-self-start`}>Prepare inquiry <ArrowRight className="size-4" aria-hidden="true" /></button>
        </form>
        {draft && (
          <div className="mt-4 rounded-2xl border border-royal/15 bg-white/65 p-4">
            <p role="status" className="mb-3 font-semibold text-midnight">Your draft is ready. Choose how to send it.</p>
            <div className="flex flex-wrap gap-2">
              <a href={draft.mailtoHref} className={publicOutline}>Send via email <Mail className="size-4" aria-hidden="true" /></a>
              <a href={draft.whatsappHref} target="_blank" rel="noreferrer" className={publicOutline}>Continue on WhatsApp <MessageCircle className="size-4" aria-hidden="true" /></a>
            </div>
          </div>
        )}
      </div>
    </EnterView>
  );
}

function ContactPage() {
  const [showMap, setShowMap] = useState(false);
  return (
    <div className="subpage-theme editorial-page">
      <PublicPageHero title="Contact Us" description="Talk with KingAsterisk about contact center software, project quotes, or technical support." image="/images/kingasterisk/contact-office-hero.webp" destination="#inquiry" action="Request a callback" layout="support" />
      <div className={`${publicWrap} space-y-8 py-10 sm:space-y-12 sm:py-16`}>
        <div className="grid items-stretch gap-5 md:grid-cols-[1fr_1fr]">
          <EnterView as="section" className="page-surface rounded-3xl border p-5 sm:p-7">
            <h2 className={publicHeading}>Get in touch</h2>
            <dl className="mt-5 grid gap-3 min-[540px]:grid-cols-2">
              {contactMethods.map(({ title, icon: Icon, links }) => (
                <div key={title} className="min-w-0 rounded-2xl border border-royal/12 bg-white/65 p-4">
                  <dt className="mb-2 flex items-center gap-2 font-bold text-midnight"><Icon className="size-4 shrink-0 text-royal" aria-hidden="true" />{title}</dt>
                  {links.map(({ label, href }) => <dd key={href}><a href={href} className="block py-1 text-sm font-medium text-royal [overflow-wrap:anywhere] hover:underline">{label}</a></dd>)}
                </div>
              ))}
            </dl>
          </EnterView>
          <EnterView as="section" className="page-dark flex flex-col rounded-3xl p-5 text-white sm:p-7">
            <h2 className="font-display text-[clamp(1.8rem,3.4vw,3.2rem)] font-bold tracking-tight">Address</h2>
            <div className="relative mt-4 min-h-[16rem] flex-1 overflow-hidden rounded-2xl border border-white/20">
              {showMap ? (
                <iframe title="Map of KingAsterisk Technologies in Ahmedabad" src={mapEmbed} referrerPolicy="strict-origin-when-cross-origin" allowFullScreen className="absolute inset-0 size-full border-0 bg-white" />
              ) : (
                <div className="public-map grid h-full min-h-[16rem] place-content-center items-center justify-items-center gap-3 p-5 text-center">
                  <MapPin className="size-9 text-[#FFBC78]" aria-hidden="true" />
                  <p className="font-bold">KingAsterisk Technologies, Ahmedabad</p>
                  <button type="button" onClick={() => setShowMap(true)} className={publicButton}>Load office map</button>
                </div>
              )}
            </div>
            <a href={directions} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-2 self-start font-semibold text-ice hover:underline">Open in Google Maps <ArrowUpRight className="size-4" aria-hidden="true" /></a>
          </EnterView>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}

export default function PublicPage({ page }: { page: PublicPageInfo }) {
  return page.slug === "portfolios" ? <PortfolioPage /> : <ContactPage />;
}
