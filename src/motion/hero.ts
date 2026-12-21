import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { artwork, depth } from "./artwork";
import { scenes } from "./heroScenes";

gsap.registerPlugin(SplitText, DrawSVGPlugin);

export function heroMotion(root: HTMLElement, slug: string, mobile: boolean, events: AbortSignal) {
  if (root.hasAttribute("data-solution")) {
    const nodes = root.querySelectorAll("[data-solution-entry]");
    if (!nodes.length || location.hash) return () => {};
    const intro = gsap.from(nodes, {
      paused: true, y: 12, opacity: .74, stagger: .075, duration: .65,
      ease: "power3.out", clearProps: "transform,opacity",
    });
    if (document.documentElement.hasAttribute("data-ka-intro")) {
      window.addEventListener("ka-reveal", () => intro.play(), { once: true, signal: events });
    } else intro.play();
    return () => { intro.revert(); };
  }
  const service = root.hasAttribute("data-service");
  const hero = root.querySelector<HTMLElement>(".editorial-hero");
  const heading = hero?.querySelector<HTMLElement>(service ? "[data-service-title]" : "h1");
  const copy = service ? hero?.querySelector<HTMLElement>("[data-service-copy]") : heading?.parentElement;
  if (!hero || !heading || !copy || (service && location.hash)) return () => {};
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out", duration: .55 } });
  const from = (selector: string, vars: gsap.TweenVars, at: number, scope: Element = hero) => {
    const nodes = scope.querySelectorAll(selector);
    if (vars.clipPath && nodes.length) gsap.set(nodes, { clipPath: "inset(0% 0% 0% 0%)" });
    if (vars.transformPerspective && nodes.length) gsap.set(nodes, { transformPerspective: 1400 });
    if (nodes.length) tl.from(nodes, { opacity: 0, clearProps: "transform,opacity,clipPath", ...vars }, at);
  };
  const about = slug === "about-us";
  const fast = slug === "brochure";
  const scene = scenes[slug];
  let cleanup: (() => void) | undefined;

  from("nav", { x: -8, duration: .38 }, .08, copy);
  // Use the browser's actual line breaks and restore the original text nodes.
  const split = SplitText.create(heading, { type: "lines", mask: "lines", aria: "none" });
  tl.from(split.lines, { yPercent: 105, opacity: .15, duration: fast ? .72 : .8, ease: "power4.out",
    stagger: .08, onComplete: () => split.revert() }, .14);
  from(":scope > p", { y: 14, stagger: .08 }, .28, copy);
  from(":scope > ul li", { x: -12, stagger: .07 }, .52, copy);
  from(":scope > a, :scope > div > a", { y: 10, stagger: .07, duration: .5 }, .45, copy);

  if (about) {
    from("dl > div", { y: 8, stagger: .08 }, .46);
    for (const el of hero.querySelectorAll<HTMLElement>("[data-count]")) {
      const value = Number(el.dataset.count);
      const counter = { value: 0 };
      tl.to(counter, { value, duration: 1, ease: "power2.out",
        onUpdate() { el.textContent = Math.round(counter.value).toLocaleString("en-US"); },
      }, .5);
    }
  }
  const image = hero.querySelector<HTMLImageElement>(service ? "[data-service-art]" : "img");
  if (image && scene) cleanup = artwork(tl, image, scene, about, mobile, events);
  else if (image && slug !== "our-team") {
    from("img", { clipPath: "inset(12% 0% 88% 0%)", scale: 1.075, duration: 1 }, .36);
  }
  switch (slug) {
    case "our-team":
      from("img", { clipPath: (i: number) => i ? "inset(0 0 100% 0)" : "inset(100% 0 0 0)",
        duration: 1.04, stagger: .16, ease: "expo.out" }, .19);
      break;
    case "clients-reviews":
      from(".globe ellipse", { drawSVG: "0%", duration: .8, stagger: .04 }, .16);
      from(".globe .route", { stagger: .085 }, .43);
      from(".globe circle, .globe text", { y: 5, stagger: .04 }, .58);
      from(".globe + div", { clipPath: "inset(0 100% 0 0)" }, .85);
      break;
    case "pricing":
      from('[aria-label="Select product"] button', { scale: .93, stagger: .065 }, .38, root);
      from('[aria-label="Select product"] ~ .grid > div > h3', { y: 15, stagger: .11 }, .62, root);
      break;
    case "faq":
      from('input[type="search"]', { clipPath: "inset(0 100% 0 0)", duration: .6 }, .42, root);
      from('[aria-label="Filter questions by topic"] button', { x: -8, stagger: .06 }, .6, root);
      break;
    case "career":
      from("img + img", { y: 32, scale: .9, duration: .8 }, .56);
      break;
    case "our-culture":
      from("img + img", { x: -18, rotation: -6, scale: .84, duration: .9 }, .5);
      break;
    case "ivr-solution":
      from("#ivr-keypad .demo-control", { scale: .83, stagger: { grid: [4,3], each: .035 }, duration: .34 }, .24);
      from(".ivr-branch", { x: -24, stagger: .11 }, .61);
      from("#ivr-keypad [role=status]", { y: 6 }, .94);
      break;
    case "browser-based-mobile-dialer": {
      const device = hero.querySelector<HTMLElement>(".dialer-device");
      if (!device) break;
      from(".dialer-device", { rotationX: mobile ? 0 : 7, rotationY: mobile ? 0 : -3, scale: .92,
        y: 24, transformPerspective: 1400, duration: 1 }, .16);
      from(".dialer-device > *", { clipPath: "inset(0 0 100% 0)", stagger: .075 }, .47);
      from(".dialer-device button", { scale: .9, stagger: .09 }, .84);
      if (!mobile) depth(device.parentElement!, 4, events);
      break;
    }
    case "asterisk-development":
    case "cluster-dialer-setup":
    case "pbx-solution":
    case "voip-development": {
      const cluster = slug === "cluster-dialer-setup", pbx = slug === "pbx-solution";
      const voip = slug === "voip-development";
      const order = cluster ? "center" : "start";
      from(".demo-stage > svg > path:first-child", {
        drawSVG: cluster ? "50% 50%" : "0%", duration: voip ? 1 : .72, ease: "power2.inOut",
      }, .25);
      from(".demo-stage circle", { transformOrigin: "center", scale: .1,
        duration: .32, stagger: { amount: .65, from: order } }, .3);
      from(".demo-stage button", { x: pbx ? -19 : 0, y: cluster ? 15 : voip ? -9 : 7,
        stagger: { amount: .42, from: order } }, .54);
      if (voip) from(".demo-stage button svg", { y: 4, stagger: .1 }, .78);
      if (pbx) from(".demo-stage .demo-label", { clipPath: "inset(0 100% 0 0)" }, .12);
      break;
    }
  }
  if (!root.matches(".services") && tl.duration() > 1.42) tl.timeScale(tl.duration() / 1.42);
  const play = () => tl.play();
  hero.addEventListener("focusin", () => tl.progress(1), { once: true, signal: events });
  if (document.documentElement.hasAttribute("data-ka-intro")) {
    window.addEventListener("ka-reveal", play, { once: true, signal: events });
  } else play();
  return () => {
    cleanup?.();
    if (split.isSplit) split.revert();
    hero.querySelectorAll<HTMLElement>("[data-count]").forEach(el => {
      el.textContent = Number(el.dataset.count).toLocaleString("en-US");
    });
  };
}
