import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronUp, ChevronDown, MapPin, Pause, Play, Quote, Star } from "lucide-react";
import { TESTIMONIALS, TESTIMONIAL_SOURCES, type TestimonialItem } from "../data/siteData";

const INTERVAL_MS = 3000;
const CONTROL_CLASS = "grid h-10 w-10 place-items-center rounded-xl border border-[#103E70]/20 text-[#103E70] transition-colors hover:bg-[#EAF5FC]";

function ReviewerAvatar({ review, className }: { review: TestimonialItem; className: string }) {
  const [imageFailed, setImageFailed] = useState(false);
  const initials = review.client.match(/\b\w/g)?.slice(0, 2).join("").toUpperCase();

  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-[#EAF5FC] font-display font-bold text-[#103E70] ${className}`}>
      {review.image && !imageFailed ? (
        <img src={review.image} alt="" loading="lazy" onError={() => setImageFailed(true)} className="h-full w-full object-cover" />
      ) : initials}
    </span>
  );
}

function ReviewStars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-1" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} aria-hidden="true" className={`h-4 w-4 ${index < rating ? "fill-[#FFB45C] text-[#AD5100]" : "text-[#64748B]"}`} />
      ))}
    </span>
  );
}

export function TestimonialsSection() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [swiping, setSwiping] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => typeof document === "undefined" || !document.hidden);
  const reducedMotion = useReducedMotion();
  const reviewRef = useRef<HTMLDivElement>(null);
  const inView = useInView(reviewRef, { amount: 0.35 });
  const reviewListRef = useRef<HTMLDivElement>(null);
  const current = TESTIMONIALS[index];
  const currentSource = current.source ?? "KingAsterisk";

  const autoPlaying = inView && pageVisible && !paused && !focused && !swiping && !reducedMotion;

  useEffect(() => {
    const onVisibilityChange = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    if (!autoPlaying) return;
    const timer = window.setTimeout(() => {
      setDirection(1);
      setIndex((value) => (value + 1) % TESTIMONIALS.length);
    }, INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [autoPlaying, index]);

  useEffect(() => {
    const list = reviewListRef.current;
    const selected = list?.children.item(index);
    if (!(selected instanceof HTMLElement) || !list) return;

    const start = selected.offsetLeft;
    const end = start + selected.offsetWidth;
    if (start < list.scrollLeft || end > list.scrollLeft + list.clientWidth) {
      list.scrollTo({ left: start - (list.clientWidth - selected.offsetWidth) / 2, behavior: reducedMotion ? "instant" : "smooth" });
    }
  }, [index, reducedMotion]);

  function selectReview(nextIndex: number) {
    if (nextIndex === index) return;
    setDirection(Math.sign(nextIndex - index));
    setIndex((nextIndex + TESTIMONIALS.length) % TESTIMONIALS.length);
  }

  return (
    <section
      id="testimonials"
      className="bg-gradient-to-b from-[#EAF5FC] to-[#F8FAFC] py-20 text-[#14263B] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <h2 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-tight tracking-[-0.03em] text-[#041426]">
            What Our Clients Say
          </h2>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href={TESTIMONIAL_SOURCES["Software Finder"]} target="_blank" rel="noopener noreferrer" className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#103E70] hover:underline">
              <ReviewStars rating={5} />
              <span>Software Finder · 3 reviews</span>
            </a>
            <a
              href="/clients-reviews/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#103E70] transition-colors hover:text-[#B65000]"
            >
              All Client Reviews <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-[1.75rem] border border-[#103E70]/12 bg-white shadow-[0_25px_60px_-35px_rgba(4,20,38,0.3)]">
          <div
            id="client-review"
            ref={reviewRef}
            role="region"
            aria-live={autoPlaying ? "off" : "polite"}
            aria-label="Swipe up or down to change the review"
            tabIndex={0}
            onFocusCapture={(event) => setFocused(event.target.matches(":focus-visible"))}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
            }}
            onKeyDown={(event) => {
              if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
              event.preventDefault();
              selectReview(index + (event.key === "ArrowDown" ? 1 : -1));
            }}
            className="grid min-h-[19rem] touch-pan-x touch-pinch-zoom overflow-hidden focus-visible:outline-offset-[-4px]"
          >
            <AnimatePresence custom={direction} mode="wait">
              <motion.div
                key={current.id}
                custom={direction}
                variants={{
                  enter: (step: number) => ({ opacity: 0, y: reducedMotion ? 0 : step * 36 }),
                  visible: { opacity: 1, y: 0 },
                  leave: (step: number) => ({ opacity: 0, y: reducedMotion ? 0 : step * -26 }),
                }}
                initial="enter"
                animate="visible"
                exit="leave"
                transition={{ duration: reducedMotion ? 0 : 0.22, ease: "easeOut" }}
                onPanStart={() => setSwiping(true)}
                onPanEnd={(_, info) => {
                  setSwiping(false);
                  if (Math.abs(info.offset.y) > 55 && Math.abs(info.offset.y) > Math.abs(info.offset.x)) {
                    selectReview(index + (info.offset.y < 0 ? 1 : -1));
                  }
                }}
                className="grid min-w-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)]"
              >
                <div className="flex items-center gap-4 bg-[#061D35] p-5 text-white sm:flex-col sm:items-start sm:justify-center sm:p-8">
                  <ReviewerAvatar review={current} className="h-16 w-16 text-xl ring-2 ring-[#65B7EA]/70 sm:h-24 sm:w-24 sm:text-3xl" />
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-bold sm:text-xl">{current.client}</h3>
                    {current.location && (
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-white/75">
                        <MapPin className="h-4 w-4 shrink-0 text-[#FFB45C]" aria-hidden="true" /> {current.location}
                      </p>
                    )}
                  </div>
                </div>
                <div className="relative flex min-h-[14rem] min-w-0 flex-col justify-center gap-4 p-5 sm:p-9">
                  <Quote className="pointer-events-none absolute right-5 top-5 h-12 w-12 text-[#103E70]/10 sm:h-16 sm:w-16" aria-hidden="true" />
                  <div className="relative flex flex-wrap items-center gap-x-4 gap-y-2 pr-10">
                    {current.rating !== undefined && <ReviewStars rating={current.rating} />}
                    <p className="text-sm font-semibold text-[#103E70]">{current.project}</p>
                  </div>
                  <blockquote className="relative max-w-prose font-display text-[clamp(1.13rem,2vw,1.55rem)] font-semibold leading-relaxed text-[#041426]">
                    &ldquo;{current.quote}&rdquo;
                  </blockquote>
                  <a href={TESTIMONIAL_SOURCES[currentSource]} target="_blank" rel="noopener noreferrer" className="relative inline-flex w-fit items-center gap-1 text-xs font-semibold text-[#103E70] underline decoration-[#103E70]/35 underline-offset-4 hover:decoration-current">
                    {currentSource} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div aria-hidden="true" className="h-0.5 bg-royal/10">
            {autoPlaying && (
              <motion.div
                key={index}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: INTERVAL_MS / 1000, ease: "linear" }}
                className="h-full origin-left bg-sky-brand"
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#103E70]/10 px-5 py-3 sm:px-8">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-royal">
              <span className="font-semibold tabular-nums">{index + 1} / {TESTIMONIALS.length}</span>
              <span className="text-xs text-slate-600">Swipe up for the next review</span>
            </div>
            <div className="flex gap-2" role="group" aria-label="Review controls">
              {!reducedMotion && (
                <button type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Resume testimonials" : "Pause testimonials"} className={CONTROL_CLASS}>
                  {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
              )}
              <button type="button" onClick={() => selectReview(index - 1)} aria-label="Previous testimonial" className={CONTROL_CLASS}>
                <ChevronUp className="h-5 w-5" />
              </button>
              <button data-guide-id="testimonial" type="button" onClick={() => selectReview(index + 1)} aria-label="Next testimonial" className={CONTROL_CLASS}>
                <ChevronDown className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={reviewListRef}
          className="relative mt-4 flex gap-2.5 overflow-x-auto p-1 pb-3"
          role="group"
          aria-label="Choose a client review"
          data-lenis-prevent-horizontal
        >
          {TESTIMONIALS.map((review, reviewIndex) => (
            <button
              key={review.id}
              type="button"
              aria-pressed={reviewIndex === index}
              aria-controls="client-review"
              onClick={() => selectReview(reviewIndex)}
              className={`flex w-[min(75vw,13rem)] shrink-0 items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors ${
                reviewIndex === index ? "border-[#103E70] bg-[#EAF5FC] text-[#041426]" : "border-[#14263B]/10 bg-white text-[#14263B] hover:border-[#65B7EA]"
              }`}
            >
              <ReviewerAvatar review={review} className="h-10 w-10 text-xs" />
              <span className="min-w-0">
                <span className="block text-sm font-bold">{review.client}</span>
                {review.rating !== undefined ? <ReviewStars rating={review.rating} /> : (
                  <span className="mt-0.5 block text-xs text-[#475569]">{review.location}</span>
                )}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
