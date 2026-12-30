import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Pause, Play } from "lucide-react";
import { HERO_SLIDES, SITE_META } from "../data/siteData";
import { MagneticButton } from "./MagneticButton";

const SLIDE_DURATION = 7500;

function renderHeadlineWithAccent(headline: string, accent: string) {
  const idx = headline.indexOf(accent);
  if (idx === -1) return headline;
  const before = headline.slice(0, idx);
  const after = headline.slice(idx + accent.length);
  return (
    <>
      {before}
      <span className="bg-gradient-to-r from-[#65B7EA] via-[#EAF5FC] to-[#FFB45C] bg-clip-text text-transparent">
        {accent}
      </span>
      {after}
    </>
  );
}

export function HeroSection() {
  const [intro, setIntro] = useState(() => typeof document !== "undefined" && document.documentElement.hasAttribute("data-ka-intro"));
  useEffect(() => {
    if (!intro) return;
    const reveal = () => setIntro(false);
    if (!document.documentElement.hasAttribute("data-ka-intro")) reveal();
    else window.addEventListener("ka-reveal", reveal);
    return () => window.removeEventListener("ka-reveal", reveal);
  }, [intro]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [loadVideo, setLoadVideo] = useState(false);
  const [showPlay, setShowPlay] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);

  const slide = HERO_SLIDES[activeIndex];
  const [inView, setInView] = useState(true);
  const isSlideshowPaused = !inView || intro || isPaused || isHovered || prefersReducedMotion;

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (prefersReducedMotion || connection?.saveData) {
      setLoadVideo(false);
      setVideoPlaying(false);
      setShowPlay(true);
      return;
    }
    setLoadVideo(true);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (isSlideshowPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION);
    return () => window.clearInterval(timer);
  }, [isSlideshowPaused, activeIndex]);

  useEffect(() => {
    const section = document.getElementById("top");
    if (!section) return;
    let onScreen = true;
    const sync = () => setInView(onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); });
    observer.observe(section);
    document.addEventListener("visibilitychange", sync);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let active = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (!active) return;
      if (!entry.isIntersecting || !inView || intro || isPaused) {
        video.pause();
      } else {
        video.muted = true;
        void video.play().catch(error => {
          if (active && error.name !== "AbortError") setShowPlay(true);
        });
      }
    });
    observer.observe(video);
    return () => { active = false; observer.disconnect(); };
  }, [inView, intro, isPaused, loadVideo]);

  function playBackground() {
    flushSync(() => { setLoadVideo(true); setIsPaused(false); });
    const video = videoRef.current;
    if (!video) return;
    if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) video.load();
    video.muted = true;
    void video.play().catch(() => setShowPlay(true));
  }

  return (
    <section
      id="top"
      data-motion-scene="home"
      aria-label="Hero showcase"
      onPointerEnter={event => { if (event.pointerType === "mouse") setIsHovered(true); }}
      onPointerLeave={() => setIsHovered(false)}
      className="bg-[#041426] text-white"
    >
      <div className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden pt-[110px] lg:pt-28">
        <div className="hero-media pointer-events-none relative w-full lg:absolute lg:inset-0" aria-hidden="true">
          <picture className="absolute inset-0">
            <source media="(max-width: 1023px)" srcSet="/videos/call-center-hero-poster.jpg" />
            <img
              src={slide.image}
              alt=""
              fetchPriority={activeIndex === 0 ? "high" : "auto"}
              decoding="async"
              className="h-full w-full object-cover"
            />
          </picture>
          {loadVideo && (
            <video data-guide-background=""
              ref={videoRef}
              preload="none"
              loop
              muted
              playsInline
              onPlaying={() => { setVideoPlaying(true); setShowPlay(false); }}
              onError={() => { setVideoPlaying(false); setShowPlay(true); }}
              className={`absolute inset-0 h-full w-full object-cover ${videoPlaying ? "opacity-100" : "opacity-0"}`}
            >
              <source media="(max-width: 1023px)" src="/videos/call-center-hero-mobile.mp4" type="video/mp4" />
              <source src="/videos/call-center-hero.mp4" type="video/mp4" onError={() => setShowPlay(true)} />
            </video>
          )}

          {/* Keep the headline readable while leaving the video clear on the right. */}
          <div
            className="absolute inset-0 hidden lg:block"
            style={{
              background: videoPlaying
                ? "linear-gradient(95deg, rgba(4,20,38,0.74) 0%, rgba(4,20,38,0.55) 38%, rgba(4,20,38,0.12) 70%, rgba(4,20,38,0.06) 100%)"
                : "linear-gradient(95deg, rgba(4,20,38,0.90) 0%, rgba(4,20,38,0.76) 46%, rgba(4,20,38,0.40) 78%, rgba(4,20,38,0.62) 100%)",
            }}
          />
          <div
            className="absolute inset-0 hidden lg:block"
            style={{
              background: videoPlaying
                ? "linear-gradient(180deg, rgba(4,20,38,0.27) 0%, transparent 23%, transparent 79%, rgba(4,20,38,0.60) 100%)"
                : "linear-gradient(180deg, rgba(4,20,38,0.55) 0%, rgba(4,20,38,0) 28%, rgba(4,20,38,0) 72%, rgba(4,20,38,0.96) 100%)",
            }}
          />
          <div className={`bg-hairline-grid-dark absolute inset-0 ${videoPlaying ? "opacity-10" : "opacity-45"}`} />
        </div>

        {(showPlay || videoPlaying) && (
          <button type="button" className={`hero-video-toggle ${!showPlay && !prefersReducedMotion ? "lg:hidden" : ""}`}
            aria-label={showPlay || isPaused ? "Play background video" : "Pause background video"}
            onClick={showPlay || isPaused ? playBackground : () => setIsPaused(true)}>
            {showPlay || isPaused ? <Play size={17} /> : <Pause size={17} />}
          </button>
        )}
        <div className="hero-copy relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 items-center px-4 pb-7 sm:px-6 lg:px-8 lg:py-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              className="w-full lg:max-w-[58%]"
              data-campaign={intro ? undefined : activeIndex}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: intro ? 0 : 1 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Exact capability tags from live hero */}
              <div className="hero-tags inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full border border-white/12 bg-white/[0.04] px-4 py-1.5 font-mono text-[11.5px] font-medium tracking-wider text-[#65B7EA] backdrop-blur-md">
                {slide.tags.map((tag, i) => (
                  <span key={tag} className="inline-flex items-center gap-2.5">
                    <span>{tag}</span>
                    {i < slide.tags.length - 1 && (
                      <span className="h-3 w-px bg-white/20" aria-hidden="true" />
                    )}
                  </span>
                ))}
              </div>

              <h1 className="mt-6 max-w-[18ch] font-display text-[clamp(2.35rem,4.9vw,4.3rem)] font-bold leading-[1.06] tracking-[-0.03em] text-white">
                {renderHeadlineWithAccent(slide.headline, slide.accentWord)}
              </h1>

              <p className="mt-6 max-w-[58ch] text-[16px] leading-[1.7] text-white/75 sm:text-[17.5px]">
                {slide.description}
              </p>

              <div className="hero-actions mt-9 flex flex-wrap items-center gap-4">
                <MagneticButton strength={0.2}>
                  <a
                    href={slide.ctaHref}
                    className="btn-orange group inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-[15px] font-semibold"
                  >
                    <span>{slide.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </a>
                </MagneticButton>

                <a data-guide-id="demo"
                  href={SITE_META.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-xl border border-white/16 bg-white/[0.04] px-6 py-3.5 text-[15px] font-semibold text-white backdrop-blur-md transition-all hover:border-[#65B7EA]/50 hover:bg-white/[0.09]"
                >
                  <Play className="h-3.5 w-3.5 fill-[#65B7EA] text-[#65B7EA]" />
                  <span>View Live Demo</span>
                </a>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Slide Switcher & Progress Bar */}
        <div className="relative z-10 border-t border-white/[0.08] bg-[#041426]/65 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1360px] flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <div className="grid min-w-0 flex-1 grid-cols-3 gap-3 sm:max-w-2xl sm:gap-6" role="tablist" aria-label="Hero slides">
              {HERO_SLIDES.map((item, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveIndex(idx)}
                    className="group relative flex min-h-11 min-w-0 flex-col items-start text-left focus-visible:outline-[#65B7EA]"
                  >
                    <div className="relative h-[2px] w-full overflow-hidden rounded-full bg-white/15">
                      {active && (
                        <motion.span
                          key={`${item.id}-${isSlideshowPaused}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: isSlideshowPaused ? 0.35 : 1 }}
                          transition={{
                            duration: isSlideshowPaused ? 0.2 : SLIDE_DURATION / 1000,
                            ease: "linear",
                          }}
                          style={{ transformOrigin: "left" }}
                          className="absolute inset-0 bg-gradient-to-r from-[#65B7EA] to-[#FF850B]"
                        />
                      )}
                    </div>
                    <div className="mt-2.5 flex w-full flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2">
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          active ? "text-[#FF850B]" : "text-white/40 group-hover:text-white/70"
                        }`}
                      >
                        {item.index}
                      </span>
                      <span
                        className={`min-w-0 text-[12px] font-medium transition-colors sm:truncate sm:text-[13.5px] ${
                          active ? "text-white" : "text-white/50 group-hover:text-white/80"
                        }`}
                      >
                        {item.shortLabel}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="hidden items-center justify-between gap-4 sm:flex sm:justify-end">
              {!prefersReducedMotion && (
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? "Resume hero slideshow" : "Pause hero slideshow"}
                  className="hidden size-11 lg:inline-flex items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                >
                  {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                </button>
              )}
              <a
                href="#about"
                className="font-mono text-[11px] tracking-[0.18em] text-white/55 uppercase transition-colors hover:text-[#65B7EA]"
              >
                Scroll ↓
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
