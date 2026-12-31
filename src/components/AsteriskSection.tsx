import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Code2,
  Cpu,
  Disc,
  GitBranch,
  Headphones,
  ListTree,
  PhoneIncoming,
  Workflow,
} from "lucide-react";
import { ASTERISK_CAPABILITIES, type AsteriskCapability } from "../data/siteData";

const PIPELINE_NODES: {
  id: AsteriskCapability["stage"];
  label: string;
  sub: string;
  icon: typeof Cpu;
}[] = [
  { id: "ingress", label: "Dial Plan & IVR", sub: "Inbound / Voice Menu", icon: PhoneIncoming },
  { id: "logic", label: "AGI Scripting", sub: "External Lookups", icon: Code2 },
  { id: "core", label: "Asterisk Core", sub: "SIP / Telephony", icon: Cpu },
  { id: "routing", label: "Call Routing", sub: "Queues & ACD", icon: GitBranch },
  { id: "quality", label: "Record & Monitor", sub: "Live QA & Archive", icon: Disc },
  { id: "workflow", label: "Custom Workflows", sub: "CRM & Operations", icon: Workflow },
];

const CAP_ICONS = [Cpu, ListTree, PhoneIncoming, Code2, GitBranch, Disc, Activity, Workflow];

export function AsteriskSection() {
  const [activeCap, setActiveCap] = useState<AsteriskCapability>(ASTERISK_CAPABILITIES[0]);

  return (
    <section
      id="asterisk-solutions"
      className="relative overflow-hidden bg-white py-20 text-[#14263B] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Heading + Exact 8 Capabilities */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6"
          >
            <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[0.2em] text-[#103E70] uppercase">
              <span className="h-px w-8 bg-[#FF850B]" aria-hidden="true" />
              Telephony Architecture
            </p>

            <h2 className="mt-4 font-display text-[clamp(2rem,3.5vw,3rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#041426]">
              Asterisk-Based Solutions for Contact Centers
            </h2>

            <p className="mt-5 max-w-[56ch] text-[16px] leading-[1.75] text-[#64748B]">
              Build reliable calling workflows with custom Asterisk development, dial plans, IVR,
              AGI scripting, call routing, and contact center features.
            </p>

            {/* Interactive 2-column selectable capability matrix */}
            <div className="mt-9 grid grid-cols-1 gap-2.5 sm:grid-cols-2" role="group" aria-label="Asterisk capabilities">
              {ASTERISK_CAPABILITIES.map((cap, idx) => {
                const Icon = CAP_ICONS[idx];
                const isActive = cap.id === activeCap.id;
                return (
                  <button data-guide-id="capability"
                    key={cap.id}
                    type="button"
                    onMouseEnter={() => setActiveCap(cap)}
                    onFocus={e => !e.currentTarget.hasAttribute("data-guide-focus") && setActiveCap(cap)}
                    onClick={() => setActiveCap(cap)}
                    className={`group flex items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition-all duration-200 ${
                      isActive
                        ? "border-[#103E70] bg-[#041426] text-white shadow-[0_14px_30px_-16px_rgba(4,20,38,0.6)]"
                        : "border-[#14263B]/10 bg-[#F8FAFC] text-[#14263B] hover:border-[#65B7EA]/60 hover:bg-[#EAF5FC]/70"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isActive
                          ? "bg-[#FF850B] text-white"
                          : "bg-white text-[#103E70] ring-1 ring-[#14263B]/8 group-hover:text-[#FF850B]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold">{cap.label}</p>
                      <p
                        className={`font-mono text-[10px] tracking-wider uppercase ${
                          isActive ? "text-[#65B7EA]" : "text-[#64748B]"
                        }`}
                      >
                        {cap.protocol}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-8">
              <a
                href="/services/asterisk-development/"
                className="group inline-flex items-center gap-2 text-[14.5px] font-semibold text-[#103E70] transition-colors hover:text-[#FF850B]"
              >
                <span>Explore Asterisk Development</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </motion.div>

          {/* Right Column: Interactive Asterisk Architecture Blueprint */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.7, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-3xl border border-[#14263B]/10 bg-[#EAF5FC] p-6 shadow-[0_28px_65px_-34px_rgba(4,20,38,0.25)] sm:p-8">
              <div
                className="bg-hairline-grid-light pointer-events-none absolute inset-0 opacity-75"
                aria-hidden="true"
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between border-b border-[#14263B]/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#041426] text-[#65B7EA]">
                      <Headphones className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[13px] font-bold text-[#041426]">
                        Call Flow Architecture
                      </p>
                      <p className="font-mono text-[10.5px] text-[#64748B]">
                        INTERACTIVE PIPELINE DIAGRAM
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 font-mono text-[10.5px] font-semibold text-[#103E70] ring-1 ring-[#14263B]/10">
                    Hover any capability
                  </span>
                </div>

                {/* Animated Architecture Grid + SVG Signal Connectors */}
                <div className="relative mt-7">
                  <svg
                    viewBox="0 0 560 220"
                    className="pointer-events-none absolute inset-0 hidden h-full w-full sm:block"
                    aria-hidden="true"
                  >
                    {/* Horizontal & vertical hairline paths */}
                    <path
                      d="M95 60 H465 M95 165 H465 M280 60 V165"
                      stroke="#103E70"
                      strokeOpacity="0.18"
                      strokeWidth="1.5"
                      fill="none"
                    />
                    <path
                      d="M95 60 H280 V165 H465"
                      stroke="#FF850B"
                      strokeWidth="2"
                      fill="none"
                      className="animate-beam"
                    />
                    <path
                      d="M465 60 H280 V165 H95"
                      stroke="#65B7EA"
                      strokeWidth="2"
                      fill="none"
                      className="animate-beam"
                    />
                  </svg>

                  <div className="relative grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {PIPELINE_NODES.map((node) => {
                      const Icon = node.icon;
                      const isStageActive = activeCap.stage === node.id;
                      const isCore = node.id === "core";
                      return (
                        <div
                          key={node.id}
                          className={`relative flex flex-col items-start rounded-2xl border p-4 transition-all duration-300 ${
                            isStageActive
                              ? "border-[#FF850B] bg-[#041426] text-white shadow-[0_18px_36px_-14px_rgba(4,20,38,0.6)] -translate-y-0.5"
                              : isCore
                                ? "border-[#103E70]/35 bg-[#061D35] text-white"
                                : "border-[#14263B]/10 bg-white/95 text-[#041426]"
                          }`}
                        >
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                              isStageActive
                                ? "bg-[#FF850B] text-white"
                                : isCore
                                  ? "bg-[#103E70] text-[#65B7EA]"
                                  : "bg-[#EAF5FC] text-[#103E70]"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <p className="mt-3 text-[13.5px] font-bold leading-snug">{node.label}</p>
                          <p
                            className={`mt-0.5 text-[11.5px] ${
                              isStageActive || isCore ? "text-white/60" : "text-[#64748B]"
                            }`}
                          >
                            {node.sub}
                          </p>
                          {isStageActive && (
                            <span className="absolute top-3 right-3 h-2 w-2 rounded-full bg-[#FF850B]" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Active Capability Detail Readout */}
                <div className="mt-6 rounded-2xl border border-[#103E70]/15 bg-[#041426] p-5 text-white">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeCap.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22 }}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#FFB45C] uppercase">
                          {activeCap.protocol}
                        </p>
                        <span className="font-mono text-[10.5px] text-[#65B7EA]">
                          ACTIVE STAGE
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-[18px] font-bold text-white">
                        {activeCap.label}
                      </h3>
                      <p className="mt-1.5 text-[14px] leading-relaxed text-white/70">
                        {activeCap.summary}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
