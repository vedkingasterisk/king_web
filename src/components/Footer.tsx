import {useState} from "react";
import {snapshot} from "../snapshot";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import {
  FOOTER_COMPANY_LINKS,
  FOOTER_LEGAL_LINKS,
  FOOTER_SERVICE_LINKS,
  SITE_META,
} from "../data/siteData";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  const [allowed,setAllowed]=useState(()=>{
    try{return localStorage.getItem('king-analytics')==='on'||!snapshot.consent&&localStorage.getItem('king-analytics')!=='off'}catch{return false}
  });
  const profiles = Object.entries<string>(snapshot.sections.socialProfiles ?? {}).filter(([, url]) => url);
  return (
    <footer className="relative border-t border-royal/15 bg-linear-to-b from-ice to-white pt-16 pb-10 text-slate-dark sm:pt-20">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <a href="#top" aria-label="KingAsterisk Technologies">
              <BrandLogo variant="light" />
            </a>
            <p className="mt-5 max-w-sm text-[14.5px] leading-[1.75] text-slate-700">
              {SITE_META.tagline}
            </p>
            {profiles.length > 0 && <nav aria-label="Social profiles" className="mt-4 flex flex-wrap gap-3 text-sm text-royal">
              {profiles.map(([network, url]) => <a key={network} href={url} target="_blank" rel="noopener noreferrer" className="hover:underline">{network}</a>)}
            </nav>}
            <div className="mt-6 flex items-start gap-2.5 text-[13.5px] leading-relaxed text-slate-700">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-royal" />
              <span>{SITE_META.address}</span>
            </div>
            <div className="mt-6">
              <a
                href={SITE_META.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-royal/25 bg-white px-4 py-2.5 text-[13px] font-semibold text-royal transition-colors hover:border-royal hover:bg-ice"
              >
                <span>Open Live Demo Portal</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Company Links */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] font-semibold tracking-[0.2em] text-royal uppercase">
              Company
            </h3>
            <ul className="mt-5 space-y-2.5 text-[14px]">
              {FOOTER_COMPANY_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target={link.href.startsWith("/") ? undefined : "_blank"}
                    rel={link.href.startsWith("/") ? undefined : "noopener noreferrer"}
                    className="text-slate-700 transition-colors hover:text-royal"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services & Solutions Links */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] font-semibold tracking-[0.2em] text-royal uppercase">
              Services &amp; Solutions
            </h3>
            <ul className="mt-5 space-y-2.5 text-[14px]">
              {FOOTER_SERVICE_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target={link.href.startsWith("/") ? undefined : "_blank"}
                    rel={link.href.startsWith("/") ? undefined : "noopener noreferrer"}
                    className="text-slate-700 transition-colors hover:text-royal"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li><a href="/services/" className="font-semibold text-royal hover:underline">View all services</a></li>
              <li><a href="/solutions/" className="font-semibold text-royal hover:underline">View all solutions</a></li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] font-semibold tracking-[0.2em] text-royal uppercase">
              Contact Details
            </h3>
            <div className="mt-5 space-y-3.5 text-[14px]">
              <a
                href={`mailto:${SITE_META.email}`}
                className="flex items-center gap-2.5 text-slate-700 transition-colors hover:text-royal"
              >
                <Mail className="h-4 w-4 shrink-0 text-royal" />
                <span>{SITE_META.email}</span>
              </a>
              {SITE_META.phones.map((phone) => (
                <a
                  key={phone.href}
                  href={phone.href}
                  className="flex items-center gap-2.5 text-slate-700 transition-colors hover:text-royal"
                >
                  <Phone className="h-4 w-4 shrink-0 text-royal" />
                  <span>{phone.label}</span>
                </a>
              ))}
              <a
                href={SITE_META.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-slate-700 transition-colors hover:text-orange-800"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-orange-700" />
                <span>WhatsApp: {SITE_META.whatsapp.label}</span>
              </a>
            </div>
          </div>
        </div>

        <aside aria-label="Software and service availability" className="mt-8 rounded-xl border-l-4 border-orange-brand bg-ice px-5 py-4 text-sm leading-relaxed text-slate-700">
          <p className="font-semibold text-midnight">We specialize in client-server contact center dialer software.</p>
          <p>We do not supply VoIP routes, DIDs, servers or other hardware. We do not offer dialers for rent.</p>
        </aside>

        {/* Legal & Copyright Bar */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-royal/15 pt-7 text-[12.5px] text-slate-600 lg:flex-row lg:items-center">
          <div className="space-y-1">
            <p>{SITE_META.copyright}</p>
            <p className="text-slate-600">{SITE_META.trademark}</p>
          </div>
          <nav aria-label="Legal Navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {FOOTER_LEGAL_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.href.startsWith("/") ? undefined : "_blank"}
                rel={link.href.startsWith("/") ? undefined : "noopener noreferrer"}
                className="text-slate-600 transition-colors hover:text-royal"
              >
                {link.label}
              </a>
            ))}
            <span id="guide-preference" className="contents" translate="no" />
            {typeof document!=='undefined'&&document.getElementById('snapshot')&&<button type="button" className="text-slate-600 hover:text-royal" aria-pressed={allowed} onClick={()=>{
              try {
                localStorage.setItem('king-analytics',allowed?'off':'on');
                if(allowed)for(const key of ['ka-visitor','ka-session','ka-last'])localStorage.removeItem(key);
                setAllowed(!allowed)
              }catch{setAllowed(false)}
            }}>{allowed?'Disable analytics':'Allow analytics'}</button>}
          </nav>
        </div>
      </div>
    </footer>
  );
}
