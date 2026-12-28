import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export function smoothWheel(signal: AbortSignal) {
  const lenis = new Lenis({
    lerp: 0.085,
    smoothWheel: true,
    wheelMultiplier: 0.95,
    syncTouch: false,
    prevent: (el) =>
      !!el.closest(
        "dialog, header, textarea, select, [data-lenis-prevent], .work-index, .filmstrip, .screen-options",
      ) ||
      !!document.querySelector("dialog[open], .ka-intro") ||
      document.body.style.overflow === "hidden",
  });
  const tick = (time: number) => lenis.raf(time * 1000);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(tick);
  signal.addEventListener(
    "abort",
    () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
    { once: true },
  );
}
