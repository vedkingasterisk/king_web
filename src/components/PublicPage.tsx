import { SendInquiry } from "./SendInquiry";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { contactDraft } from "../data/contactDraft";
import type { PublicPageInfo } from "../data/publicRoutes";
import { SITE_META } from "../data/siteData";
import { PortfolioProject } from "./PortfolioProject";
import { PortfolioPage } from "./PortfolioPage";
import { PublicFrame } from "./PublicFrame";

const mapEmbed = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d117481.35380870129!2d72.58477689599515!3d23.049742752351047!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395e871f5c655555%3A0xcd95ed5013ec6da8!2sKingAsterisk%20Technologies!5e0!3m2!1sen!2sin!4v1704959093631!5m2!1sen!2sin";
const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE_META.brand + ", " + SITE_META.address)}`;
const methods = [
  { title: "Email address", icon: Mail, label: SITE_META.email, href: `mailto:${SITE_META.email}` },
  ...SITE_META.phones.map(phone => ({ ...phone, title: "Office number", icon: Phone })),
  { title: "WhatsApp", icon: MessageCircle, ...SITE_META.whatsapp },
];

function Directory({ ready }: { ready: boolean }) {
  const [hover, setHover] = useState<number>();
  const [focus, setFocus] = useState<number>();
  const active = hover ?? focus;
  return <section className="reach-us" aria-labelledby="reach-title">
    <h2 id="reach-title">Get in touch</h2>
    <svg className="phone-trace" aria-hidden="true" viewBox="0 0 56 400" preserveAspectRatio="none" fill="none" strokeWidth="2">
      <path d="M2 24H10L14 14L20 35L26 7L32 27L36 24H46" />
      {methods.map(({href}, i) => {
        const y = 92 + i * 88;
        const path = `M36 24 H39 Q47 24 47 32 V46 Q47 54 39 54 H26 Q18 54 18 62 V${y-9} Q18 ${y} 27 ${y} H50`;
        const branch = ready && (i === 0 || i === methods.length - 1);
        return <g key={href}>
          <path d={path} />
          <circle cx="50" cy={y} r="3" />
          {(active === i || branch) && <path d={path} className="trace-on" pathLength="1" />}
        </g>;
      })}
    </svg>
    {methods.map(({ title, icon: Icon, href, label }, i) =>
      <a data-guide-id="details" key={href} href={href} data-active={active === i}
        onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(undefined)}
        onFocus={() => setFocus(i)} onBlur={() => setFocus(undefined)}>
        <Icon size={20} aria-hidden="true" />
        <span><span className="public-kicker">{title}</span>{label}</span>
        <ArrowUpRight size={18} aria-hidden="true" />
      </a>)}
  </section>;
}

const messages = {
  name: "Enter your name.",
  email: "Enter a valid email address.",
  phone: "Enter a phone number with at least one digit.",
};
type Field = keyof typeof messages;
const fields = Object.keys(messages) as Field[];

function ContactForm({ onReady }: { onReady: (ready: boolean) => void }) {
  const [draft, setDraft] = useState<ReturnType<typeof contactDraft>>();
  const [invalid, setInvalid] = useState<Field[]>([]);
  const actions = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (draft) actions.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [draft]);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const errors = fields.filter(name => !(form.elements.namedItem(name) as HTMLInputElement).validity.valid);
    setInvalid(errors);
    if (errors.length) {
      (form.elements.namedItem(errors[0]) as HTMLInputElement).focus();
      return;
    }
    const data = new FormData(form);
    setDraft(contactDraft({
      name: String(data.get("name")).trim(),
      email: String(data.get("email")).trim(),
      phone: String(data.get("phone")).trim(),
      message: String(data.get("message")).trim(),
    }));
    onReady(true);
  }

  return <section id="inquiry" aria-labelledby="callback-title">
    <h2 data-guide-id="inquiry" id="callback-title">Request a callback</h2>
    <p>Tell us about your project or ask a question. Prepare your inquiry here, then choose email or WhatsApp to send it.</p>
    <form onSubmit={submit} noValidate onChange={event => {
      if (draft) { setDraft(undefined); onReady(false); }
      const input = event.target;
      if (input instanceof HTMLInputElement && input.validity.valid)
        setInvalid(previous => previous.filter(field => field !== input.name));
    }}>
      {fields.map(name => {
        const error = invalid.includes(name);
        const type = name === "phone" ? "tel" : name === "email" ? "email" : "text";
        return <div key={name} className="public-field">
          <label htmlFor={"callback-"+name}>{name === "phone" ? "Phone" : name === "email" ? "Email" : "Name"} <span aria-hidden="true">*</span></label>
          <input id={"callback-"+name} name={name} type={type} autoComplete={name === "phone" ? "tel" : name}
            maxLength={{name:120, email:254, phone:32}[name]} required
            pattern={name === "name" ? ".*\\S.*" : name === "phone" ? ".*\\d.*" : undefined}
            aria-invalid={error || undefined} aria-describedby={error ? name+"-error" : undefined} />
          {error && <span id={name+"-error"} role="alert">{messages[name]}</span>}
        </div>;
      })}
      <label className="public-field">Comment or message (optional)
        <textarea name="message" rows={3} maxLength={3000} />
      </label>
      <button data-guide-id="prepare" type="submit" className="inquiry-action">Prepare inquiry <ArrowRight size={17} aria-hidden="true" /></button>
<SendInquiry />
    </form>
    {draft && <div className="draft-ready" ref={actions}>
      <p role="status">Your draft is ready. Choose how to send it.</p>
      <a href={draft.mailtoHref} className="public-link">Send via email <Mail size={17} aria-hidden="true" /></a>
      <a href={draft.whatsappHref} target="_blank" rel="noreferrer" className="public-link">Continue on WhatsApp <MessageCircle size={17} aria-hidden="true" /></a>
    </div>}
  </section>;
}

function Office() {
  const [showMap, setShowMap] = useState(false);
  return <section className="visit-office">
    <img src="/images/kingasterisk/contact-office-hero.webp" alt="" loading="lazy" decoding="async" />
    <div>
      <h2>Visit our office</h2>
      <address>{SITE_META.brand}<br />{SITE_META.address}</address>
      <a href={directions} target="_blank" rel="noreferrer" className="public-link">Open in Google Maps <ArrowUpRight size={18} /></a>
    </div>
    <div className="visit-map">
      {showMap ? <iframe title="Map of KingAsterisk Technologies in Ahmedabad" src={mapEmbed}
        referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /> :
        <button type="button" onClick={() => setShowMap(true)} className="inquiry-action"><MapPin size={18} />Load office map</button>}
    </div>
  </section>;
}

function ContactPage() {
  const [ready, setReady] = useState(false);
  return <PublicFrame title="Contact Us">
    <div className="conversation-layout">
      <div className="public-enter">
        <h1>Contact Us</h1>
        <p>Talk with KingAsterisk about contact center software, project quotes, or technical support.</p>
        <a data-guide-id="callback" className="public-link" href="#inquiry">Request a callback <ArrowDown size={16} /></a>
        <Directory ready={ready} />
      </div>
      <ContactForm onReady={setReady} />
    </div>
    <Office />
  </PublicFrame>;
}

export default function PublicPage({ page }: { page: PublicPageInfo }) {
  if ("project" in page) return <PortfolioProject project={page.project}/>;
  return page.slug === "portfolios" ? <PortfolioPage /> : <ContactPage />;
}
