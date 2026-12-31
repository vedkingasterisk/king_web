import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  FileCheck2,
  Sparkles,
  Database,
  Globe,
  Headphones,
  Network,
  PhoneCall,
  SlidersHorizontal,
} from "lucide-react";
import { CONTACT_CENTER_SOLUTIONS, type SolutionItem } from "../data/siteData";
import { SpotlightCard } from "./SpotlightCard";

const ICONS: Record<SolutionItem["iconName"], typeof Headphones> = {
  headset: Headphones,
  sliders: SlidersHorizontal,
  network: Network,
  database: Database,
  "phone-call": PhoneCall,
  globe: Globe,
  sparkles: Sparkles,
};

export function SolutionsBento() {
  const [ccSoftware, customVici, asteriskDev, crmInt, pbx, multiLang, ai] =
    CONTACT_CENTER_SOLUTIONS;

  return (
    <section
      id="solutions"
      className="relative overflow-hidden bg-[#F8FAFC] py-20 text-[#14263B] sm:py-28 lg:py-32"
    >
      <div className="bg-hairline-grid-light pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[0.2em] text-[#103E70] uppercase">
              <span className="h-px w-8 bg-[#FF850B]" aria-hidden="true" />
              Core Offerings
            </p>
            <h2 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.15rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#041426]">
              Our Contact Center Solutions
            </h2>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="max-w-md text-[15.5px] leading-[1.7] text-[#64748B]"
          >
            Build, customize, and connect the tools your team needs for smoother calling, better
            workflows, and easier day-to-day management.
          </motion.p>
        </div>

        {/* Asymmetric 12-Column Bento Grid */}
        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-12">
          {/* 1. Contact Center Software — 7 cols Light Architectural Feature */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6 }}
            className="md:col-span-7"
          >
            <SpotlightCard
              spotColor="rgba(16, 62, 112, 0.08)"
              className="group flex h-full flex-col justify-between rounded-3xl border border-[#14263B]/10 bg-white p-7 shadow-[0_18px_45px_-30px_rgba(4,20,38,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-[#103E70]/25 hover:shadow-[0_28px_60px_-28px_rgba(4,20,38,0.24)] sm:p-9"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF5FC] text-[#103E70] ring-1 ring-[#65B7EA]/30">
                    <Headphones className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-[11px] font-semibold tracking-widest text-[#64748B]">
                    01
                  </span>
                </div>
                <h3 className="mt-7 font-display text-2xl font-bold text-[#041426] sm:text-[28px]">
                  {ccSoftware.title}
                </h3>
                <p className="mt-3 max-w-xl text-[15.5px] leading-[1.7] text-[#64748B]">
                  {ccSoftware.description}
                </p>
              </div>

              <div className="mt-8 flex flex-col gap-6">
                {/* Clean visual dialer mode tags */}
                <div className="flex flex-wrap gap-2">
                  {ccSoftware.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-[#14263B]/10 bg-[#F8FAFC] px-3 py-1.5 text-[12.5px] font-medium text-[#14263B] transition-colors group-hover:border-[#65B7EA]/40 group-hover:bg-[#EAF5FC]/70"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-[#14263B]/8 pt-5">
                  <a data-guide-id="tile"
                    href={ccSoftware.href}
                    className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-[#103E70] transition-colors group-hover:text-[#FF850B]"
                  >
                    <span>Learn more<span className="sr-only"> about {ccSoftware.title}</span></span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                  <span className="font-mono text-[11px] text-[#64748B]">
                    Inbound · Outbound · Blended
                  </span>
                </div>
              </div>
            </SpotlightCard>
          </motion.div>

          {/* 2. Custom VICIdial Solutions — 5 cols Signature Midnight Navy Anchor */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6, delay: 0.08 }}
            className="md:col-span-5"
          >
            <SpotlightCard
              spotColor="rgba(255, 133, 11, 0.16)"
              className="group mesh-midnight flex h-full flex-col justify-between rounded-3xl border border-white/10 p-7 text-white shadow-[0_24px_55px_-28px_rgba(4,20,38,0.55)] transition-all duration-300 hover:-translate-y-1 sm:p-9"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF850B]/15 text-[#FFB45C] ring-1 ring-[#FF850B]/35">
                    <SlidersHorizontal className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-[11px] font-semibold tracking-widest text-white/45">
                    02
                  </span>
                </div>
                <h3 className="mt-7 font-display text-2xl font-bold text-white sm:text-[26px]">
                  {customVici.title}
                </h3>
                <p className="mt-3 text-[15px] leading-[1.7] text-white/70">
                  {customVici.description}
                </p>

                {/* Minimal abstract UI bars hinting at custom VICIdial themes */}
                <div className="mt-7 space-y-2 rounded-2xl border border-white/10 bg-[#061D35]/70 p-4">
                  <div className="flex items-center justify-between text-[11px] font-mono text-white/55">
                    <span>ADMIN &amp; AGENT THEMES</span>
                    <span className="text-[#65B7EA]">TAILORED UI</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {customVici.tags.map((tag, i) => (
                      <div
                        key={tag}
                        className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-2 text-center text-[11px] font-medium text-white/85"
                      >
                        <span
                          className={`mx-auto mb-1.5 block h-1 w-7 rounded-full ${
                            i === 1 ? "bg-[#FF850B]" : "bg-[#65B7EA]"
                          }`}
                        />
                        {tag}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-7 border-t border-white/10 pt-5">
                <a data-guide-id="tile"
                  href={customVici.href}
                  className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-[#FFB45C] transition-colors group-hover:text-white"
                >
                  <span>Learn more<span className="sr-only"> about {customVici.title}</span></span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </SpotlightCard>
          </motion.div>

          {/* 3, 4, 5. Row 2 — 3 distinctive 4-column cards */}
          {[
            {
              item: asteriskDev,
              num: "03",
              surface: "bg-white border-[#14263B]/10",
              iconBg: "bg-[#041426] text-[#65B7EA]",
            },
            {
              item: crmInt,
              num: "04",
              surface: "bg-[#EAF5FC] border-[#65B7EA]/30",
              iconBg: "bg-white text-[#103E70] shadow-sm",
            },
            {
              item: pbx,
              num: "05",
              surface: "bg-white border-[#14263B]/10",
              iconBg: "bg-[#FF850B]/12 text-[#FF850B]",
            },
          ].map(({ item, num, surface, iconBg }, idx) => {
            const Icon = ICONS[item.iconName];
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.55, delay: idx * 0.07 }}
                className="md:col-span-4"
              >
                <SpotlightCard
                  spotColor="rgba(101, 183, 234, 0.14)"
                  className={`group flex h-full flex-col justify-between rounded-3xl border p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-28px_rgba(4,20,38,0.22)] ${surface}`}
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconBg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[11px] font-semibold tracking-widest text-[#64748B]">
                        {num}
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-[22px] font-bold text-[#041426]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-[14.5px] leading-[1.7] text-[#64748B]">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-7">
                    <div className="mb-5 flex flex-wrap gap-1.5">
                      {item.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-[#14263B]/[0.05] px-2.5 py-1 text-[11.5px] font-medium text-[#14263B]/80"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="border-t border-[#14263B]/8 pt-4">
                      <a data-guide-id="tile"
                        href={item.href}
                        target={item.href.startsWith("/") ? undefined : "_blank"}
                        rel={item.href.startsWith("/") ? undefined : "noopener noreferrer"}
                        className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#103E70] transition-colors group-hover:text-[#FF850B]"
                      >
                        <span>Learn more<span className="sr-only"> about {item.title}</span></span>
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}

          {/* 6. Multi Language Dialer — 12 cols Panoramic Global Card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.65 }}
            className="md:col-span-12"
          >
            <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-[#041426] text-white shadow-[0_28px_65px_-30px_rgba(4,20,38,0.55)]">
              <div className="grid grid-cols-1 items-center lg:grid-cols-12">
                <div className="relative z-10 p-7 sm:p-10 lg:col-span-6 lg:p-12">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#65B7EA]/15 text-[#65B7EA] ring-1 ring-[#65B7EA]/30">
                      <Globe className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold tracking-widest text-white/45">
                      06 · GLOBAL REACH
                    </span>
                  </div>

                  <h3 className="mt-6 font-display text-2xl font-bold text-white sm:text-3xl">
                    {multiLang.title}
                  </h3>
                  <p className="mt-3 max-w-lg text-[15.5px] leading-[1.7] text-white/70">
                    {multiLang.description}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {multiLang.tags.map((lang) => (
                      <span
                        key={lang}
                        className="rounded-lg border border-white/12 bg-white/[0.05] px-3 py-1.5 text-[12.5px] font-medium text-white/85"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>

                  <div className="mt-8">
                    <a data-guide-id="tile"
                      href={multiLang.href}
                      className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-[#FFB45C] transition-colors group-hover:text-white"
                    >
                      <span>Learn more<span className="sr-only"> about {multiLang.title}</span></span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                </div>

                <div className="relative h-64 overflow-hidden sm:h-72 lg:col-span-6 lg:h-full lg:min-h-[340px]">
                  <img
                    src="/images/home/multi-language.webp"
                    srcSet="/images/home/multi-language-640.webp 640w, /images/home/multi-language.webp 1500w"
                    sizes="(min-width: 1024px) 36vw, calc(100vw - 2rem)"
                    alt="Multi-language dialer dashboard"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#041426] via-[#041426]/25 to-transparent lg:bg-gradient-to-r lg:from-[#041426] lg:via-[#041426]/40 lg:to-transparent"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6 }}
            className="md:col-span-12"
          >
            <SpotlightCard
              spotColor="rgba(101, 183, 234, .2)"
              className="group grid items-center gap-8 rounded-3xl border border-[#65B7EA]/30 bg-[#EAF5FC] p-7 sm:p-10 lg:grid-cols-2 lg:p-12"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-xl bg-[#041426] text-[#FFB45C]">
                    <Sparkles size={21} aria-hidden />
                  </span>
                  <span className="font-mono text-[11px] tracking-widest text-slate-500">07</span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-bold text-[#041426] sm:text-3xl">{ai.title}</h3>
                <p className="mt-3 max-w-lg text-[15.5px] leading-[1.7] text-slate-600">{ai.description}</p>
                <a data-guide-id="tile" href={ai.href} aria-label="Learn more about AI Integration"
                  className="mt-7 inline-flex items-center gap-2 text-[14.5px] font-semibold text-[#103E70]">
                  <span>Learn more<span className="sr-only"> about {ai.title}</span></span><ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
              <ol className="flex items-center justify-between gap-1 sm:gap-3">
                {[AudioLines, Sparkles, FileCheck2].map((Icon, i) => (
                  <li key={ai.tags[i]} className="flex flex-1 items-center gap-1 last:flex-none sm:gap-3">
                    <div className="flex w-16 flex-col items-center gap-3 text-center text-xs font-semibold text-[#103E70] sm:w-28 sm:text-sm">
                      <span className={`grid size-14 place-items-center rounded-2xl shadow-lg shadow-sky-900/10 sm:size-20 ${i===1 ? "bg-[#103E70] text-[#FFB45C]" : "bg-white"}`}>
                        <Icon aria-hidden className="size-6 sm:size-8" />
                      </span>
                      {ai.tags[i]}
                    </div>
                    {i < 2 && <ArrowRight aria-hidden className="mb-8 min-w-3 flex-1 text-[#4385b0]" />}
                  </li>
                ))}
              </ol>
            </SpotlightCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
