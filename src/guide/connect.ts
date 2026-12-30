import { entries, type Family, type Language, type GuideConfig, type Tip, type TargetId } from "./registry";
import { flight, dock, restingDock, pinnedDock, place, rendered, visible, type Box } from "./geometry";
import { canIntroduce, readSession, saveSession } from "./policy";
import { enableMove } from "./move";
import { scrollHintsEnabled, sectionVisits } from "./sections";
import { trackGuide } from "../snapshot";

type Option = { tip: Tip; el: HTMLElement; text: string };
type Highlight = { el: HTMLElement; text: string; tip?: Tip };
type Cue = Highlight & { serial: number; layout: ReturnType<typeof place>; origin: Box };
export type View = {
  home?: Box;
  pinned?: boolean;
  cue?: Cue;
  menu?: Option[];
  paused?: boolean;
  reduced?: boolean;
};
type Params = {
  family: Family;
  slug: string;
  lang: Language;
  host: HTMLElement;
  config: GuideConfig;
  set: (v: View) => void;
};
export type Controls = ReturnType<typeof connect>;
const target = "[data-guide-id]";
const video = "video:not([data-guide-background]), iframe[src*='youtube']";
const controls = [
  "[data-guide-avoid]",
  "[role=alertdialog]",
  "[data-consent]",
  ".archive-input",
  ".edition",
  "[data-chat]",
  "a,button,summary,select,input,textarea,label,iframe,video,.work-image,[role=status],[role=button],[role=tab],[role=switch]",
].join(",");
const obstacles = [controls, "h1,h2,h3,h4,p,blockquote,dt,dd,table,img,[role=group]"].join(",");
const triggerFields = "input:not([type=range]),textarea,select,[contenteditable=true]";
const translate = (p: Box) => `translate3d(${p.left}px,${p.top}px,0)`;
// A real reload gets one fresh hint. Do not clear the saved position or
// reset the session budget when the app changes routes or languages.
let reloadPending = typeof window !== "undefined" &&
  (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "reload";

// One connection per route. Observe new subtrees rather than rewalking the
// document on each carousel tick, scroll or user interaction.
export function connect({ family, slug, lang, host, config, set }: Params) {
  const root = document.getElementById("root")!;
  const header = root.querySelector("header");
  const mover = host.querySelector<HTMLElement>(".sora-travel")!;
  const measure = host.querySelector<HTMLElement>(".sora-measure")!;
  const trigger = host.querySelector("button")!;
  const tips = entries(family, slug).filter((t) => config.targets.includes(t.id));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const session = readSession();
  const abort = new AbortController();
  const { signal } = abort;
  const nodes = new Map<HTMLElement, Option>();
  const onscreen = new Set<HTMLElement>();
  const visits = sectionVisits(family, nodes, onscreen);
  let visitTimer = 0;
  let followFrame = 0;
  let settledY = window.scrollY;
  let sectionMode = false;
  const replay = () => reloadPending && config.enabled && config.limit > 0 &&
    !motion.matches && Number.isFinite(session.last);
  const view: View = { pinned: !!session.position };
  let idle = 0,
    finish = 0,
    frame = 0,
    settle = 0,
    serial = 0;
  let dragging = false,
    quiet = false,
    scrolling = false;
  let pending: { option: Option; keyboard: boolean; until: number; sample?: DOMRect } | undefined;
  let animation: Animation | undefined;
  const emit = () => {
    if (!signal.aborted) set({ ...view });
  };
  const track = (kind: Parameters<typeof trackGuide>[0], id?: TargetId) => trackGuide(kind, family, id);
  const top = () => Math.max(0, header?.getBoundingClientRect().bottom ?? 0) + 8;
  function scene() {
    const rectangles: Box[] = [];
    const interactive: Box[] = [];
    for (const el of onscreen) {
      if (
        !el.isConnected ||
        el.closest("[aria-hidden=true]") ||
        (el.closest("details:not([open])") && !el.matches("summary"))
      )
        continue;
      if (el.matches("h1,h2,h3,h4,p,dt,dd")) {
        const range = document.createRange();
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        // Measure painted text, not the empty flex space beside a title.
        while (walker.nextNode()) {
          range.selectNodeContents(walker.currentNode);
          rectangles.push(...range.getClientRects());
        }
        continue;
      }
      const r = el.getBoundingClientRect();
      if (r.width && r.height) {
        rectangles.push(r);
        if (el.matches(controls)) interactive.push(r);
      }
    }
    return { ...bounds(), obstacles: rectangles, interactive };
  }
  function bounds() {
    const css = getComputedStyle(host);
    const vp = window.visualViewport;
    const x = vp?.offsetLeft ?? 0,
      y = vp?.offsetTop ?? 0;
    const edge = parseFloat(css.marginLeft);
    return {
      width: x + (vp?.width ?? document.documentElement.clientWidth),
      height: y + (vp?.height ?? innerHeight),
      top: Math.max(top(), y + edge),
      left: x + edge,
      right: edge,
      bottom: parseFloat(css.marginBottom),
      size: mover.offsetWidth,
    };
  }
  function pinnedHome(position: { left: number; top: number }) {
    const reserved = Array.from(
      root.querySelectorAll(
        "[data-guide-avoid],[data-consent],[data-chat],input:focus,textarea:focus,select:focus,button:focus-visible,a:focus-visible",
      ),
      (el) => el.getBoundingClientRect(),
    ).filter((r) => r.width && r.height);
    return pinnedDock(bounds(), position, reserved);
  }
  function suppressed() {
    return (
      document.hidden ||
      !!document.fullscreenElement ||
      document.documentElement.matches("[data-ka-intro],[data-ka-flight]") ||
      !!root.querySelector(".ka-intro, dialog[open], [role=dialog][aria-modal=true]")
    );
  }
  function cuesPaused() {
    const focus = document.activeElement;
    if (
      document.body.style.overflow === "hidden" ||
      document.documentElement.matches(".ka-changing") ||
      root.querySelector(
        "header [aria-expanded=true], .contents-menu[open], [aria-controls=jump-list][aria-expanded=true]",
      ) ||
      (focus?.matches(triggerFields) && !host.contains(focus)) ||
      focus?.closest("iframe") ||
      (window.visualViewport && visualViewport!.height < innerHeight * 0.72 && visualViewport!.scale === 1)
    )
      return true;
    for (const el of onscreen)
      if (el.matches(video) && (!(el instanceof HTMLVideoElement) || !el.paused)) return true;
    return false;
  }
  function candidates(automatic = false) {
    const header = top();
    const picked = new Map<TargetId, Option & { score: number }>();
    const comparing = root.querySelector(".theme-comparison");
    for (const option of nodes.values()) {
      const { tip, el } = option;
      if (comparing && tip.section !== "comparison") continue;
      if (
        automatic &&
        (tip.eligibility !== "automatic" ||
          !onscreen.has(el) ||
          (!replay() && !canIntroduce(config, session, family, tip.id, motion.matches)))
      )
        continue;
      if (!rendered(el)) continue;
      const inView = visible(el, header);
      if (!inView && (automatic || tip.eligibility === "visible-only")) continue;
      const rect = el.getBoundingClientRect();
      const distance = Math.abs(rect.top + rect.height / 2 - innerHeight * 0.5) / innerHeight;
      const current = el.matches("[aria-pressed=true],[aria-selected=true],details[open]>summary");
      const score = Number(inView) * 100 + tip.priority * 4 - Number(current) * 2 - Math.min(3, distance);
      if (!picked.has(tip.id) || picked.get(tip.id)!.score < score)
        picked.set(tip.id, { ...option, score });
    }
    return Array.from(picked.values()).sort((a, b) => b.score - a.score);
  }
  function travel(from: Box, to: Box, glide: boolean) {
    animation?.cancel();
    if (motion.matches) return;
    const distance = Math.hypot(to.left - from.left, to.top - from.top);
    const direction = Math.sign(to.left - from.left);
    const ceiling = top();
    const arc = flight(from, to, ceiling);
    // Keep the takeoff and landing at the real hit boxes. Lift and enlarge
    // the character in the middle of a jump, away from the target.
    animation = mover.animate(arc.map((p, i) => {
      const lift = Math.sin(Math.PI * i / (arc.length - 1));
      const scale = 1 + (glide ? .32 : .18) * lift;
      const hop = distance ? 0 : Math.min(56, Math.max(0, from.top - ceiling)) * lift;
      return {
        transform: translate(p) + ` translateY(${-hop}px) rotate(${direction * 14 * lift}deg) scale(${scale})`,
        opacity: distance && !glide ? 1 - .2 * lift : 1,
      };
    }), { duration: Math.min(380, 260 + distance * .16), easing: "cubic-bezier(.28,0,.2,1)" });
  }
  function clear(returning = false) {
    clearTimeout(finish);
    cancelAnimationFrame(followFrame);
    animation?.cancel();
    const cue = view.cue;
    if (!cue) return;
    cue.el.removeAttribute("data-sora-point");
    view.cue = undefined;
    if (returning && view.home && cue.layout.at !== view.home)
      travel(cue.layout.at, view.home, cue.layout.glide);
  }
  function cancel() {
    clearTimeout(idle);
    clearTimeout(visitTimer);
    pending = undefined;
    const changed = view.menu || view.cue;
    clear();
    view.menu = undefined;
    if (changed) emit();
  }
  function close(restore: boolean) {
    quiet = false;
    track("dismissed", view.cue?.tip?.id);
    cancel();
    if (restore) trigger.focus({ preventScroll: true });
    schedule();
  }
  function layoutAt(el: HTMLElement, origin: Box, home: Box, space: ReturnType<typeof scene>) {
    const hit = el.closest(".archive-input")?.getBoundingClientRect() ?? origin;
    return place(space, home, hit, measure.getBoundingClientRect(), motion.matches);
  }
  function shifted(origin: Box, now: Box) {
    return Math.abs(now.left - origin.left) + Math.abs(now.top - origin.top) > 4 ||
      Math.abs(now.width - origin.width) > 2 || Math.abs(now.height - origin.height) > 2;
  }
  function point(option: Highlight, manual: boolean, visit = false) {
    const { tip, el, text } = option;
    if (suppressed() || cuesPaused() || !visible(el, top())) return;
    const space = scene(),
      home = session.position
        ? pinnedHome(session.position)
        : (dock(space) ?? view.home ?? restingDock(space, space.interactive));
    if (!home) return;
    measure.textContent = text;
    const origin = el.getBoundingClientRect();
    const layout = layoutAt(el, origin, home, space);
    view.home = home;
    view.cue = { ...option, origin, serial: ++serial, layout };
    el.setAttribute("data-sora-point", "");
    if (!manual && !visit && !reloadPending) {
      session.families.push(family);
      session.last = Date.now();
      saveSession(session);
    }
    if (!manual) sectionMode = true;
    reloadPending = false;
    travel(home, layout.at, layout.glide);
    if (tip) track("shown", tip.id);
    emit();
    // Follow the measured target while the page's entrance animation plays.
    // Remeasure the surrounding layout only if the target actually moved.
    const until = performance.now() + 1400;
    function follow() {
      if (!view.cue || signal.aborted) return;
      if (shifted(view.cue.origin, el.getBoundingClientRect())) schedule();
      if (performance.now() < until) followFrame = requestAnimationFrame(follow);
    }
    if (!motion.matches) followFrame = requestAnimationFrame(follow);
    finish = window.setTimeout(
      () => {
        clear(true);
        emit();
        if (visit) visitTimer = window.setTimeout(visitSection, 420);
      },
      manual ? 5500 : visit ? 3400 : 4300,
    );
  }
  function busy() {
    return (
      quiet ||
      pending ||
      moving.active() ||
      dragging ||
      scrolling ||
      view.cue ||
      view.menu ||
      suppressed() ||
      cuesPaused() ||
      !document.getSelection()?.isCollapsed ||
      (document.activeElement !== trigger && document.activeElement?.matches(":focus-visible"))
    );
  }
  function visitSection(fresh = false, attempts = 0) {
    if (signal.aborted || busy() || !scrollHintsEnabled(config, motion.matches)) return;
    const next = visits.next(top(), fresh, fresh && attempts < 5);
    if (next) point(next, false, true);
    else if (fresh && attempts < 8)
      visitTimer = window.setTimeout(() => visitSection(true, attempts + 1), 90);
  }
  function introduce(attempts = 0) {
    if (signal.aborted || busy() || sectionMode) return;
    const restored = replay() && scrollHintsEnabled(config, motion.matches);
    // Reload can restore the reader halfway down a page. Prefer the current
    // section there, and allow a hero control to fade in at the top.
    if (restored && window.scrollY > 0) {
      visitSection(true);
      return;
    }
    const first = candidates(true)[0];
    if (first) return point(first, false);
    if (restored && (attempts >= 16 || !Array.from(onscreen).some(
      el => nodes.get(el)?.tip.eligibility === "automatic",
    ))) {
      const fallback = visits.next(top());
      if (fallback) return point(fallback, false);
    }
    if (attempts < 16 && (replay() || tips.some(t => t.eligibility === "automatic" &&
      canIntroduce(config, session, family, t.id, motion.matches)))) {
      idle = window.setTimeout(() => introduce(attempts + 1), 80);
    }
  }
  function refresh() {
    frame = 0;
    if (signal.aborted) return;
    view.paused = suppressed();
    view.reduced = motion.matches;
    if (view.paused) {
      moving.cancel();
      if (document.hidden) {
        emit();
        return;
      }
      cancel();
      emit();
      return;
    }
    if (moving.active() || (scrolling && view.home)) return;
    const paused = cuesPaused();
    if (paused) {
      pending = undefined;
      clear();
    }
    if (view.cue) {
      const { el, origin } = view.cue;
      const now = el.getBoundingClientRect();
      if (!visible(el, top())) clear();
      else if (view.home && shifted(origin, now)) {
        view.cue = { ...view.cue, origin: now, layout: layoutAt(el, now, view.home, scene()) };
      }
    }
    if (!view.cue && !view.menu) {
      if (session.position) view.home = pinnedHome(session.position);
      else {
        const space = scene();
        view.home = restingDock(space, space.interactive);
      }
    }
    if (view.menu) {
      const valid = view.menu.filter((o) => nodes.has(o.el) && rendered(o.el));
      if (valid.length !== view.menu.length) view.menu = valid;
    }
    emit();
    clearTimeout(idle);
    if (
      !paused &&
      !quiet &&
      !pending &&
      !motion.matches &&
      !view.cue &&
      !view.menu &&
      view.home &&
      !sectionMode &&
      (replay() || !session.families.includes(family))
    ) {
      idle = window.setTimeout(introduce, 0);
    }
  }
  function schedule() {
    if (!frame && !signal.aborted) frame = requestAnimationFrame(refresh);
  }
  function settleScroll() {
    scrolling = false;
    const moved = Math.abs(window.scrollY - settledY) >= 1;
    if (moved) settledY = window.scrollY;
    if (moved && !pending && !view.menu && !moving.active() && scrollHintsEnabled(config, motion.matches)) {
      sectionMode = true;
      quiet = false;
    }
    refresh();
    if (!pending) {
      if (moved && sectionMode) visitSection(true);
      if (!motion.matches && !view.paused && !view.menu && !view.cue && !cuesPaused()) {
        const target = candidates().find(({ el }) => onscreen.has(el) && visible(el, top()));
        if (target)
          host.dispatchEvent(new CustomEvent("sora-look", { detail: target.el.getBoundingClientRect() }));
      }
      return;
    }
    const { option, keyboard } = pending;
    const rect = option.el.getBoundingClientRect();
    const last = pending.sample;
    pending.sample = rect;
    const movingTarget =
      !motion.matches &&
      (!last ||
        Math.abs(last.top - rect.top) +
          Math.abs(last.left - rect.left) +
          Math.abs(last.width - rect.width) >
          0.5);
    if (movingTarget || !visible(option.el, top())) {
      // Existing reveal effects may finish just after the scroll stops.
      if (performance.now() < pending.until && option.el.isConnected)
        settle = window.setTimeout(settleScroll, 100);
      else pending = undefined;
      return;
    }
    pending = undefined;
    if (keyboard) {
      // Several existing controls preview a selection on native focus.
      option.el.setAttribute("data-guide-focus", "");
      try {
        option.el.focus({ preventScroll: true });
      } finally {
        option.el.removeAttribute("data-guide-focus");
      }
    }
    if (!option.el.matches(triggerFields) || !keyboard) point(option, true);
  }
  function scroll(e: Event) {
    // Horizontal galleries can move continuously while the document is still.
    if (e.target instanceof Element) {
      if (!host.contains(e.target) && view.cue && e.target.contains(view.cue.el)) cancel();
      return;
    }
    if (!scrolling) {
      clearTimeout(idle);
      clearTimeout(visitTimer);
      clear();
      // Keep the fixed launcher in place until scrolling settles.
      scrolling = true;
      emit();
    }
    clearTimeout(settle);
    settle = window.setTimeout(settleScroll, 55);
  }
  function open() {
    quiet = true;
    cancel();
    view.menu = candidates();
    track("opened");
    emit();
  }
  function next() {
    if (view.menu?.length) {
      view.menu = [...view.menu.slice(1), view.menu[0]];
      emit();
      host.querySelector(".sora-panel")?.scrollTo({ top: 0 });
    }
  }
  function show(id: TargetId, keyboard: boolean) {
    const option = view.menu?.find((o) => o.tip.id === id);
    cancel();
    if (!option || !rendered(option.el)) return;
    if (host.contains(document.activeElement)) trigger.focus({ preventScroll: true });
    // Avoid incidental hover selection when a popover disappears over a list.
    root.setAttribute("data-guide-dismissed", "");
    window.addEventListener("pointermove", resumeHover, { signal, once: true, passive: true });
    track("requested", id);
    pending = { option, keyboard, until: performance.now() + 2200 };
    // The popover itself can be over the target until React closes it.
    const rect = option.el.getBoundingClientRect();
    const offscreen =
      !onscreen.has(option.el) ||
      rect.top < top() ||
      rect.bottom > innerHeight ||
      rect.left < 0 ||
      rect.right > innerWidth;
    if (offscreen && option.tip.eligibility !== "visible-only") {
      option.el.scrollIntoView({
        block: "center",
        inline: "nearest",
        behavior: motion.matches ? "instant" : "smooth",
      });
    }
    clearTimeout(settle);
    settle = window.setTimeout(settleScroll, offscreen ? 350 : 40);
  }

  // Calls originate only from an explicit source click. No submitted
  // selector or link is ever interpreted as a command.
  let guiding = 0;
  function guide(focus: string) {
    clearTimeout(guiding);
    quiet = true;
    const targets: Record<string, string[]> = {
      demo: ["demo"],
      history: ["timeline"],
      statistics: ["statistics"],
      expertise: ["expertise"],
      pricing: ["product"],
      features: ["features"],
      jobs: ["job"],
      apply: ["application", "job"],
      contact: ["details", "callback"],
      inquiry: ["inquiry", "callback"],
      directory: ["category", "task"],
      screens: ["gallery", "screen"],
      product: ["availability", "workflow", "try", "gallery"],
    };
    const until = performance.now() + 6000;
    function seek() {
      if (signal.aborted || view.menu || moving.active() || document.activeElement?.matches(triggerFields))
        return;
      const available = candidates();
      if (performance.now() > until) return;
      if (suppressed() || cuesPaused() || !available.length || !view.home) {
        guiding = window.setTimeout(seek, 150);
        return;
      }
      const options = Object.prototype.hasOwnProperty.call(targets, focus) ? targets[focus] : [];
      const chosen =
        options.map((id) => available.find((item) => item.tip.id === id)).find(Boolean) ?? available[0];
      view.menu = available;
      show(chosen.tip.id, false);
    }
    guiding = window.setTimeout(seek, motion.matches ? 120 : 950);
  }
  function completed(event: Event) {
    const el = event.currentTarget as HTMLElement;
    const option = nodes.get(el);
    if (!option) return;
    const { id, completion } = option.tip;
    if (event.type === "click") track("cta", id);
    if (event.type === completion || (el instanceof HTMLSelectElement && event.type === "input")) {
      if (!session.completed.includes(id)) {
        session.completed.push(id);
        saveSession(session);
      }
      if (view.cue?.el === el) cancel();
    }
  }
  const intersection = new IntersectionObserver(
    (changes) => {
      let changed = false;
      for (const { target, isIntersecting } of changes) {
        const el = target as HTMLElement;
        if (!el.isConnected) continue;
        if (isIntersecting) onscreen.add(el);
        else onscreen.delete(el);
        if (nodes.has(el) || el.matches(video) || view.cue?.el === el) changed = true;
      }
      if (changed || !view.home) schedule();
    },
    { threshold: [0, 0.7, 1] },
  );
  const resize = new ResizeObserver(schedule);
  resize.observe(root);
  if (header) resize.observe(header);
  function unwatch(el: HTMLElement) {
    intersection.unobserve(el);
    onscreen.delete(el);
    if (!nodes.delete(el)) return;
    resize.unobserve(el);
    el.removeEventListener("click", completed);
    el.removeEventListener("input", completed);
    if (view.cue?.el === el || pending?.option.el === el) cancel();
    schedule();
  }
  function watch(el: HTMLElement) {
    intersection.observe(el);
    const tip = tips.find((t) => t.id === el.dataset.guideId);
    if (!tip || nodes.has(el)) return;
    nodes.set(el, { tip, el, text: config.copy[tip.id]?.[lang] ?? tip.hint[lang] });
    resize.observe(el);
    el.addEventListener("click", completed);
    el.addEventListener("input", completed);
    schedule();
  }
  const tracked = [target, obstacles, video].join(",");
  function tree(node: Node, fn: (el: HTMLElement) => void) {
    if (!(node instanceof HTMLElement)) return;
    if (node.matches(".ka-intro,dialog,iframe,video")) schedule();
    if (node.matches(tracked)) fn(node);
    node.querySelectorAll<HTMLElement>(tracked).forEach(fn);
  }
  // Saved article snapshots from before guide support still have semantic
  // fragment links but no hooks. Do not infer actions from article prose.
  if (family === "article")
    root
      .querySelectorAll(".reading nav a[href^='#']")
      .forEach((a) => a.setAttribute("data-guide-id", "contents"));
  tree(root, watch);
  const mutations = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "childList") {
        if (view.paused) schedule();
        r.removedNodes.forEach((n) => tree(n, unwatch));
        r.addedNodes.forEach((n) => tree(n, watch));
        if (view.cue && !view.cue.el.isConnected) cancel();
      } else if (r.attributeName === "data-guide-id") {
        const el = r.target as HTMLElement;
        unwatch(el);
        watch(el);
      } else schedule();
    }
  });
  mutations.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["open", "hidden", "disabled", "aria-expanded", "aria-hidden", "data-guide-id"],
  });
  mutations.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-ka-intro", "data-ka-flight", "class"],
  });
  const listen = (node: EventTarget, name: string, fn: EventListener, capture = false) =>
    node.addEventListener(name, fn, { signal, capture, passive: true });
  function startMove() {
    quiet = true;
    clearTimeout(guiding);
    cancel();
  }
  function setPosition(at?: Pick<Box, "left" | "top">) {
    quiet = false;
    const home = at && pinnedHome(at);
    session.position = home && { left: home.left, top: home.top };
    view.pinned = !!home;
    saveSession(session);
    if (home) {
      view.home = home;
      emit();
    } else schedule();
  }
  function resetPosition() {
    startMove();
    setPosition();
    trigger.focus({ preventScroll: true });
  }
  const moving = enableMove(trigger, {
    signal,
    bounds,
    start(at) {
      // Clearing a cue can render immediately. Keep it at the grab point.
      view.home = at;
      startMove();
    },
    move(at) {
      view.home = at;
      emit();
    },
    finish(at) {
      if (at) setPosition(at);
      schedule();
    },
  });
  trigger.addEventListener(
    "keydown",
    (e) => {
      if (view.menu || moving.active() || e.altKey || e.ctrlKey || e.metaKey) return;
      const step = e.shiftKey ? 40 : 10;
      const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
      const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
      if (e.key === "Home") {
        e.preventDefault();
        resetPosition();
      } else if (dx || dy) {
        e.preventDefault();
        const r = trigger.querySelector("span")!.getBoundingClientRect();
        startMove();
        setPosition({ left: r.left + dx, top: r.top + dy });
      }
    },
    { signal },
  );
  const interrupt = () => {
    clearTimeout(guiding);
    cancel();
    schedule();
  };
  listen(window, "scroll", scroll, true);
  listen(window, "blur", () => {
    dragging = false;
  });
  listen(document, "dragstart", () => {
    dragging = true;
    interrupt();
  });
  for (const name of ["hashchange", "popstate", "pagehide"]) listen(window, name, interrupt);
  listen(window, "resize", schedule);
  listen(document, "visibilitychange", schedule);
  for (const name of ["fullscreenchange", "play", "pause", "ended"]) listen(document, name, schedule, true);
  listen(motion, "change", interrupt);
  if (window.visualViewport) {
    listen(window.visualViewport, "resize", schedule);
    listen(window.visualViewport, "scroll", scroll);
  }
  listen(document, "selectionchange", () => {
    if (!view.menu && !document.getSelection()?.isCollapsed) interrupt();
  });
  listen(document, "focusin", (e) => {
    const el = e.target as HTMLElement;
    if (!host.contains(el) && el !== view.cue?.el) interrupt();
    if (el.matches(triggerFields)) schedule();
  });
  listen(document, "focusout", schedule);
  listen(window, "keydown", (e) => {
    if ((e as KeyboardEvent).key === "Escape" && moving.active()) moving.cancel();
    else if ((e as KeyboardEvent).key === "Escape" && (view.menu || view.cue || pending)) close(true);
    else if (!host.contains(e.target as Node)) interrupt();
  });
  const resumeHover = () => root.removeAttribute("data-guide-dismissed");

  listen(
    window,
    "pointerdown",
    (e) => {
      resumeHover();
      if (host.contains(e.target as Node)) return;
      if (e.target instanceof Element) visits.mark(e.target);
      dragging = true;
      interrupt();
    },
    true,
  );
  for (const name of ["pointerup", "pointercancel", "dragend"])
    listen(window, name, () => {
      dragging = false;
      schedule();
    });
  listen(window, "wheel", () => {
    pending = undefined;
    if (view.cue || !view.menu) interrupt();
  });
  schedule();
  return {
    open,
    resetPosition,
    close,
    next,
    show,
    guide,
    dispose() {
      clearTimeout(guiding);
      clearTimeout(visitTimer);
      abort.abort();
      resumeHover();
      clear();
      clearTimeout(idle);
      clearTimeout(settle);
      cancelAnimationFrame(frame);
      mutations.disconnect();
      resize.disconnect();
      intersection.disconnect();
      nodes.forEach(({ el }) => unwatch(el));
    },
  };
}
