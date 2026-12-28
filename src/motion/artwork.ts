import gsap from "gsap";
import type { Scene, Reveal } from "./heroScenes";

const entrances: Record<Reveal, gsap.TweenVars> = {
  pop: { scale: .9, y: 55, rotationX: 5, transformPerspective: 1400, duration: 1.2 },
  editorial: { clipPath: "inset(15% 8% 15% 8%)", scale: 1.06, ease: "expo.out", duration: 1.2 },
  perspective: { scale: .92, rotationX: 7, rotationY: -3, transformPerspective: 1400, y: 24, duration: 1.15 },
  photo: { clipPath: "inset(100% 0% 0% 0%)", y: 16, duration: 1.05 },
  page: { transformPerspective: 1400, rotationY: -7, rotationX: 3, y: 18, duration: 1 },
  focus: { scale: .96, clipPath: "inset(6% 6% 6% 6%)", duration: .86 },
};

export function depth(element: HTMLElement, amount: number, events: AbortSignal) {
  if (!matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)").matches) return;
  const x = gsap.quickTo(element, "x", { duration: .65, ease: "power3.out" });
  const y = gsap.quickTo(element, "y", { duration: .65, ease: "power3.out" });
  const host = element.closest(".editorial-hero, .device-demo, .catalogue") ?? element;
  host.addEventListener("pointermove", event => {
    if (!(event instanceof PointerEvent) || event.pointerType !== "mouse") return;
    const rect = host.getBoundingClientRect();
    x(((event.clientX - rect.left) / rect.width * 2 - 1) * amount);
    y(((event.clientY - rect.top) / rect.height * 2 - 1) * amount);
  }, { signal: events, passive: true });
  const reset = () => { x(0); y(0); };
  host.addEventListener("pointerleave", reset, { signal: events });
  window.addEventListener("blur", reset, { signal: events });
}

function layer(parent: HTMLElement, css: string) {
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.style.cssText = "position:absolute;pointer-events:none;" + css;
  parent.appendChild(el);
  return el;
}

