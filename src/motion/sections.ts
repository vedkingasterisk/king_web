import { viewportReveals } from "./reveals";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function sections(root: HTMLElement, slug: string, mobile: boolean, signal: AbortSignal) {
  if (root.hasAttribute("data-solution")) return;
  if (root.hasAttribute("data-service")) {
    // Only static chapter titles enter. Product interactions own their motion.
    root.querySelectorAll("[data-service-heading]").forEach(heading => {
      gsap.from(heading, {
        y: 12, opacity: .72, duration: .45, clearProps: "transform,opacity",
        scrollTrigger: { trigger: heading, start: "top 92%", once: true },
      });
    });
    return;
  }
  signal.addEventListener("abort", viewportReveals(root), { once: true });
  const select = (selector: string) => root.querySelectorAll<HTMLElement>(selector);
  const timeline = (trigger: Element) => gsap.timeline({
    defaults: { ease: "power3.out", duration: .65 },
    scrollTrigger: { trigger, start: "top 88%", once: true },
  });
  const reveal = (selector: string, vars: gsap.TweenVars) => {
    select(selector).forEach((el, i) => {
      timeline(el).from(el, { delay: i % 3 * .085, clearProps: "opacity,transform,clipPath", ...vars });
    });
  };
  const mask = { clipPath: "inset(0% 0% 100% 0%)", duration: .84 };
  const pop = { opacity: .1, scale: .955, y: mobile ? 14 : 38, ease: "power4.out", duration: 1.1 };

  if (slug === "about-us") {
    const intro = root.querySelector("#about-overview")!;
    timeline(intro)
      .from(intro.querySelector("h2"), { ...mask, y: 12, clearProps: "clipPath,transform" })
      .from(intro.querySelector("p"), { y: 10, opacity: 0 }, .18)
      .from(intro.querySelector("ul"), { clipPath: "inset(0% 100% 0% 0%)", duration: .86, clearProps: "clipPath" }, .27)
      .from(intro.querySelectorAll("li"), { y: 12, opacity: 0, stagger: .11, clearProps: "transform,opacity" }, .4)
      .from(intro.querySelectorAll("svg path"), { drawSVG: "0%", duration: .5, stagger: .04 }, .52);
    const history = intro.nextElementSibling!;
    timeline(history)
      .from(history.querySelector("h2"), { ...mask, clearProps: "clipPath" })
      .from(history.querySelector("p"), { opacity: 0, y: 12 }, .15)
      .from(history.querySelector("img"), { ...mask, scale: .9, y: 34, duration: 1.14, clearProps: "clipPath,transform" }, .27);
    reveal(".journey li", { opacity: 0, x: -12 });
    reveal(".company section[data-enter-view] img", { ...mask, duration: 1.05 });
  }

  if (slug === "clients-reviews") {
    reveal("figure .lucide-quote", { scale: .75, rotation: -8, opacity: 0 });
    reveal("figcaption img", { clipPath: "circle(0% at 50% 50%)" });
  }
  if (slug === "career") reveal("details summary", { x: -16, opacity: 0 });
  if (slug === "contact") {
    reveal("#inquiry + * img, .public-map", mask);
    reveal(".public-card svg", { scale: .65, opacity: 0 });
  }
  if (slug === "services") reveal("#service-list img", { ...mask, duration: 1 });
  if (slug === "our-culture" && !mobile) {
    select('button[aria-haspopup="dialog"] img').forEach(img => {
      gsap.fromTo(img, { scale: 1.04 }, { scale: 1, ease: "none",
        scrollTrigger: { trigger: img, start: "top 90%", end: "top 35%", scrub: .9 } });
    });
  }
  select("form:not([method=dialog])").forEach(form => {
    const fields = form.querySelectorAll("label");
    if (!fields.length || form.matches(":focus-within, :target")) return;
    const intro = timeline(form).from(fields, {
      opacity: .6, y: 8, stagger: .045, clearProps: "opacity,transform",
    });
    form.addEventListener("focusin", () => intro.progress(1), { signal, once: true });
  });
  select("#screens figure, [aria-label='Choose a screenshot'] + div").forEach(el => {
    if (el.closest(".services")) return;
    if (mobile) timeline(el).from(el, { ...mask, clearProps: "clipPath" });
    else gsap.from(el, { scale: .94, ease: "none",
      scrollTrigger: { trigger: el, start: "top 85%", end: "top 30%", scrub: .85 } });
  });

  reveal("#workflow .demo-stage, #try:not(.editorial-hero *) .demo-stage", pop);
  const workflow = root.querySelector("#workflow");
  if (workflow) {
    const stages = workflow.querySelectorAll(".demo-timeline > *, [aria-label='Workflow steps'] button");
    if (stages.length) timeline(workflow).from(stages, { x: -12, opacity: 0, stagger: .08, clearProps: "transform,opacity" }, .22);
  }
  let refresh = 0;
  function requestRefresh() {
    clearTimeout(refresh);
    refresh = window.setTimeout(() => ScrollTrigger.refresh(), 100);
  }
  document.fonts.ready.then(() => { if (!signal.aborted) requestRefresh(); });
  root.addEventListener("load", requestRefresh, { capture: true, signal });
  root.addEventListener("toggle", requestRefresh, { capture: true, signal });
  const resize = new ResizeObserver(requestRefresh);
  resize.observe(root);
  signal.addEventListener("abort", () => { resize.disconnect(); clearTimeout(refresh); }, { once: true });
}
