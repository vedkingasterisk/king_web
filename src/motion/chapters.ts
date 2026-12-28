import gsap from "gsap";
import { effects, type Beat } from "./storyboards";

// Actual workflow controls own their state. Only their presentation changes.
const workflows: Record<string, Beat[]> = {
  services: [
    [".catalog-feature .platform img", "popup", 0],
    [".mode-list a", "read", 0.15, 0.34],
  ],
  "auto-dialer": [
    [".queue-header", "read", 0],
    [".queue-board dt", "left", 0.14, 0.34],
  ],
  "power-dialer": [
    [".station .handset", "panel", 0],
    [".station .next-up", "read", 0.36],
  ],
  "preview-dialer": [
    [".record-id", "left", 0],
    [".record-pages .timeline li", "read", 0.22, 0.23],
    [".dossier .sample-actions", "lift", 0.55],
  ],
  "predictive-dialer": [
    [".pacing .legend span", "left", 0, 0.15],
    [".pacing .plot span", "roll", 0.18, 0.45],
  ],
  "progressive-dialer": [
    [".assignments li > div:first-child", "left", 0, 0.32],
    [".assignments li > div:last-child", "right", 0.19, 0.32],
  ],
  "crm-dialer": [
    [".customer-desk .call-ticket", "left", 0],
    [".customer-desk .activity", "read", 0.24],
  ],
  "multi-language-dialer": [[".language-desk [lang]", "roll", 0.16]],
  "avatar-dialer": [
    [".response-library .sample-actions button", "left", 0, 0.25],
    [".transcript blockquote", "read", 0.32],
  ],
  "voice-broadcasting-software": [
    [".dispatch-map .source", "lift", 0],
    [".dispatch-map > svg path", "trace", 0.25, 0.18],
  ],
  "crm-development": [[".field-map > div", "read", 0.04, 0.42]],
  "custom-product-development": [
    ["#process .demo-stage > svg > path", "trace", 0],
    ["#process .demo-stage button", "lift", 0.13, 0.4],
  ],
  "voip-development": [['#process [role="group"] button', "lift", 0, 0.28]],
  contact: [[".visit-office img", "photo", 0]],
};

export function chapters(root: HTMLElement, slug: string, mobile: boolean, signal: AbortSignal) {
  const group = (target: Element) => {
    const timeline = gsap.timeline({
      defaults: {
        ease: "power3.out",
        clearProps: "opacity,transform,clipPath,transformOrigin,strokeDasharray,strokeDashoffset",
      },
      scrollTrigger: { trigger: target, start: "top 88%", once: true },
    });
    const finish = () => {
      timeline.progress(1);
    };
    target.addEventListener("focusin", finish, { signal, once: true });
    target.addEventListener("pointerdown", finish, { signal, once: true, capture: true });
    return timeline;
  };
  for (const [selector, kind, at, spread] of workflows[slug] ?? []) {
    const nodes = root.querySelectorAll<HTMLElement>(selector);
    const first = nodes[0];
    if (!first || first.closest(":target, :focus-within, [hidden]")) continue;
    const vars: gsap.TweenVars = { ...effects[kind] };
    if (kind === "roll" && slug === "predictive-dialer") {
      // Include the numeric labels positioned above the real bars.
      vars.clipPath = "inset(100% 0% 0% 0%)";
    }
    if (vars.clipPath) gsap.set(nodes, { clipPath: "inset(0% 0% 0% 0%)" });
    if (vars.transformPerspective) {
      if (mobile) Object.assign(vars, { transformPerspective: 0, rotationX: 0, rotationY: 0, y: 10 });
      else gsap.set(nodes, { transformPerspective: 1400 });
    }
    group(
      first.closest("#workflow, .catalog-feature, .field-map, .visit-office") ?? first.parentElement!,
    ).from(nodes, { opacity: 0.12, ...vars, stagger: { amount: spread ?? 0 } }, at);
  }

  for (const frame of root.querySelectorAll<HTMLElement>(".screen-frame, .filmstrip + figure .enlarge")) {
    if (frame.closest(":target, :focus-within")) continue;
    if (mobile) {
      group(frame).fromTo(
        frame,
        { clipPath: "inset(10% 4% 10% 4%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8 },
      );
    } else {
      gsap.fromTo(
        frame,
        { scale: slug === "custom-vicidial" ? 0.9 : 0.94, y: 18 },
        {
          scale: 1,
          y: 0,
          ease: "none",
          scrollTrigger: { trigger: frame.parentElement, start: "top 88%", end: "top 33%", scrub: 0.85 },
        },
      );
    }
  }

  // Animate only the incoming screen after its pixels are available.
  const swaps = new Map<Element, Animation>();
  const show = (node: Element) => {
    swaps.get(node)?.cancel();
    const animation = node.animate(
      [
        { opacity: 0.45, clipPath: "inset(0 5% 0 0)" },
        { opacity: 1, clipPath: "inset(0 0% 0 0)" },
      ],
      { duration: 360, easing: "cubic-bezier(.22,1,.36,1)" },
    );
    swaps.set(node, animation);
    animation.onfinish = () => swaps.delete(node);
  };
  const swap = new MutationObserver((changes) => {
    for (const { target } of changes) {
      if (target instanceof HTMLImageElement && target.matches(".screen-frame img, .enlarge img")) {
        if (target.complete) show(target);
        else target.addEventListener("load", () => show(target), { once: true, signal });
      }
    }
  });
  for (const frame of root.querySelectorAll(".screen-tour, .filmstrip + figure"))
    swap.observe(frame, { attributeFilter: ["src"], subtree: true });
  signal.addEventListener(
    "abort",
    () => {
      swap.disconnect();
      swaps.forEach((a) => a.cancel());
    },
    { once: true },
  );
}
