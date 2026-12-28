import { useLayoutEffect } from "react";
import gsap from "gsap";
import { smoothWheel } from "./smoothWheel";
import { heroMotion } from "./hero";
import { sections } from "./sections";

function interactions(root: HTMLElement, signal: AbortSignal, desktop: boolean) {
  const avatar = root.querySelector<HTMLElement>(".avatar-art");
  if (avatar) {
    const observer = new IntersectionObserver(([entry]) => {
      avatar.toggleAttribute("data-playing", entry.isIntersecting);
    });
    observer.observe(avatar);
    signal.addEventListener(
      "abort",
      () => {
        observer.disconnect();
        avatar.removeAttribute("data-playing");
      },
      { once: true },
    );
  }
  let current: HTMLElement | null = null;
  const reset = () => {
    current?.style.removeProperty("--pull-x");
    current?.style.removeProperty("--pull-y");
    current = null;
  };
  if (desktop) {
    root.addEventListener(
      "pointermove",
      (e) => {
        const target =
          e.target instanceof Element && e.pointerType === "mouse"
            ? e.target.closest<HTMLElement>(
                ".editorial-hero a.inline-flex, .solutions a.action, form button[type=submit]",
              )
            : null;
        if (target !== current) reset();
        if (!target) return;
        current = target;
        const r = target.getBoundingClientRect();
        target.style.setProperty("--pull-x", ((e.clientX - r.left - r.width / 2) * 6) / r.width + "px");
        target.style.setProperty("--pull-y", ((e.clientY - r.top - r.height / 2) * 6) / r.height + "px");
      },
      { passive: true, signal },
    );
    root.addEventListener("pointerleave", reset, { signal });
    window.addEventListener("blur", reset, { signal });
    signal.addEventListener("abort", reset, { once: true });
  }

  // Animate the actual dialog image from its thumbnail. Native modal focus,
  // Escape, swipe, navigation and link behaviour stay with their components.
  let pending = 0;
  let flight: Animation | undefined;
  root.addEventListener(
    "click",
    (event) => {
      if (!(event.target instanceof Element)) return;
      const thumb = event.target.closest("button[aria-haspopup=dialog]")?.querySelector("img");
      if (!thumb) return;
      const from = thumb.getBoundingClientRect();
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => {
        const image = root.querySelector<HTMLImageElement>(
          "dialog[open] .work-image img:last-of-type, dialog[open]:not(.work-dialog) img",
        );
        if (!image) return;
        const to = image.getBoundingClientRect();
        if (!to.width || !to.height) return;
        const x = from.x + from.width / 2 - to.x - to.width / 2;
        const y = from.y + from.height / 2 - to.y - to.height / 2;
        const scale = Math.min(from.width / to.width, from.height / to.height);
        flight?.cancel();
        flight = image.animate(
          [{ transform: `translate(${x}px,${y}px) scale(${scale})` }, { transform: "none" }],
          { duration: 480, easing: "cubic-bezier(.22,1,.36,1)" },
        );
      });
    },
    { capture: true, signal },
  );
  signal.addEventListener(
    "abort",
    () => {
      cancelAnimationFrame(pending);
      flight?.cancel();
    },
    { once: true },
  );
}

export default function PageMotion({ slug }: { slug: string }) {
  useLayoutEffect(() => {
    const root = document.querySelector<HTMLElement>("#main-content :is(.editorial-page, .reading)");
    if (!root) return;
    const media = gsap.matchMedia();
    media.add(
      {
        allow: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 1024px) and (pointer: fine)",
        mobile: "(max-width: 767px)",
      },
      (context) => {
        if (!context.conditions?.allow) return;
        const { desktop, mobile } = context.conditions;
        const events = new AbortController();
        const cleanup = heroMotion(root, slug, mobile, events.signal);
        sections(root, slug, mobile, events.signal);
        interactions(root, events.signal, desktop);
        if (desktop) smoothWheel(events.signal);
        return () => {
          events.abort();
          cleanup();
        };
      },
      root,
    );
    return () => media.revert();
  }, [slug]);
  return null;
}
