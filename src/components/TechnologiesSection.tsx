import { useState } from "react";
import { motion } from "framer-motion";
import { TECHNOLOGIES, type TechItem } from "../data/siteData";

function TechTile({ tech }: { tech: TechItem }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="group mx-2.5 flex w-[210px] shrink-0 items-center gap-3.5 rounded-2xl border border-[#14263B]/10 bg-white px-4.5 py-3.5 shadow-[0_8px_24px_-18px_rgba(4,20,38,0.22)] transition-all duration-250 hover:-translate-y-0.5 hover:border-[#65B7EA]/60 hover:shadow-[0_16px_32px_-18px_rgba(4,20,38,0.28)] sm:w-[235px]">
      {!imgFailed ? (
        <div className="flex h-11 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F8FAFC] p-1.5 ring-1 ring-[#14263B]/6">
          <img
            src={tech.logoUrl}
            alt={tech.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="max-h-8 w-auto object-contain grayscale-[25%] transition-all duration-250 group-hover:grayscale-0"
          />
        </div>
      ) : (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#041426] font-mono text-[11px] font-bold tracking-wider text-[#65B7EA] transition-colors group-hover:bg-[#FF850B] group-hover:text-white">
          {tech.monogram}
        </div>
      )}
      <div className="min-w-0">
        <p className="truncate font-display text-[15px] font-bold text-[#041426]">{tech.name}</p>
        <p className="truncate text-[11.5px] font-medium text-[#64748B]">{tech.category}</p>
      </div>
    </div>
  );
}

export function TechnologiesSection() {
  const rowOne = TECHNOLOGIES.slice(0, 6);
  const rowTwo = TECHNOLOGIES.slice(6, 12);

  return (
    <section
      id="technologies"
      className="relative overflow-hidden border-y border-[#14263B]/8 bg-[#F8FAFC] py-20 text-[#14263B] sm:py-24"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.55 }}
          className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[0.2em] text-[#103E70] uppercase">
              <span className="h-px w-8 bg-[#FF850B]" aria-hidden="true" />
              Engineering Stack
            </p>
            <h2 className="mt-3.5 font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#041426]">
              <span className="text-[#103E70]">TECHNOLOGIES</span> We Expert In
            </h2>
          </div>
          <p className="text-[14px] text-[#64748B]">
            Hover to pause · Proven open-source &amp; web technologies
          </p>
        </motion.div>
      </div>

      {/* Dual-row seamless marquee with soft horizontal edge masks */}
      <div className="marquee-wrapper relative mt-12 space-y-4">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#F8FAFC] to-transparent sm:w-28"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#F8FAFC] to-transparent sm:w-28"
          aria-hidden="true"
        />

        <div className="overflow-hidden">
          <div className="animate-marquee-left motion-reduce:!w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-3 motion-reduce:px-4">
            {[...rowOne, ...rowOne, ...rowOne].map((tech, i) => (
              <div key={`r1-${tech.name}-${i}`} className={i >= rowOne.length ? "motion-reduce:hidden" : ""}>
                <TechTile tech={tech} />
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-hidden">
          <div className="animate-marquee-right motion-reduce:!w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-3 motion-reduce:px-4">
            {[...rowTwo, ...rowTwo, ...rowTwo].map((tech, i) => (
              <div key={`r2-${tech.name}-${i}`} className={i >= rowTwo.length ? "motion-reduce:hidden" : ""}>
                <TechTile tech={tech} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Screen-reader & reduced-motion tidy note */}
      <ul className="sr-only">
        {TECHNOLOGIES.map((t) => (
          <li key={t.name}>
            {t.name} — {t.category}
          </li>
        ))}
      </ul>
    </section>
  );
}
