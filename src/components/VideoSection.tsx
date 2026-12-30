import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Film, Play } from "lucide-react";
import { snapshot } from "../snapshot";
import { SITE_META } from "../data/siteData";
import { MagneticButton } from "./MagneticButton";

export function VideoSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const handlePlay = () => {
    // Mount and play within the tap so mobile browsers keep user activation.
    flushSync(() => { setVideoError(false); setIsPlaying(true); });
    const video = videoRef.current;
    if (!video) return;
    void video.play().catch(error => {
      if (error.name === "NotSupportedError") setVideoError(true);
    });
    const bounds = video.getBoundingClientRect();
    if (bounds.top < 90 || bounds.bottom > window.innerHeight) {
      video.scrollIntoView({ block: "center" });
    }
  };

  return (
    <section
      id="video-presentation"
      className="relative overflow-hidden bg-white py-20 text-[#14263B] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Video Cinema Frame (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-7"
          >
            <div className="relative overflow-hidden rounded-3xl border border-[#14263B]/12 bg-[#041426] shadow-[0_32px_75px_-30px_rgba(4,20,38,0.38)]">
              <div className={videoError ? "w-full" : "aspect-video w-full"}>
                {!isPlaying ? (
                  <div className="group relative h-full w-full">
                    <img
                      src="/images/kingasterisk/video-poster.webp"
                      srcSet="/images/kingasterisk/video-poster-640.webp 640w, /images/kingasterisk/video-poster.webp 1448w"
                      sizes="(min-width: 1024px) 54vw, calc(100vw - 2rem)"
                      alt="KingAsterisk product video presentation preview"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-103"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(4,20,38,0.25) 0%, rgba(4,20,38,0.68) 100%)",
                      }}
                    />

                    {/* Center Play Trigger */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <MagneticButton strength={0.22}>
                        <button data-guide-id="video"
                          type="button"
                          onClick={handlePlay}
                          aria-label="Play KingAsterisk product video presentation"
                          className="group/btn relative flex h-14 w-14 items-center justify-center rounded-full bg-[#FF850B] text-white shadow-[0_20px_50px_-10px_rgba(255,133,11,0.85)] transition-transform duration-300 hover:scale-108 sm:h-24 sm:w-24"
                        >
                          <span
                            className="absolute -inset-3 rounded-full border border-white/30 bg-white/10 backdrop-blur-xs transition-transform duration-300 group-hover/btn:scale-110"
                            aria-hidden="true"
                          />
                          <Play className="relative z-10 ml-1 h-6 w-6 fill-current sm:h-9 sm:w-9" />
                        </button>
                      </MagneticButton>
                    </div>

                    {/* Clean bottom caption */}
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-3 py-2.5 text-white sm:px-7 sm:py-5">
                      <div className="flex items-center gap-2.5">
                        <Film className="h-4 w-4 text-[#65B7EA]" />
                        <span className="text-xs font-semibold sm:text-[13.5px]">
                          Product Highlights Presentation
                        </span>
                      </div>
                      <span className="hidden sm:inline rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-[10.5px] backdrop-blur-md">
                        Play Video
                      </span>
                    </div>
                  </div>
                ) : videoError ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#041426] p-8 text-center text-white">
                    <Film className="h-9 w-9 text-[#65B7EA]" />
                    <p className="mt-4 font-display text-lg font-bold">
                      Video stream unavailable in this preview
                    </p>
                    <p className="mt-2 max-w-md text-[14px] leading-relaxed text-white/65">
                      You can watch the presentation directly on KingAsterisk&apos;s official website
                      or explore the interactive live demo portal.
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                      <a
                        href={SITE_META.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-orange inline-flex items-center gap-1.5 rounded-xl px-4.5 py-2.5 text-[13.5px] font-semibold"
                      >
                        <span>Open Video File</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                      <a
                        href={SITE_META.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4.5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-white/12"
                      >
                        <span>Open Live Demo</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <video
                    ref={videoRef}
                    controls
                    playsInline
                    preload="metadata"
                    poster="/images/kingasterisk/video-poster-640.webp"
                    onError={() => setVideoError(true)}
                    className="h-full w-full bg-[#041426] object-contain"
                  >
                    {snapshot.presentation && <source src={snapshot.presentation} type="video/mp4" />}
                    <source onError={() => setVideoError(true)} src={SITE_META.videoUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                )}
              </div>
            </div>
          </motion.div>

          {/* Copy Column (5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[0.2em] text-[#103E70] uppercase">
              <span className="h-px w-8 bg-[#FF850B]" aria-hidden="true" />
              Video Presentation
            </p>

            <h2 className="mt-4 font-display text-[clamp(1.95rem,3.4vw,2.95rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#041426]">
              See How KingAsterisk Builds Contact Center Solutions
            </h2>

            <p className="mt-5 text-[16px] leading-[1.78] text-[#64748B]">
              Discover KingAsterisk Technology’s product highlights in our special video
              presentation here. See firsthand how our cutting-edge contact center software improves
              communication, efficiency, and also customer satisfaction. Watch now to see why we are
              typically the dependable choice for businesses throughout the world.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {!isPlaying && (
                <button data-guide-id="video"
                  type="button"
                  onClick={handlePlay}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#041426] px-6 py-3.5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#103E70]"
                >
                  <Play className="h-4 w-4 fill-current text-[#FFB45C]" />
                  <span>Watch Presentation</span>
                </button>
              )}
              <a
                href={SITE_META.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-[#103E70] transition-colors hover:text-[#FF850B]"
              >
                <span>Explore Live Demo</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