// During assembly, an opaque crop covers the same rectangle on the source.
// Once settled the temporary crop is removed. Neither the img nor its alt
// text is replaced. Object-fit letterboxing is measured in CSS pixels.
export function artwork(tl: gsap.core.Timeline, img: HTMLImageElement, scene: Scene,
  about: boolean, mobile: boolean, events: AbortSignal) {
  const host = img.parentElement!;
  // About has a dedicated frame. Fade the assembled frame once so that
  // the bitmap cannot bleed through the card masks during the pop-up.
  const targets: HTMLElement[] = [about ? host : img];
  const panels = mobile && !about
    ? scene.panels?.filter((_, index, all) => index === 0 || index === all.length - 1)
    : scene.panels;
  const cleanups: (() => void)[] = [];
  if (panels) {
    if (getComputedStyle(host).position === "static") gsap.set(host, { position: "relative" });
    const stage = layer(host, "visibility:hidden;overflow:hidden;");
    const surface = layer(stage, "");
    if (!about) targets.push(stage);
    const fit = () => {
      if (!img.naturalWidth || !img.offsetWidth) return;
      const w = img.offsetWidth, h = img.offsetHeight;
      const ratio = Math.min(w / img.naturalWidth, h / img.naturalHeight);
      const sw = img.naturalWidth * ratio, sh = img.naturalHeight * ratio;
      Object.assign(stage.style, { left: img.offsetLeft+"px", top: img.offsetTop+"px",
        width: w+"px", height: h+"px", visibility: "visible" });
      Object.assign(surface.style, { width: sw+"px", height: sh+"px",
        left: (w-sw)/2+"px", top: (h-sh)/2+"px" });
    };
    const sizes = new ResizeObserver(fit);
    sizes.observe(img);
    sizes.observe(host);
    img.addEventListener("load", fit, { signal: events });
    fit();
    cleanups.push(() => { sizes.disconnect(); stage.remove(); });
    const idle = gsap.timeline({ paused: true, repeat: -1, yoyo: true });
    let visible = false, entered = false;
    const playIdle = () => idle.paused(!visible || !entered || document.hidden);
    if (about && !mobile) {
      const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; playIdle(); });
      observer.observe(img);
      document.addEventListener("visibilitychange", playIdle, { signal: events });
      cleanups.push(() => observer.disconnect());
    }
    for (const [x,y,w,h,delay,kind] of panels) {
      const at = mobile && !about ? delay * .72 : delay;
      const cover = layer(surface, `left:${x}%;top:${y}%;width:${w}%;height:${h}%;background:white;`);
      const plane = layer(cover, "inset:0;");
      const crop = layer(plane, "inset:0;overflow:hidden;");
      // The full raster stays at its original aspect ratio inside every crop.
      const pixels = layer(crop, `left:${-100*x/w}%;top:${-100*y/h}%;width:${10000/w}%;height:${10000/h}%;background:url("${img.src}") center/100% 100% no-repeat;`);
      const call = kind === "call", ratio = kind === "ratio";
      if (call || ratio) {
        // Keep round corners clear of the laptop as the call layer moves.
        if (call) cover.style.borderRadius = "7%";
        if (call) {
          tl.fromTo(crop, { xPercent: -15, scale: .78, opacity: 0 },
            { xPercent: 0, scale: 1.025, opacity: 1, ease: "power3.out", duration: .43 }, at)
            .to(crop, { scale: 1, duration: .17, ease: "sine.inOut" }, at + .43);
          const ring = layer(pixels, "left:18.2%;top:44.7%;width:4.2%;aspect-ratio:1;border-radius:50%;border:1px solid #47b347;opacity:0;");
          tl.fromTo(ring, { scale: .85, opacity: .85 }, { scale: 1.9, opacity: 0, duration: .65 }, .91);
          if (!mobile) idle.fromTo(ring, { scale: 1, opacity: .65 }, { scale: 1.8, opacity: 0, duration: .75, immediateRender: false }, 1.1);
        } else {
          tl.from(crop, { opacity: 0, yPercent: 10, duration: .55 }, at);
          for (const [top, width] of [[11,20.6],[16.4,9.1]]) {
            const mask = layer(pixels, `left:35.6%;top:${top}%;width:${width}%;height:3.1%;background:white;transform-origin:right;`);
            tl.to(mask, { scaleX: 0, duration: .48, ease: "power2.out" }, at + .07);
          }
        }
        if (!mobile) {
          const float = layer(cover, "inset:0;");
          float.appendChild(plane);
          idle.to(float, { y: call ? -3 : 3, duration: 3.4, ease: "sine.inOut" }, 0);
          depth(plane, call ? 8 : -5, events);
        }
      } else {
        // Preserve the surrounding laptop and photographic detail. The two
        // count badges are pill-shaped, not rectangular holes in the photo.
        if (about) {
          cover.style.borderRadius = "999px";
          cover.style.overflow = "hidden";
        } else {
          cover.style.maskImage = "linear-gradient(transparent,black 9%,black 91%,transparent),linear-gradient(90deg,transparent,black 7%,black 93%,transparent)";
          cover.style.maskComposite = "intersect";
          cover.style.opacity = scene.reveal === "perspective" ? ".87" : ".64";
        }
        const horizontal = kind === "scan" || kind === "row" || kind === "left";
        const start = horizontal ? "inset(0% 100% 0% 0%)" :
          kind === "zoom" ? "inset(48% 48% 48% 48% round 40%)" : "inset(100% 0% 0% 0%)";
        tl.fromTo(crop, { clipPath: start }, { clipPath: "inset(0% 0% 0% 0% round 0%)",
          duration: kind === "scan" ? .65 : .42, ease: "power2.inOut" }, at);
      }
      if (!about || mobile || (!call && !ratio)) tl.set(cover, { display: "none" }, 1.58);
    }
    tl.call(() => {
      entered = true;
      if (about && !mobile) playIdle();
      else { sizes.disconnect(); stage.remove(); }
    }, [], 1.59);
  }
  const start = about ? { ...entrances.pop, y: 45, rotationX: 4, scale: .88, duration: .9 } : entrances[scene.reveal];
  if (start.transformPerspective && !mobile) gsap.set(targets, { transformPerspective: 1400 });
  if (start.clipPath) gsap.set(targets, { clipPath: "inset(0% 0% 0% 0%)" });
  tl.from(targets, { opacity: 0, ease: "power4.out", ...start,
    ...(about && !mobile ? { filter: "blur(4px)" } : {}),
    ...(mobile ? { rotationX: 0, rotationY: 0, y: 12, duration: .7 } : {}),
    ...(scene.reveal === "page" ? { duration: .58 } : {}),
    clearProps: "transform,opacity,filter,clipPath" }, .2);
  if (scene.depth && !mobile) {
    // The parent of the image is also the copy grid, so activate depth on the image alone after assembly.
    const enable = gsap.context(() => {});
    tl.call(() => enable.add(() => depth(img, scene.depth!, events)), [], 1.6);
    cleanups.push(() => enable.revert());
  }
  return () => cleanups.forEach(fn => fn());
}
