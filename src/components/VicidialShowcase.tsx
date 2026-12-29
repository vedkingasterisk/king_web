import { ImagePreview } from "./ImagePreview";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Maximize2 } from "lucide-react";
import { VICIDIAL_TABS, type VicidialTab } from "../data/siteData";
import { MagneticButton } from "./MagneticButton";

export function VicidialShowcase() {
  const [activeTabId, setActiveTabId] = useState<VicidialTab["id"]>(VICIDIAL_TABS[0].id);
  const activeTab = VICIDIAL_TABS.find((t) => t.id === activeTabId) ?? VICIDIAL_TABS[0];

  return (
    <section
      id="vicidial-showcase"
      className="relative overflow-hidden bg-[#041426] py-20 text-white sm:py-28 lg:py-32"
    >
      <div className="mesh-deep-navy pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="bg-hairline-grid-dark pointer-events-none absolute inset-0 opacity-35"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[0.2em] text-[#65B7EA] uppercase">
            <span className="h-px w-6 bg-[#FF850B]" aria-hidden="true" />
            VICIdial Customization
            <span className="h-px w-6 bg-[#FF850B]" aria-hidden="true" />
          </p>
          <h2 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.1] tracking-[-0.03em] text-white">
            Every VICIdial Screen, Refined Around Your Team
          </h2>
        </motion.div>

        {/* 6 Animated Tabs */}
        <div
          role="tablist"
          aria-label="VICIdial customization screens"
          className="no-scrollbar mt-10 flex gap-2 overflow-x-auto pb-2 lg:flex-wrap lg:justify-center lg:overflow-visible"
        >
          {VICIDIAL_TABS.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <button data-guide-id="vici-tab"
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTabId(tab.id)}
                className={`relative shrink-0 rounded-xl px-4 py-2.5 text-[13.5px] font-semibold transition-colors ${
                  isActive ? "text-[#041426]" : "text-white/70 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="vicidial-active-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-[0_8px_24px_-6px_rgba(255,255,255,0.45)]"
                  />
                )}
                {!isActive && (
                  <span className="absolute inset-0 rounded-xl border border-white/10 bg-white/[0.03]" />
                )}
                <span className="relative z-10">{tab.tabLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Showcase Stage */}
        <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Screenshot Frame (7 cols) */}
          <div className="min-w-0 lg:col-span-7">
            <div className="@container min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_32px_80px_-24px_rgba(0,0,0,0.45)]">
              {/* Browser Chrome Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-pearl px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                  </div>
                  <span className="hidden rounded-md border border-slate-200 bg-white px-2.5 py-0.5 font-mono text-[10.5px] text-slate-600 sm:inline">
                    demo.kingasterisk.com / {activeTab.id}
                  </span>
                </div>

                <ImagePreview src={activeTab.screenshotUrl} alt={activeTab.screenshotAlt}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#103E70] px-2.5 py-1 text-[11px] font-medium text-white">
                  <Maximize2 className="h-3 w-3" aria-hidden />
                  Open full image
                </ImagePreview>
              </div>

              {/* Viewport Body */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <img
                    src={activeTab.screenshotUrl}
                    alt={activeTab.screenshotAlt}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[1.9] w-full object-contain"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Subtle status footer */}
              <div className="flex items-center justify-between border-t border-slate-200 bg-pearl px-4 py-2 font-mono text-[10px] text-slate-600">
                <span>KINGASTERISK INTERFACE SCREENSHOT</span>
                <span className="text-royal">LIVE DEMO AVAILABLE</span>
              </div>
            </div>
          </div>

          {/* Right: Editorial Description & CTA (5 cols) */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl border border-white/10 bg-[#061D35]/70 p-7 backdrop-blur-xl sm:p-9"
              >
                <span className="inline-block rounded-full border border-[#FFB45C]/30 bg-[#FF850B]/10 px-3 py-1 font-mono text-[10.5px] font-semibold tracking-wider text-[#FFB45C] uppercase">
                  {activeTab.shortLabel}
                </span>

                <h3 className="mt-4 font-display text-2xl font-bold leading-[1.18] text-white sm:text-[29px]">
                  {activeTab.heading}
                </h3>

                <p className="mt-4 text-[15.5px] leading-[1.75] text-white/70">
                  {activeTab.description}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                  {activeTab.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-[14px] font-medium text-white/85"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#65B7EA]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <MagneticButton strength={0.18}>
                    <a
                      href={activeTab.ctaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-orange group inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-[14.5px] font-semibold"
                    >
                      <span>{activeTab.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </a>
                  </MagneticButton>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
