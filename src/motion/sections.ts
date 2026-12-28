import { chapters } from "./chapters";
import { viewportReveals } from "./reveals";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function sections(root: HTMLElement, slug: string, mobile: boolean, signal: AbortSignal) {
  if (slug === "article") return;
  const company = root.hasAttribute("data-company");
  if (company) signal.addEventListener("abort", viewportReveals(root), { once: true });
  else chapters(root, slug, mobile, signal);
  const select = (selector: string) => root.querySelectorAll<HTMLElement>(selector);
  const timeline = (trigger: Element) =>
    gsap.timeline({
      defaults: { ease: "power3.out", duration: 0.65 },
      scrollTrigger: { trigger, start: "top 88%", once: true },
    });
  const reveal = (selector: string, vars: gsap.TweenVars) => {
    select(selector).forEach((el, i) => {
      if (el.closest(":target, :focus-within")) return;
      if (typeof vars.clipPath === "string")
        gsap.set(el, {
          clipPath: vars.clipPath.startsWith("circle") ? "circle(75% at 50% 50%)" : "inset(0% 0% 0% 0%)",
        });
      timeline(el).from(el, { delay: (i % 3) * 0.085, clearProps: "opacity,transform,clipPath", ...vars });
    });
  };
  const mask = { clipPath: "inset(0% 0% 100% 0%)", duration: 0.84 };
  if (!company) {
    for (const el of select(
      "[data-service-heading], .solutions section:not(#try) > h2, .solutions .closing h2, .work-partner h2",
    )) {
      if (el.closest(":target, #solution-finder, [aria-live], .editorial-hero")) continue;
      timeline(el).fromTo(
        el,
        { clipPath: "inset(0 0 100% 0)", y: 10 },
        { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.72, clearProps: "transform,clipPath" },
      );
    }
    reveal(".service-art, .solutions #overview img, .directory-links img, .solutions .closing img", {
      ...mask,
      duration: 0.97,
    });
    for (const el of select("[data-video-frame]")) {
      const tl = timeline(el).fromTo(
        el,
        { clipPath: "inset(13% 6% 13% 6%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.06, ease: "expo.out", clearProps: "clipPath" },
      );
      const finish = () => {
        tl.progress(1);
      };
      el.addEventListener("focusin", finish, { once: true, signal });
      el.addEventListener("pointerdown", finish, { once: true, signal });
    }
  }

  if (slug === "about-us") {
    const intro = root.querySelector("#about-overview")!;
    gsap.set(select("#about-overview h2, #about-overview + section :is(h2,img)"), {
      clipPath: "inset(0% 0% 0% 0%)",
    });
    timeline(intro)
      .from(intro.querySelector("h2"), { ...mask, y: 12, clearProps: "clipPath,transform" })
      .from(intro.querySelector("p"), { y: 10, opacity: 0, clearProps: "transform,opacity" }, 0.18)
      .fromTo(
        intro.querySelector("ul"),
        { "--rule": 0 },
        { "--rule": 1, duration: 0.86, clearProps: "--rule" },
        0.27,
      )
      .from(
        intro.querySelectorAll("li"),
        { y: 12, opacity: 0, stagger: 0.11, clearProps: "transform,opacity" },
        0.4,
      )
      .from(
        intro.querySelectorAll("li svg"),
        { scale: 0.8, duration: 0.5, stagger: 0.11, clearProps: "transform" },
        0.43,
      )
      .from(
        intro.querySelectorAll("svg :is(path,rect,circle,polyline)"),
        {
          drawSVG: "0%",
          duration: 0.52,
          stagger: { amount: 0.38 },
          clearProps: "strokeDashoffset,strokeDasharray",
        },
        0.48,
      );
    const history = intro.nextElementSibling!;
    timeline(history)
      .from(history.querySelector("h2"), { ...mask, clearProps: "clipPath" })
      .from(history.querySelector("p"), { opacity: 0, y: 12 }, 0.15)
      .from(
        history.querySelector("img"),
        { ...mask, scale: 0.9, y: 34, duration: 1.14, clearProps: "clipPath,transform" },
        0.27,
      );
    const journey = history.querySelector(".journey")!;
    const steps = timeline(journey).from(
      journey.querySelectorAll("li"),
      { opacity: 0.1, x: -14, stagger: 0.105, clearProps: "transform,opacity" },
      0.21,
    );
    journey.addEventListener("focusin", () => steps.progress(1), { signal, once: true });
    reveal(".company section[data-enter-view] img", { ...mask, duration: 1.05 });
  }

  if (slug === "clients-reviews") {
    reveal("figure .lucide-quote", { scale: 0.75, rotation: -8, opacity: 0 });
    reveal("figcaption img", { clipPath: "circle(0% at 50% 50%)" });
  }
  if (slug === "career") reveal("details summary", { x: -16, opacity: 0 });

  if (slug === "our-culture" && !mobile) {
    select('button[aria-haspopup="dialog"] img').forEach((img) => {
      gsap.fromTo(
        img,
        { scale: 1.04 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: img, start: "top 90%", end: "top 35%", scrub: 0.9 },
        },
      );
    });
  }
  select("form:not([method=dialog])").forEach((form) => {
    const fields = form.querySelectorAll("label");
    if (!fields.length || form.closest("#inquiry") || form.matches(":focus-within, :target")) return;
    const intro = timeline(form).from(fields, {
      opacity: 0.6,
      y: 8,
      stagger: 0.045,
      clearProps: "opacity,transform",
    });
    form.addEventListener("focusin", () => intro.progress(1), { signal, once: true });
  });
  let refresh = 0;
  function requestRefresh() {
    clearTimeout(refresh);
    refresh = window.setTimeout(() => ScrollTrigger.refresh(), 100);
  }
  document.fonts.ready.then(() => {
    if (!signal.aborted) requestRefresh();
  });
  root.addEventListener("load", requestRefresh, { capture: true, signal });
  root.addEventListener("toggle", requestRefresh, { capture: true, signal });
  const resize = new ResizeObserver(requestRefresh);
  resize.observe(root);
  signal.addEventListener(
    "abort",
    () => {
      resize.disconnect();
      clearTimeout(refresh);
    },
    { once: true },
  );
}
