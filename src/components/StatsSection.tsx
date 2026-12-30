import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { SUCCESS_STATS, type StatItem } from "../data/siteData";

function AnimatedCounter({ stat, active }: { stat: StatItem; active: boolean }) {
  const [count, setCount] = useState(stat.value);

  useEffect(() => {
    if (!active) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setCount(stat.value);
      return;
    }

    let rafId = 0;
    const duration = 1400;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * stat.value));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    setCount(0);
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, stat.value]);

  return (
    <span className="tabular-nums">
      {count.toLocaleString()}
      <span className="bg-gradient-to-r from-[#FF850B] to-[#FFB45C] bg-clip-text text-transparent">
        {stat.suffix}
      </span>
      {stat.unit && (
        <span className="ml-2 font-display text-[clamp(1.2rem,2vw,1.65rem)] font-semibold text-white/80">
          {stat.unit}
        </span>
      )}
    </span>
  );
}

export function StatsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });

  return (
    <section
      id="successful-story"
      ref={ref}
      className="relative overflow-hidden bg-[#041426] py-20 text-white sm:py-24 lg:py-28"
    >
      <div className="mesh-midnight pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="bg-hairline-grid-dark pointer-events-none absolute inset-0 opacity-35"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-white/12 pb-10 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[0.2em] text-[#65B7EA] uppercase">
              <span className="h-px w-8 bg-[#FF850B]" aria-hidden="true" />
              Track Record
            </p>
            <h2 className="mt-4 font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-bold leading-[1.1] tracking-[-0.03em] text-white">
              Our Successful Story
            </h2>
          </div>
          <p className="font-mono text-[11.5px] tracking-widest text-white/50 uppercase">
            Worldwide Contact Center Delivery
          </p>
        </div>

        <div className="grid grid-cols-1 divide-y divide-white/12 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
          {SUCCESS_STATS.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, delay: idx * 0.08 }}
              className={`py-9 sm:px-6 sm:py-11 lg:px-8 ${
                idx % 2 === 1 ? "sm:border-l sm:border-white/12" : ""
              } ${idx >= 2 ? "sm:border-t sm:border-white/12 lg:border-t-0" : ""} ${
                idx > 0 ? "lg:border-l lg:border-white/12" : "lg:pl-0"
              }`}
            >
              <p className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#65B7EA]/80">
                0{idx + 1}
              </p>
              <p className="mt-4 font-display text-[clamp(2.5rem,4vw,3.65rem)] font-extrabold leading-none tracking-[-0.03em] text-white">
                <AnimatedCounter stat={stat} active={inView} />
              </p>
              <p data-guide-highlight="" className="mt-3.5 text-[15px] font-medium text-white/70">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
