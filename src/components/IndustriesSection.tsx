import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  ConciergeBell,
  Factory,
  GraduationCap,
  HardHat,
  HeartPulse,
  Landmark,
  Plane,
  Radio,
  Scale,
  ShoppingBag,
  Sprout,
} from "lucide-react";
import { INDUSTRIES, type IndustryItem } from "../data/siteData";

const ICONS: Record<IndustryItem["iconName"], typeof Radio> = {
  radio: Radio,
  "graduation-cap": GraduationCap,
  "heart-pulse": HeartPulse,
  landmark: Landmark,
  "building-2": Building2,
  "hard-hat": HardHat,
  "concierge-bell": ConciergeBell,
  factory: Factory,
  sprout: Sprout,
  scale: Scale,
  plane: Plane,
  "shopping-bag": ShoppingBag,
};

export function IndustriesSection() {
  const [active, setActive] = useState<IndustryItem>(INDUSTRIES[0]);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const ActiveIcon = ICONS[active.iconName];

  return (
    <section
      id="industries"
      className="relative overflow-hidden bg-[#061D35] py-20 text-white sm:py-28 lg:py-32"
    >
      <div className="mesh-deep-navy pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[0.2em] text-[#65B7EA] uppercase">
              <span className="h-px w-8 bg-[#FF850B]" aria-hidden="true" />
              Sectors Served
            </p>
            <h2 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.15rem)] font-bold leading-[1.1] tracking-[-0.03em] text-white">
              Industries
            </h2>
          </div>
          <p className="max-w-md text-[15.5px] leading-[1.7] text-white/65">
            Practical calling workflows, Asterisk platforms, and VICIdial customizations built to
            fit diverse industry requirements.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Interactive 2-column numbered index for all 12 industries */}
          <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:col-span-7">
            {INDUSTRIES.map((industry) => {
              const Icon = ICONS[industry.iconName];
              const isActive = industry.id === active.id;
              return (
                <button data-guide-id="industry"
                  key={industry.id}
                  type="button"
                  onMouseEnter={() => setActive(industry)}
                  onFocus={e => !e.currentTarget.hasAttribute("data-guide-focus") && setActive(industry)}
                  onClick={() => setActive(industry)}
                  className={`group relative flex items-center justify-between border-b py-4.5 text-left transition-colors ${
                    isActive
                      ? "border-[#FF850B] text-white"
                      : "border-white/12 text-white/70 hover:border-white/35 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`font-mono text-[11.5px] font-semibold ${
                        isActive ? "text-[#FF850B]" : "text-white/35 group-hover:text-[#65B7EA]"
                      }`}
                    >
                      {industry.index}
                    </span>
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                        isActive
                          ? "bg-[#FF850B]/20 text-[#FFB45C]"
                          : "bg-white/[0.04] text-[#65B7EA]/80 group-hover:bg-white/10"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-display text-[17.5px] font-semibold tracking-tight">
                      {industry.name}
                    </span>
                  </div>
                  <ArrowUpRight
                    className={`h-4 w-4 transition-all ${
                      isActive
                        ? "translate-x-0.5 -translate-y-0.5 text-[#FF850B] opacity-100"
                        : "text-white/30 opacity-0 group-hover:opacity-100"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right: Sticky Architectural Spotlight Frame */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-white/12 bg-[#041426] shadow-[0_32px_75px_-28px_rgba(0,0,0,0.8)]">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#041426]">
                <AnimatePresence mode="wait">
                  {imgErrors[active.id] ? (
                    <motion.div
                      key={`fallback-${active.id}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="mesh-midnight flex h-full w-full items-center justify-center"
                    >
                      <ActiveIcon className="h-16 w-16 text-[#65B7EA]/40" />
                    </motion.div>
                  ) : (
                    <motion.img
                      key={active.id}
                      src={active.image}
                      alt={`${active.name} industry`}
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 0.9, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.02 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      onError={() => setImgErrors((prev) => ({ ...prev, [active.id]: true }))}
                      className="h-full w-full object-cover"
                      style={{ filter: "saturate(0.55) contrast(1.06)" }}
                    />
                  )}
                </AnimatePresence>
                {/* Cohesive sapphire/midnight color grade */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(16,62,112,0.35) 0%, rgba(4,20,38,0.88) 100%)",
                  }}
                />
                <span className="absolute top-4 left-4 rounded-full border border-white/15 bg-[#041426]/75 px-3 py-1 font-mono text-[10.5px] font-semibold text-[#65B7EA] backdrop-blur-md">
                  SECTOR {active.index} / 12
                </span>
              </div>

              <div className="p-6 sm:p-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24 }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF850B] text-white">
                        <ActiveIcon className="h-5 w-5" />
                      </span>
                      <h3 className="font-display text-2xl font-bold text-white">{active.name}</h3>
                    </div>
                    <p className="mt-4 text-[14.5px] leading-[1.7] text-white/70">{active.focus}</p>
                    <a
                      href="#submit-request"
                      className="mt-6 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#FFB45C] transition-colors hover:text-white"
                    >
                      <span>Discuss your {active.name.toLowerCase()} requirements</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
