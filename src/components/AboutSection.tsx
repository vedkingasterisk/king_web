import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-white py-20 text-[#14263B] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[0.2em] text-[#103E70] uppercase">
              <span className="h-px w-8 bg-[#FF850B]" aria-hidden="true" />
              About KingAsterisk
            </p>

            <h2 className="mt-5 font-display text-[clamp(2rem,3.6vw,3.15rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#041426]">
              Contact Center Software Built for{" "}
              <span className="text-[#103E70]">Real Business Needs</span>
            </h2>

            <p className="mt-6 max-w-[58ch] text-[16.5px] leading-[1.78] text-[#64748B]">
              With 15+ years of experience, KingAsterisk develops contact center software, Asterisk
              solutions, VICIdial customization, CRM integrations, and tailored communication
              workflows for businesses worldwide. We work closely with each client to understand
              their requirements and build practical solutions that fit their teams, processes, and
              day-to-day operations.
            </p>

            {/* Quiet factual hairline strip */}
            <div className="mt-9 grid grid-cols-2 gap-4 border-y border-[#14263B]/10 py-6 sm:grid-cols-3 sm:gap-6">
              <div>
                <p className="font-display text-2xl font-bold text-[#041426] sm:text-3xl tabular-nums">
                  15<span className="text-[#FF850B]">+</span>
                </p>
                <p className="mt-1 text-[12.5px] font-medium text-[#64748B]">Years Experience</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#041426] sm:text-3xl tabular-nums">
                  75<span className="text-[#65B7EA]">+</span>
                </p>
                <p className="mt-1 text-[12.5px] font-medium text-[#64748B]">Countries Served</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#041426] sm:text-3xl tabular-nums">
                  2000<span className="text-[#FF850B]">+</span>
                </p>
                <p className="mt-1 text-[12.5px] font-medium text-[#64748B]">Completed Projects</p>
              </div>
            </div>

            <div className="mt-9">
              <a
                href="/about-us/"
                className="group inline-flex items-center gap-2.5 rounded-xl bg-[#041426] px-6 py-3.5 text-[14.5px] font-semibold text-white transition-all hover:bg-[#103E70]"
              >
                <span>About Us</span>
                <ArrowUpRight className="h-4 w-4 text-[#FFB45C] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </motion.div>

          {/* Architectural Photography Column */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="pb-2 sm:pb-8 lg:col-span-6 lg:pb-6"
          >
            <div className="relative">
              <div className="overflow-hidden rounded-3xl border border-[#14263B]/10 bg-[#EAF5FC] shadow-[0_32px_70px_-30px_rgba(4,20,38,0.28)]">
                <img
                  src="/images/kingasterisk/about-enterprise.webp"
                  srcSet="/images/kingasterisk/about-enterprise-640.webp 640w, /images/kingasterisk/about-enterprise.webp 1448w"
                  sizes="(min-width: 1024px) 44vw, calc(100vw - 2rem)"
                  alt="Contact center software by KingAsterisk"
                  loading="lazy"
                  decoding="async"
                  className="parallax-media aspect-[4/3] w-full object-cover"
                />
              </div>

              {/* Clean restrained caption pill */}
              <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#14263B]/10 bg-[#F8FAFC] px-5 py-3.5 sm:absolute sm:-bottom-6 sm:left-6 sm:right-6 sm:mt-0 sm:bg-white/95 sm:shadow-xl sm:backdrop-blur-md">
                <div>
                  <p className="font-mono text-[10.5px] font-semibold tracking-[0.18em] text-[#103E70] uppercase">
                    Tailored Delivery
                  </p>
                  <p className="mt-0.5 text-[13.5px] font-semibold text-[#041426]">
                    Installed, configured &amp; customized around your workflow
                  </p>
                </div>
                <span className="ml-4 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF5FC] font-mono text-[11px] font-bold text-[#103E70] sm:flex">
                  24/7
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
