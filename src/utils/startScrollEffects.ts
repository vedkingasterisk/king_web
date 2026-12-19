import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export function startScrollEffects(root: HTMLDivElement) {
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({
    duration: 1.08,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.4,
  });

  lenis.on("scroll", ScrollTrigger.update);

  const tick = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  // Smooth anchor navigation integrated with Lenis
  const handleAnchorClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (!href || href === "#") return;
    const dest = document.querySelector<HTMLElement>(href);
    if (!dest) return;
    e.preventDefault();
    lenis.scrollTo(dest, { offset: href === "#top" ? 0 : -76 });
  };
  document.addEventListener("click", handleAnchorClick);

  // Subtle GPU-composited ScrollTrigger parallax on featured editorial photography
  const ctx = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>(".parallax-media").forEach((img) => {
      gsap.fromTo(
        img,
        { yPercent: -5, scale: 1.1 },
        {
          yPercent: 5,
          scale: 1.1,
          ease: "none",
          scrollTrigger: {
            trigger: img.parentElement ?? img,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        }
      );
    });
  }, root);

  return () => {
    document.removeEventListener("click", handleAnchorClick);
    ctx.revert();
    gsap.ticker.remove(tick);
    lenis.destroy();
  };
}
