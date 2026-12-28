import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { artwork, depth } from "./artwork";
import { effects, storyboards } from "./storyboards";
import { scenes } from "./heroScenes";

gsap.registerPlugin(SplitText, DrawSVGPlugin);

export function heroMotion(root: HTMLElement, slug: string, mobile: boolean, events: AbortSignal) {
  if (location.hash || root.matches(":focus-within")) return () => {};
  const template = slug === "blog" && root.querySelector(".archive-stories") ? "archive" : slug;
  const sequence = storyboards[template as keyof typeof storyboards];
  const hero = sequence ? root : root.querySelector<HTMLElement>(".editorial-hero");
  const heading = hero?.querySelector<HTMLElement>("h1");
  const copy = heading?.parentElement;
  if (!hero || !heading || !copy) return () => {};
  const service = root.hasAttribute("data-service");
  root.dataset.motionScene = template;
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out", duration: 0.55 } });
  const from = (selector: string, vars: gsap.TweenVars, at: number, scope: Element = hero) => {
    const nodes = scope.querySelectorAll(selector);
    if (vars.clipPath && nodes.length) gsap.set(nodes, { clipPath: "inset(0% 0% 0% 0%)" });
    if (vars.transformPerspective && mobile)
      vars = { ...vars, transformPerspective: 0, rotationX: 0, rotationY: 0, y: 10 };
    if (vars.transformPerspective && nodes.length) gsap.set(nodes, { transformPerspective: 1400 });
    if (nodes.length)
      tl.from(
        nodes,
        {
          opacity: 0,
          clearProps: "transform,transformOrigin,opacity,clipPath,strokeDashoffset,strokeDasharray",
          ...vars,
        },
        at,
      );
  };
  const about = slug === "about-us";
  const fast = slug === "brochure";
  const scene = scenes[slug];
  let cleanup: (() => void) | undefined;

  from(
    sequence ? ".crumbs nav, .public-trail" : "nav",
    { x: -8, duration: 0.3 },
    0,
    sequence ? hero : copy,
  );
  // Use the browser's actual line breaks and restore the original text nodes.
  // Keep rich article markup and the small project label intact.
  const split =
    slug === "article" || slug === "custom-product-development"
      ? undefined
      : SplitText.create(heading, { type: "lines", mask: "lines", aria: "none" });
  if (split) {
    tl.from(
      split.lines,
      {
        yPercent: 104,
        opacity: 0.15,
        duration: fast ? 0.42 : 0.62,
        ease: "power4.out",
        stagger: { amount: 0.13 },
        onComplete: () => split.revert(),
      },
      0.1,
    );
  } else from("h1", { ...effects.roll }, 0.08);

  if (sequence) {
    if (root.hasAttribute("data-solution")) {
      from("[data-solution-entry]:not(.catalogue) .lead", { y: 11 }, 0.27);
      from(".routing-title .actions, .billing-title .actions, .notes-title .actions", { y: 10 }, 0.44);
    }
    for (const [selector, effect, at, spread] of sequence) {
      from(selector, { ...effects[effect], stagger: { amount: spread ?? 0 } }, at);
    }
  } else {
    from(":scope > p", { y: 14, stagger: 0.08 }, 0.28, copy);
    if (!fast)
      from(":scope > a, :scope > div > a", { y: 10, stagger: 0.07, duration: 0.5 }, about ? 1 : 0.45, copy);
  }

  if (about) {
    from("dl > div", { y: 8, stagger: 0.08 }, 0.46);
    for (const el of hero.querySelectorAll<HTMLElement>("[data-count]")) {
      const value = Number(el.dataset.count);
      const counter = { value: 0 };
      tl.to(
        counter,
        {
          value,
          duration: 1,
          ease: "power2.out",
          onUpdate() {
            el.textContent = Math.round(counter.value).toLocaleString("en-US");
          },
        },
        0.5,
      );
    }
  }
  const image = hero.querySelector<HTMLImageElement>(
    service ? "[data-service-art]" : slug === "solutions" ? ".catalogue > img" : ".editorial-art",
  );
  if (image && scene) cleanup = artwork(tl, image, scene, about, mobile, events);

  switch (slug) {
    case "our-team":
      from(
        "img",
        {
          clipPath: (i: number) => (i ? "inset(0 0 100% 0)" : "inset(100% 0 0 0)"),
          duration: 1.04,
          stagger: 0.16,
          ease: "expo.out",
        },
        0.19,
      );
      break;
    case "clients-reviews":
      from(".globe ellipse", { drawSVG: "0%", duration: 0.8, stagger: 0.04 }, 0.16);
      from(".globe .route", { stagger: 0.085 }, 0.43);
      from(".globe circle, .globe text", { y: 5, stagger: 0.04 }, 0.58);
      from(".globe + div", { clipPath: "inset(0 100% 0 0)" }, 0.85);
      break;
    case "pricing":
      from('[aria-label="Select product"] button', { scale: 0.93, stagger: 0.065 }, 0.38, root);
      from(".plans h3, .plans h3 + p", { y: 14, stagger: 0.06 }, 0.43, root);
      from(".plans li", { ...effects.read, stagger: { amount: 0.46 } }, 0.47, root);
      break;
    case "faq":
      from('input[type="search"]', { clipPath: "inset(0 100% 0 0)", duration: 0.6 }, 0.42, root);
      from('[aria-label="Filter questions by topic"] button', { x: -8, stagger: 0.06 }, 0.6, root);
      break;
    case "career":
      from("img + img", { y: 32, scale: 0.9, duration: 0.8 }, 0.56);
      break;
    case "our-culture":
      from("img + img", { x: -18, rotation: -6, scale: 0.84, duration: 0.9 }, 0.5);
      break;
    case "ivr-solution":
      from(
        ".phone-menu [data-guide-id=keypad]",
        { scale: 0.83, stagger: { grid: [4, 3], each: 0.035 }, duration: 0.34 },
        0.24,
      );
      from(".ivr-branch", { x: -24, stagger: 0.11 }, 0.61);
      from(".phone-menu [role=status]", { y: 6 }, 0.94);
      break;
    case "browser-based-mobile-dialer": {
      const device = hero.querySelector<HTMLElement>(".dialer-device");
      if (device && !mobile) depth(device.parentElement!, 5, events);
      break;
    }
    case "voip-development": {
      const line = root.querySelector(".signal-path [role=group]");
      if (line)
        tl.fromTo(line, { "--trace": 0 }, { "--trace": 1, duration: 0.64, ease: "power2.inOut" }, 0.31);
      break;
    }
    case "asterisk-development":
      from(".demo-stage > svg > path:first-child", { ...effects.trace }, 0.24);
      from(".demo-stage svg g", { ...effects.dial, stagger: 0.15 }, 0.26);
      from(".path-options button", { x: -14, stagger: 0.11 }, 0.46);
      break;
    case "pbx-solution":
      from(".demo-stage > svg > path", { ...effects.trace, duration: 0.29 }, 0.16);
      from(".demo-stage g path", { ...effects.trace, duration: 0.48, stagger: 0.08 }, 0.34);
      from(".demo-stage g circle, .demo-stage g text", { ...effects.dial, stagger: 0.04 }, 0.56);
      from(".path-options button", { ...effects.read, stagger: 0.065 }, 0.68);
      break;
    case "cluster-dialer-setup":
      from(".cluster-services > div", { ...effects.lift, stagger: 0.11 }, 0.17);
      from(".cluster h3", { ...effects.read }, 0.29);
      from(".cluster > svg > path", { ...effects.trace, duration: 0.42, stagger: 0.065 }, 0.4);
      from(".servers > div", { y: 14, stagger: { each: 0.08, from: "center" } }, 0.62);
      from(".servers .sample-bar > div", { ...effects.meter, stagger: 0.05 }, 0.73);
      break;
  }
  if (tl.duration() > 1.6) tl.timeScale(tl.duration() / 1.6);
  const play = () => tl.play();
  const finish = () => {
    if (tl.progress() < 1) tl.progress(1);
  };
  for (const event of ["focusin", "pointerdown"])
    hero.addEventListener(event, finish, { once: true, signal: events, capture: true });
  window.addEventListener("hashchange", finish, { once: true, signal: events });
  if (document.documentElement.hasAttribute("data-ka-intro")) {
    window.addEventListener("ka-reveal", play, { once: true, signal: events });
  } else play();
  return () => {
    delete root.dataset.motionScene;
    cleanup?.();
    if (split?.isSplit) split.revert();
    hero.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
      el.textContent = Number(el.dataset.count).toLocaleString("en-US");
    });
  };
}
