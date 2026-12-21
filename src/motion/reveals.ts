import gsap from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

// Start from the rendered state only when a row arrives. Filters can add new
// elements long after route setup, and skipped rows always stay readable.
export function viewportReveals(root: HTMLElement, home = false) {
  const targets = home
    ? "h2, img[loading=lazy], .parallax-media"
    : "h2, #projects section h3, .culture-film h3, .public-card, .departments section, .departments li, .albums img, .editorial-faq-item, [data-video-frame], .company[data-company=career] li:has(img), h2 + p, #workflow img, section > img[loading=lazy]";
  const seen = new WeakSet<Element>();
  const waiting = new Set<Element>();
  const active = new Map<HTMLElement, gsap.core.Timeline>();
  const skip = (el: HTMLElement) => el.matches(".services [data-video-frame]") || el.matches(".sr-only, [aria-live], :target, :target *, :focus-within") ||
    el.closest("dialog, #top, .editorial-hero, #about-overview, #about-overview + section, [hidden]");

  function enter(el: HTMLElement, index: number) {
    if (skip(el) || !el.isConnected) return;
    let split: SplitText | undefined;
    const finish = () => {
      if (split?.isSplit) split.revert();
      active.delete(el);
    };
    const tl = gsap.timeline({
      defaults: { ease: "power3.out", duration: .72, clearProps: "opacity,transform,clipPath" },
      onComplete: finish,
    });
    active.set(el, tl);
    const delay = (index % 3) * .075;
    const mask = index % 2 ? "inset(0% 100% 0% 0%)" : "inset(12% 0% 88% 0%)";
    const revealMask = (target: Element, at = 0) => {
      tl.fromTo(target, { clipPath: mask }, {
        clipPath: "inset(0% 0% 0% 0%)", duration: 1, clearProps: "clipPath",
      }, at);
    };
    if (el.matches("h2,h3")) {
      if (el.querySelector("a, button, svg, mark") || !el.textContent?.trim()) {
        revealMask(el);
      } else {
        split = SplitText.create(el, { type: "lines", mask: "lines", aria: "none" });
        tl.from(split.lines, { yPercent: 105, opacity: .15, duration: .82, stagger: .085 });
      }
    } else if (el.matches(".departments section")) {
      tl.fromTo(el, { "--divider": 0 }, { "--divider": 1, clearProps: "--divider" }, .12);
    } else if (el.matches(".departments li")) {
      revealMask(el.children[0], delay);
      tl.from(el.children[1], { opacity: .15, y: 12, duration: .52 }, delay + .32);
    } else if (el.matches(".public-card")) {
      tl.from(el, { opacity: .12, y: 32, scale: .955 }, delay);
      const image = el.querySelector("img");
      if (image) revealMask(image, delay + .09);
    } else if (el.matches("img, .parallax-media, [data-video-frame]")) {
      // Image transforms belong to existing hover and parallax effects.
      revealMask(el, delay);
    } else {
      tl.from(el, { opacity: .35, y: 14, duration: .52 }, el.matches("p") ? .14 : delay);
    }
  }

  const observeEntries: IntersectionObserverCallback = entries => {
    let index = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target as HTMLElement;
      if (!waiting.delete(el)) continue;
      observer.unobserve(el);
      if (entry.boundingClientRect.top < innerHeight * .18 || skip(el)) continue;
      enter(el, index++);
    }
  };
  // IntersectionObserver resolves percentage margins against viewport width.
  const makeObserver = () => new IntersectionObserver(observeEntries, {
    rootMargin: `0px 0px -${Math.round(innerHeight * .13)}px 0px`,
  });
  let observer = makeObserver();
  function resize() {
    observer.disconnect();
    observer = makeObserver();
    waiting.forEach(el => observer.observe(el));
  }
  window.addEventListener("resize", resize);

  function register(el: Element) {
    if (seen.has(el) || el.closest("#top, .editorial-hero, dialog")) return;
    seen.add(el);
    waiting.add(el);
    observer.observe(el);
  }
  root.querySelectorAll(targets).forEach(register);
  const changes = new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.removedNodes) {
        if (node instanceof Element && !root.contains(node) && (node.matches(targets) || node.querySelector(targets))) {
          for (const el of waiting) {
            if (node.contains(el)) {
              observer.unobserve(el);
              waiting.delete(el);
              seen.delete(el);
            }
          }
        }
      }
      for (const node of record.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node.matches(targets)) register(node);
        node.querySelectorAll(targets).forEach(register);
      }
    }
  });
  changes.observe(root, { childList: true, subtree: true });
  function settle(event: Event) {
    for (const [el, tl] of active) {
      if (event.type === "hashchange" || (event.target instanceof Node && el.contains(event.target))) tl.progress(1);
    }
  }
  root.addEventListener("focusin", settle);
  root.addEventListener("pointerdown", settle, true);
  window.addEventListener("hashchange", settle);
  return () => {
    changes.disconnect();
    window.removeEventListener("resize", resize);
    observer.disconnect();
    root.removeEventListener("focusin", settle);
    root.removeEventListener("pointerdown", settle, true);
    window.removeEventListener("hashchange", settle);
    active.forEach(tl => tl.progress(1).kill());
  };
}
