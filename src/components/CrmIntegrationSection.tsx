import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BarChart3,
  Blocks,
  Code,
  Database,
  Layers,
  PhoneCall,
  Workflow,
} from "lucide-react";
import { CRM_INTEGRATIONS } from "../data/siteData";

const ICONS = [Database, PhoneCall, Blocks, Workflow, BarChart3, Code];

export function CrmIntegrationSection() {
  const [activeId, setActiveId] = useState<string>(CRM_INTEGRATIONS[0].id);

  const leftItems = CRM_INTEGRATIONS.filter((i) => i.position === "left");
  const rightItems = CRM_INTEGRATIONS.filter((i) => i.position === "right");
  const activeItem = CRM_INTEGRATIONS.find((i) => i.id === activeId) ?? CRM_INTEGRATIONS[0];

  return (
    <section
      id="crm-integration"
      className="relative overflow-hidden bg-[#F8FAFC] py-20 text-[#14263B] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6 }}
          >
            <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[0.2em] text-[#103E70] uppercase">
              <span className="h-px w-6 bg-[#FF850B]" aria-hidden="true" />
              Connected Ecosystem
              <span className="h-px w-6 bg-[#FF850B]" aria-hidden="true" />
            </p>
            <h2 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#041426]">
              Make VICIdial Work With Your CRM and Business Tools
            </h2>
            <p className="mt-4 text-[16px] leading-[1.7] text-[#64748B]">
              Connect your CRM with calling workflows and give your team a smoother way to manage
              customer interactions.
            </p>
          </motion.div>
        </div>

        {/* Animated Connection Hub */}
        <div className="relative mt-14">
          {/* Desktop Curved SVG Connection Beams */}
          <svg
            viewBox="0 0 1100 420"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
            aria-hidden="true"
          >
            {[
              { id: "crm", d: "M 362 72 C 448 72, 448 210, 502 210" },
              { id: "telephony", d: "M 362 210 L 502 210" },
              { id: "smart-system", d: "M 362 348 C 448 348, 448 210, 502 210" },
              { id: "custom-workflow", d: "M 738 72 C 652 72, 652 210, 598 210" },
              { id: "analytics", d: "M 738 210 L 598 210" },
              { id: "custom-dev", d: "M 738 348 C 652 348, 652 210, 598 210" },
            ].map((path) => {
              const isActive = path.id === activeId;
              return (
                <g key={path.id}>
                  <path
                    d={path.d}
                    fill="none"
                    stroke={isActive ? "#103E70" : "#CBD5E1"}
                    strokeOpacity={isActive ? 0.55 : 0.7}
                    strokeWidth={isActive ? 2.2 : 1.3}
                  />
                  <path
                    d={path.d}
                    fill="none"
                    stroke={isActive ? "#FF850B" : "#65B7EA"}
                    strokeWidth={isActive ? 2.8 : 1.8}
                    strokeLinecap="round"
                    className="animate-beam"
                    style={{
                      animationDuration: isActive ? "1.6s" : "3.6s",
                      opacity: isActive ? 1 : 0.45,
                    }}
                  />
                </g>
              );
            })}
          </svg>

          <div className="relative z-10 grid grid-cols-1 items-center gap-5 lg:grid-cols-12 lg:gap-0">
            {/* Left 3 Nodes */}
            <div className="space-y-4 lg:col-span-4">
              {leftItems.map((item, idx) => {
                const Icon = ICONS[idx];
                const isActive = item.id === activeId;
                return (
                  <button data-guide-id="crm"
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveId(item.id)}
                    onFocus={e => !e.currentTarget.hasAttribute("data-guide-focus") && setActiveId(item.id)}
                    onClick={() => setActiveId(item.id)}
                    className={`group flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-250 ${
                      isActive
                        ? "border-[#103E70] bg-white shadow-[0_20px_45px_-22px_rgba(4,20,38,0.28)]"
                        : "border-[#14263B]/10 bg-white/80 hover:border-[#65B7EA]/60 hover:bg-white"
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isActive
                          ? "bg-[#FF850B] text-white"
                          : "bg-[#EAF5FC] text-[#103E70] group-hover:bg-[#041426] group-hover:text-[#65B7EA]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-[16px] font-bold text-[#041426]">{item.label}</h3>
                      </div>
                      <p className="mt-1 text-[13.5px] leading-relaxed text-[#64748B]">
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Center Hub Node */}
            <div className="flex flex-col items-center justify-center py-4 lg:col-span-4">
              <div className="relative flex h-52 w-52 flex-col items-center justify-center rounded-full border border-[#65B7EA]/30 bg-[#041426] p-6 text-center text-white shadow-[0_30px_70px_-20px_rgba(4,20,38,0.55)]">
                {/* Outer subtle rings */}
                <span
                  className="pointer-events-none absolute -inset-4 rounded-full border border-dashed border-[#103E70]/25"
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute -inset-9 hidden rounded-full border border-[#65B7EA]/20 lg:block"
                  aria-hidden="true"
                />
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF850B] to-[#FFB45C] text-white shadow-lg">
                  <Layers className="h-6 w-6" />
                </span>
                <p className="mt-3 font-display text-[17px] font-bold tracking-tight">
                  VICIdial Core
                </p>
                <p className="mt-1 font-mono text-[10.5px] tracking-widest text-[#65B7EA] uppercase">
                  {activeItem.code}
                </p>
              </div>
              <p className="mt-6 text-center text-[13px] font-medium text-[#64748B]">
                Two-way data exchange with your CRM &amp; tools
              </p>
            </div>

            {/* Right 3 Nodes */}
            <div className="space-y-4 lg:col-span-4">
              {rightItems.map((item, idx) => {
                const Icon = ICONS[idx + 3];
                const isActive = item.id === activeId;
                return (
                  <button data-guide-id="crm"
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveId(item.id)}
                    onFocus={e => !e.currentTarget.hasAttribute("data-guide-focus") && setActiveId(item.id)}
                    onClick={() => setActiveId(item.id)}
                    className={`group flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-250 ${
                      isActive
                        ? "border-[#103E70] bg-white shadow-[0_20px_45px_-22px_rgba(4,20,38,0.28)]"
                        : "border-[#14263B]/10 bg-white/80 hover:border-[#65B7EA]/60 hover:bg-white"
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isActive
                          ? "bg-[#FF850B] text-white"
                          : "bg-[#EAF5FC] text-[#103E70] group-hover:bg-[#041426] group-hover:text-[#65B7EA]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-[16px] font-bold text-[#041426]">{item.label}</h3>
                      <p className="mt-1 text-[13.5px] leading-relaxed text-[#64748B]">
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 text-center">
          <a
            href="/solutions/crm-development/"
            className="group inline-flex items-center gap-2 rounded-xl bg-[#041426] px-6 py-3.5 text-[14.5px] font-semibold text-white transition-all hover:bg-[#103E70]"
          >
            <span>Explore CRM Integration</span>
            <ArrowUpRight className="h-4 w-4 text-[#FFB45C] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
