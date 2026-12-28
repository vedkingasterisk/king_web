import { motion } from "framer-motion";
import { ArrowUpRight, Headphones, Server, Wrench } from "lucide-react";
import { SITE_META } from "../data/siteData";
import { MagneticButton } from "./MagneticButton";

const STEPS = [
  {
    num: "01",
    icon: Server,
    title: "Your Server",
    desc: "We need a server provided from your end.",
  },
  {
    num: "02",
    icon: Wrench,
    title: "Install & Customize",
    desc: "We install, configure, and customize our software to fit.",
  },
  {
    num: "03",
    icon: Headphones,
    title: "24/7 Live Support",
    desc: "Technical support available around the clock.",
  },
];

export function ServerPurchaseSection() {
  return (
    <section
      id="server-purchase"
      className="relative overflow-hidden bg-white py-20 text-[#14263B] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden rounded-[2rem] border border-[#14263B]/10 bg-[#041426] text-white shadow-[0_36px_90px_-34px_rgba(4,20,38,0.45)]"
        >
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            {/* Left Copy Column */}
            <div className="relative z-10 flex flex-col justify-between p-8 sm:p-11 lg:col-span-6 lg:p-14">
              <div>
                <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[0.2em] text-[#65B7EA] uppercase">
                  <span className="h-px w-8 bg-[#FF850B]" aria-hidden="true" />
                  Deployment Model
                </p>

                <h2 className="mt-4 font-display text-[clamp(1.95rem,3.4vw,2.95rem)] font-bold leading-[1.1] tracking-[-0.03em] text-white">
                  Server Purchase <span className="text-[#FFB45C]">Details</span>
                </h2>

                <p className="mt-4 text-[18px] font-bold text-[#65B7EA]">
                  We Need Server From Your End
                </p>

                <p className="mt-3 max-w-lg text-[16px] leading-[1.75] text-white/75">
                  We do install and configure our software on your server and we also do
                  customization as per requirement. We are available 24/7 to provide live technical
                  support.
                </p>

                {/* 3-step self-hosted clarity strip */}
                <div className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  {STEPS.map((step) => {
                    const Icon = step.icon;
                    return (
                      <div
                        key={step.num}
                        className="rounded-2xl border border-white/10 bg-[#061D35]/85 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <Icon className="h-4 w-4 text-[#65B7EA]" />
                          <span className="font-mono text-[10.5px] text-white/40">{step.num}</span>
                        </div>
                        <p className="mt-3 text-[13.5px] font-bold text-white">{step.title}</p>
                        <p className="mt-1 text-[12px] leading-snug text-white/60">{step.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-4 border-t border-white/10 pt-7">
                <MagneticButton strength={0.18}>
                  <a
                    href={SITE_META.contactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-orange inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-[14.5px] font-semibold"
                  >
                    <span>Server Purchase Now</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </MagneticButton>
                <a data-guide-id="setup"
                  href="#submit-request"
                  className="text-[13.5px] font-semibold text-white/75 underline decoration-white/25 underline-offset-4 transition-colors hover:text-[#65B7EA]"
                >
                  Ask about server requirements
                </a>
              </div>
            </div>

            {/* Right Server Infrastructure Visual */}
            <div className="relative min-h-[300px] overflow-hidden bg-[#061D35] sm:min-h-[380px] lg:col-span-6 lg:min-h-full">
              <img
                src="/images/home/server.webp"
                alt="Contact center server infrastructure"
                loading="lazy"
                decoding="async"
                className="parallax-media h-full w-full object-contain object-center"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#041426]/80 via-[#041426]/10 to-[#041426]/25 lg:bg-gradient-to-r lg:from-[#041426]/72 lg:via-[#041426]/12 lg:to-[#041426]/22"
              />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
