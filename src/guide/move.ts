import { clampPosition, type Box, type MoveBounds } from "./geometry";

type MoveOptions = {
  signal: AbortSignal;
  bounds: () => MoveBounds;
  start: (at: Box) => void;
  move: (at: Box) => void;
  finish: (at?: Box) => void;
};

// Capture on the button so crossing links, embeds or the edge of the window
// doesn't hand the gesture to the page. Only the last sample per frame paints.
export function enableMove(button: HTMLButtonElement, options: MoveOptions) {
  const { signal } = options;
  let press:
    | {
        id: number;
        x: number;
        y: number;
        left: number;
        top: number;
        bounds: MoveBounds;
        at?: Box;
      }
    | undefined;
  let frame = 0;
  let ignoreClick = false;

  function down(e: PointerEvent) {
    if (button.getAttribute("aria-expanded")==="true" || press || !e.isPrimary || e.button !== 0) return;
    ignoreClick = false;
    button.setPointerCapture(e.pointerId);
    const rect = button.getBoundingClientRect();
    press = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      left: rect.left,
      top: rect.top + (rect.height - rect.width) / 2,
      bounds: options.bounds(),
    };
  }

  function update(e: PointerEvent) {
    if (!press || press.id !== e.pointerId) return;
    const dx = e.clientX - press.x,
      dy = e.clientY - press.y;
    if (!press.at && Math.hypot(dx, dy) < 5) return;
    const at = clampPosition(press.bounds, press.left + dx, press.top + dy);
    if (!press.at) {
      ignoreClick = true;
      button.dataset.moving = "";
      options.start(at);
    }
    press.at = at;
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (press?.at) options.move(press.at);
      });
  }

  function end(commit: boolean) {
    if (!press) return;
    const { id, at } = press;
    press = undefined;
    cancelAnimationFrame(frame);
    frame = 0;
    delete button.dataset.moving;
    if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
    if (at && !signal.aborted) options.finish(commit ? at : undefined);
  }
  function cancel() {
    end(false);
  }
  button.addEventListener("pointerdown", down, { signal });
  button.addEventListener("pointermove", update, { signal });
  button.addEventListener(
    "pointerup",
    (e) => {
      if (press?.id !== e.pointerId) return;
      update(e);
      end(true);
    },
    { signal },
  );
  for (const name of ["pointercancel", "lostpointercapture"] as const)
    button.addEventListener(
      name,
      (e) => {
        if (press?.id === e.pointerId) cancel();
      },
      { signal },
    );
  button.addEventListener(
    "click",
    (e) => {
      if (ignoreClick && e.detail !== 0) {
        e.preventDefault();
        e.stopPropagation();
      }
      ignoreClick = false;
    },
    { signal, capture: true },
  );
  window.addEventListener("blur", cancel, { signal });
  signal.addEventListener("abort", cancel, { once: true });
  return { active: () => !!press, cancel };
}
