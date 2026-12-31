import { enoughVisible, visible } from "./geometry";
import type { Family, GuideConfig, Tip } from "./registry";

type Hint = { el: HTMLElement; text: string; tip?: Tip };
type Candidate = Hint & { section: Element; key: string; rank: number; distance: number };
const sections =
  "section,.solution-hero,.editorial-hero,.chapter,.magazine-head,.archive-pages,.catalogue,.work-index,article,main";
const controls = "button,a[href],summary,[role=button],[role=tab],[role=switch]";
const headings = "h1,h2,h3,[data-guide-highlight],label[for]";
const excluded =
  "footer,dialog,[inert],[data-guide-avoid],[data-guide-rotating],[data-consent],[data-chat],[aria-hidden=true],.sr-only";
const selected =
  "[aria-pressed=true],[aria-selected=true],[aria-current]:not([aria-current=false]),details[open]>summary";

export function scrollHintsEnabled(config: GuideConfig, reduced: boolean) {
  return (
    config.enabled &&
    config.limit > 0 &&
    config.targets.length > 0 &&
    config.sectionHints !== false &&
    !reduced
  );
}

// Only read labels on visible site controls. Never use form values, follow a
// link or interpret imported article text as an instruction.
function label(el: HTMLElement) {
  return (el.getAttribute("aria-label") || el.title || el.innerText || "").replace(/\s+/g, " ").trim();
}

export function sectionVisits(family: Family, nodes: Map<HTMLElement, Hint>, onscreen: Set<HTMLElement>) {
  let current: Element | undefined;
  const visited = new Set<string>();
  const used = new WeakSet<Element>();
  function next(top: number, newScroll = false, waitForReveal = false): Hint | undefined {
    const middle = (innerHeight + top) / 2;
    // During the contact entrance, the button can be centered but still
    // clipped. Use the existing bounded reveal retry before picking a label.
    if (waitForReveal && family === "contact") {
      for (const [el, hint] of nodes) {
        if (hint.tip?.id !== "prepare" || used.has(el)) continue;
        if (enoughVisible(el.getBoundingClientRect(), innerWidth, innerHeight, top) &&
            getComputedStyle(el).clipPath !== "none" && !visible(el, top)) return;
      }
    }
    const options: Candidate[] = [];
    const comparison = document.querySelector(".theme-comparison");
    for (const el of onscreen) {
      const option = nodes.get(el);
      // Do not rediscover a target disabled by the site owner.
      if (el.hasAttribute("data-guide-id") && !option) continue;
      if (!option && !el.matches(controls + "," + headings)) continue;
      if (!el.closest("main") || el.closest(excluded) || (comparison && !comparison.contains(el))) continue;
      if (el.closest(".prose") && !el.matches(".reader-zoom,summary,h2,h3")) continue;
      if (el.closest("form") && !el.matches("label[for]") && option?.tip?.id !== "prepare") continue;
      if (
        el.matches("button[type=submit],a[download],a[href^='mailto:'],a[href^='tel:']") &&
        option?.tip?.id !== "prepare"
      )
        continue;
      if (used.has(el) || el.matches(selected)) continue;
      if (el.matches("a") && !option && !el.matches("a[href^='/'],a[href^='#']")) continue;
      if (family === "article" && el.closest(".reader-rail") && !option) continue;
      const section = el.closest(sections);
      if (!section || !visible(el, top)) continue;
      const rect = el.getBoundingClientRect();
      const heading = !option && el.matches(headings);
      const text = option?.text || label(el);
      if (!text || (!option && text.length > 90)) continue;
      if (
        !option &&
        !heading &&
        /^(?:[\d+#*]+$|(?:reset|cancel|close|end call|hang up|delete|remove|submit|send|clear|stop|decline|copy|previous|back to top)\b)/i.test(
          text,
        )
      )
        continue;
      const small = rect.width <= 60 && rect.height <= 60;
      const interactive = el.matches("summary,button,[role=tab],[role=switch]");
      const demo =
        interactive &&
        /demo|simulat|sample call|fullscreen|full screen|expand|enlarge|play video|preview/i.test(text);
      const disclosure = el.matches("summary,.ai-flow button,.reader-zoom");
      const distance = Math.abs(rect.top + rect.height / 2 - middle) / (innerHeight - top);
      const key =
        option?.tip?.id ||
        (heading
          ? "heading"
          : el.matches("summary")
            ? "summary"
            : el.matches("[role=switch]")
              ? "switch"
              : text);
      const rank = heading
        ? el.matches("h3")
          ? 0
          : 1
        : (demo ? 15 : disclosure ? 13 : small ? 12 : option ? 10 : interactive ? 7 : 5) - distance * 5;
      options.push({ el, text, tip: option?.tip, section, distance, key, rank });
    }
    // Pick the section the reader stopped at, not a high-priority button
    // peeking into view from the next section.
    // Sticky contents links stay in the viewport across many article sections.
    // Prefer the current article content whenever it has a visible target.
    const body = family === "article" ? options.filter((o) => o.el.closest(".prose")) : [];
    const center = document.elementFromPoint(innerWidth / 2, middle)?.closest("main section");
    const centered = center ? options.filter(o => center.contains(o.el)) : [];
    // An adjacent section can be visible before this one's fade-in finishes.
    if (waitForReveal && center && !centered.length && !body.length && !comparison) return;
    const active = body.length ? body : centered.length ? centered : options;
    const closest = active.sort((a, b) => a.distance - b.distance)[0];
    if (!closest) return;
    if (current !== closest.section) {
      current = closest.section;
      visited.clear();
    }
    const local = active.filter((o) => o.section === current);
    const hasControls = local.some((o) => o.key !== "heading");
    const ranked = local
      .filter((o) => !hasControls || o.key !== "heading")
      .sort((a, b) => b.rank - a.rank);
    // A fresh scroll can revisit the same demo. A stationary page never loops.
    const pick = ranked.find(o => !visited.has(o.key)) ?? (newScroll ? ranked[0] : undefined);
    if (!pick) return;
    visited.add(pick.key);
    return { el: pick.el, text: pick.text, tip: pick.tip };
  }
  function mark(el: Element) {
    const control = el.closest(controls);
    if (control) used.add(control);
  }
  return { next, mark };
}
