import { useEffect, useRef, useState } from "react";
import still from "../../public/images/sora/sora-still.svg?raw";
import type { View } from "./connect";

// Namespace the original SVG paint servers to keep site gradients independent.
// Only the bundled, trusted character is inlined. Messages are always plain text.
const art = { __html: still.replace(/id="(\w+)"/g, 'id="ka-sora-$1"').replace(/url\(#/g, "url(#ka-sora-") };
type Mood =
  | "idle"
  | "breathing"
  | "blinking"
  | "waving"
  | "floating"
  | "looking"
  | "pointing"
  | "listening"
  | "thinking"
  | "speaking"
  | "happy"
  | "hopping"
  | "opening"
  | "active"
  | "closing"
  | "returning";
type State = {
  view: View;
  busy: boolean;
  draft: string;
  speaking: boolean;
  journey: "opening" | "closing" | null;
};
export function Character({ view, busy, draft, speaking, journey }: State) {
  const span = useRef<HTMLSpanElement>(null);
  const [idle, set] = useState<Mood>("idle");
  const greeted = useRef(false);
  const { cue, paused, reduced } = view;
  const open = !!view.menu;
  const mood: Mood =
    journey ??
    (open
      ? speaking
        ? "speaking"
        : busy
          ? "thinking"
          : draft
            ? "listening"
            : "active"
      : cue
        ? "pointing"
        : idle);
  useEffect(() => {
    const el = span.current!;
    if (paused || reduced) return;
    const controller = new AbortController(),
      opts = { signal: controller.signal, passive: true };
    let frame = 0,
      relax = 0,
      gesture = 0;
    function look(x: number, y: number) {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = el.getBoundingClientRect();
        const dx = x - r.left - r.width / 2,
          dy = y - r.top - r.height / 2;
        const ratio = Math.max(125, Math.hypot(dx, dy));
        const flip = cue?.layout.left ? -1 : 1;
        el.style.setProperty("--look-x", ((flip * dx) / ratio) * 6 + "px");
        el.style.setProperty("--look-y", (dy / ratio) * 4 + "px");
        el.style.setProperty("--tilt", ((flip * dx) / ratio) * 3 + "deg");
        el.style.setProperty("--point", Math.atan2(dy, Math.abs(dx)) * 46 + "deg");
      });
    }
    function settle(next: Mood, time: number) {
      set(next);
      clearTimeout(relax);
      relax = window.setTimeout(() => {
        set("breathing");
        if (!cue) el.style.removeProperty("--tilt");
      }, time);
    }
    if (cue) {
      const { origin, layout } = cue;
      const dx = origin.left + origin.width / 2 - layout.at.left - layout.at.width / 2,
        dy = origin.top + origin.height / 2 - layout.at.top - layout.at.height / 2;
      el.style.setProperty("--point", Math.atan2(dy, Math.abs(dx)) * 46 + "deg");
      el.style.setProperty("--look-x", "5px");
      el.style.setProperty("--look-y", Math.sign(dy) * 3 + "px");
    } else if (!open) {
      if (!greeted.current) {
        greeted.current = true;
        try {
          if (!sessionStorage.getItem("ka.sora.greet")) {
            settle("waving", 1400);
            sessionStorage.setItem("ka.sora.greet", "1");
          } else set("breathing");
        } catch {
          set("breathing");
        }
      } else settle("returning", 550);
      window.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType !== "mouse" || document.hidden) return;
          look(e.clientX, e.clientY);
          if (!el.matches('[data-mood="waving"]')) settle("looking", 1100);
        },
        opts,
      );
      el.closest("[data-sora]")?.addEventListener(
        "sora-look",
        (event) => {
          const r = (event as CustomEvent<DOMRect>).detail;
          look(r.left + r.width / 2, r.top + r.height / 2);
          settle("looking", 1050);
        },
        opts,
      );
      let last = scrollY;
      window.addEventListener(
        "scroll",
        () => {
          const direction = Math.sign(scrollY - last);
          last = scrollY;
          look(innerWidth * 0.5, innerHeight * (direction > 0 ? 0.78 : 0.24));
          settle("floating", 680);
        },
        opts,
      );
      function animate() {
        gesture = window.setTimeout(
          () => {
            if (
              el.matches('[data-mood="breathing"],[data-mood="idle"]') &&
              !document.activeElement?.matches("input,textarea,select,[contenteditable]")
            ) {
              const play = Math.random();
              if (play < .4) settle("hopping", 1050);
              else if (play < .7) settle("happy", 1060);
              else settle("blinking", 220);
              look(innerWidth * 0.5, innerHeight * 0.5);
            }
            animate();
          },
          2600 + Math.random() * 2200,
        );
      }
      animate();
    } else {
      el.style.setProperty("--look-x", "3px");
      el.style.setProperty("--look-y", "3px");
    }
    return () => {
      controller.abort();
      clearTimeout(gesture);
      clearTimeout(relax);
      cancelAnimationFrame(frame);
    };
  }, [cue, open, paused, reduced]);
  return (
    <span
      ref={span}
      aria-hidden="true"
      data-mood={reduced ? "idle" : mood}
      style={{ transform: cue?.layout.left ? "scaleX(-1)" : undefined }}
      dangerouslySetInnerHTML={art}
    />
  );
}
