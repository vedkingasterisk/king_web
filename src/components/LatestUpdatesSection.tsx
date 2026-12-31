import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Calendar, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { LATEST_UPDATES } from "../data/siteData";

const SCROLL_SPEED = 32;
const CONTROL_CLASS = "grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#14263B]/15 text-[#103E70] transition-colors hover:bg-[#EAF5FC]";

export function LatestUpdatesSection() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const repeatRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const viewport = viewportRef.current;
    const repeat = repeatRef.current;
    if (!viewport || !repeat || paused || interacting || prefersReducedMotion) return;

    let frame = 0;
    let lastTime = 0;
    let remainder = 0;
    const advance = (now: number) => {
      if (lastTime) {
        remainder += Math.min(now - lastTime, 40) * SCROLL_SPEED / 1000;
        const pixels = Math.floor(remainder);
        const width = pixels && repeat.offsetLeft;
        if (width) {
          viewport.scrollLeft = (viewport.scrollLeft + pixels) % width;
          remainder -= pixels;
        }
      }
      lastTime = now;
      frame = requestAnimationFrame(advance);
    };

    let visible = false;
    const sync = () => {
      cancelAnimationFrame(frame);
      lastTime = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(advance);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(viewport);
    document.addEventListener("visibilitychange", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [paused, interacting, prefersReducedMotion]);

  function move(direction: -1 | 1) {
    const viewport = viewportRef.current;
    const repeat = repeatRef.current;
    if (!viewport) return;
    const [first, second] = viewport.querySelectorAll("article");
    if (!first || !second) return;

    setPaused(true);
    const step = second.offsetLeft - first.offsetLeft;
    const loopWidth = repeat?.offsetLeft || viewport.scrollWidth;
    const current = viewport.scrollLeft % loopWidth;
    if (!repeat && current + direction * step < 0) {
      viewport.scrollLeft = viewport.scrollWidth;
      return;
    }
    if (!repeat && direction > 0 && current >= viewport.scrollWidth - viewport.clientWidth - 1) {
      viewport.scrollLeft = 0;
      return;
    }
    viewport.scrollLeft = direction < 0 && current < step && repeat ? current + loopWidth : current;
    viewport.scrollBy({ left: direction * step, behavior: prefersReducedMotion ? "instant" : "smooth" });
  }

  return (
    <section
      id="latest-updates"
      className="relative overflow-hidden bg-white py-20 text-[#14263B] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[0.2em] text-[#103E70] uppercase">
              <span className="h-px w-8 bg-[#FF850B]" aria-hidden="true" />
              Engineering Journal
            </p>
            <h2 className="mt-3.5 font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#041426]">
              Latest <span className="text-[#103E70]">Updates</span>
            </h2>
          </div>

          <a data-guide-id="updates"
            href="/blog/"
            className="group inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-[#103E70] transition-colors hover:text-[#FF850B]"
          >
            <span>View All Articles</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        <div className="mt-6 flex justify-end gap-2" role="group" aria-label="Article controls">
          {!prefersReducedMotion && (
            <button type="button" className={CONTROL_CLASS} onClick={() => setPaused((value) => !value)} aria-label={paused ? "Resume article rotation" : "Pause article rotation"}>
              {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
          )}
          <button type="button" className={CONTROL_CLASS} onClick={() => move(-1)} aria-label="Previous article">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" className={CONTROL_CLASS} onClick={() => move(1)} aria-label="Next article">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div
          ref={viewportRef}
          data-guide-rotating={paused || prefersReducedMotion ? undefined : ""}
          data-lenis-prevent-horizontal
          className="relative mt-4 flex gap-4 overflow-x-auto pb-3"
          onMouseEnter={() => setInteracting(true)}
          onMouseLeave={() => setInteracting(false)}
          onFocusCapture={() => setPaused(true)}
          onTouchStart={() => setPaused(true)}
          aria-label="Latest articles"
        >
          {(prefersReducedMotion ? [false] : [false, true]).map((duplicate) => (
            <div key={String(duplicate)} ref={duplicate ? repeatRef : undefined} aria-hidden={duplicate || undefined} className="flex w-max shrink-0 gap-4">
              {LATEST_UPDATES.map((post) => (
                <article
                  key={post.id}
                  className="group flex w-[min(82vw,21rem)] shrink-0 flex-col overflow-hidden rounded-3xl border border-[#14263B]/10 bg-[#F8FAFC] transition-colors hover:border-[#65B7EA]/50 hover:bg-white lg:w-[23rem]"
                >
                  <a
                    href={post.href}
                    aria-label={`${post.day} ${post.month} · Read ${post.title}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={duplicate ? -1 : undefined}
                    className="relative block aspect-[16/10] w-full overflow-hidden bg-[#041426]"
                  >
                    <picture>
                      {post.image.startsWith("/images/") && <source media="(max-width: 639px)" srcSet={post.image.replace(".webp", "-640.webp")} />}
                      <img
                        src={post.image}
                        alt={post.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-600 ease-out group-hover:scale-105"
                      />
                    </picture>
                    <div className="absolute top-4 left-4 flex flex-col items-center justify-center rounded-xl bg-[#041426]/90 px-3 py-1.5 text-center text-white backdrop-blur-md ring-1 ring-white/15">
                      <span className="font-display text-[17px] font-extrabold leading-none tabular-nums">
                        {post.day}
                      </span>
                      <span className="mt-0.5 font-mono text-[9.5px] font-semibold tracking-wider text-[#FFB45C] uppercase">
                        {post.month}
                      </span>
                    </div>
                  </a>

                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px]">
                        <span className="font-mono font-semibold tracking-wide text-[#103E70] uppercase">
                          {post.category}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-[19px] font-bold leading-[1.3] text-[#041426] transition-colors group-hover:text-[#103E70]">
                        <a href={post.href} target="_blank" rel="noopener noreferrer" tabIndex={duplicate ? -1 : undefined}>
                          {post.title}
                        </a>
                      </h3>

                      <p className="mt-3 text-[14px] leading-[1.7] text-[#64748B]">{post.excerpt}</p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#14263B]/8 pt-4">
                      <span className="inline-flex items-center gap-1.5 text-[12px] text-[#64748B]">
                        <Calendar className="h-3.5 w-3.5 text-[#65B7EA]" />
                        <span>{post.fullDate}</span>
                      </span>
                      <a
                        href={post.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={duplicate ? -1 : undefined}
                        className="inline-flex items-center gap-1 text-[12.5px] font-bold tracking-wider text-[#041426] uppercase transition-colors group-hover:text-[#FF850B]"
                      >
                        <span>Read More<span className="sr-only"> about {post.title}</span></span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
