import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { smoothWheel } from "../motion/smoothWheel";

export function startScrollEffects(root: HTMLDivElement) {
  gsap.registerPlugin(ScrollTrigger);

  const events = new AbortController();
  smoothWheel(events.signal);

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
    ctx.revert();
    events.abort();
  };
}
