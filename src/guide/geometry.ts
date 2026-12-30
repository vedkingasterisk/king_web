export type Box = { left: number; top: number; width: number; height: number };
type Scene = {
  width: number;
  height: number;
  top: number;
  left: number;
  right?: number;
  bottom: number;
  size: number;
  obstacles: Box[];
};
export const box = (left: number, top: number, width: number, height = width) => ({
  left,
  top,
  width,
  height,
});
export function overlaps(a: Box, b: Box, gap = 4) {
  return (
    a.left < b.left + b.width + gap &&
    b.left < a.left + a.width + gap &&
    a.top < b.top + b.height + gap &&
    b.top < a.top + a.height + gap
  );
}
export type MoveBounds = Omit<Scene, "obstacles">;
export function clampPosition(s: MoveBounds, x: number, y: number) {
  const right = s.width - (s.right ?? s.left) - s.size;
  const bottom = s.height - s.bottom - s.size;
  return box(Math.min(right, Math.max(s.left, x)), Math.min(bottom, Math.max(s.top, y)), s.size);
}

// Respect the visitor's drop point, moving only as far as necessary to
// clear persistent actions or the field currently being edited.
export function pinnedDock(s: MoveBounds, position: Pick<Box, "left" | "top">, reserved: Box[]) {
  const home = clampPosition(s, position.left, position.top);
  const clear = (at: Box) => reserved.every((r) => !overlaps(at, r));
  if (clear(home)) return home;
  const distance = (r: Box) => Math.hypot(r.left - home.left, r.top - home.top);
  const candidates = reserved.flatMap((r) => [
    clampPosition(s, r.left - s.size - 4, home.top),
    clampPosition(s, r.left + r.width + 4, home.top),
    clampPosition(s, home.left, r.top - s.size - 4),
    clampPosition(s, home.left, r.top + r.height + 4),
  ]);
  return candidates.filter(clear).sort((a, b) => distance(a) - distance(b))[0] ?? home;
}
function free(s: Scene, r: Box) {
  return (
    r.left >= s.left &&
    r.top >= s.top &&
    r.left + r.width <= s.width - (s.right ?? s.left) &&
    r.top + r.height <= s.height - s.bottom &&
    !s.obstacles.some((b) => overlaps(b, r))
  );
}

export function dock(s: Scene) {
  const y = s.height - s.bottom - s.size;
  // Search lower edges first, then open bands on dense phone layouts.
  for (let top = y; top >= s.top; top -= 12) {
    for (const x of [s.left, s.width - (s.right ?? s.left) - s.size]) {
      const r = box(x, top, s.size);
      if (free(s, r)) return r;
    }
  }
  for (let top = y; top >= s.top; top -= 12) {
    for (let x = s.left + 12; x + s.size <= s.width - (s.right ?? s.left); x += 12) {
      const r = box(x, top, s.size);
      if (free(s, r)) return r;
    }
  }
  return null;
}
// Keep the launcher available even when dense content leaves no blank space.
// Never land on top of controls when a clear space is available.
export function restingDock(s: Scene, controls: Box[]) {
  // The still artwork has transparent margins above and below. On tightly
  // stacked cards, fit the hit area into a gap without scaling the artwork.
  const floor = s.height - s.bottom - s.size;
  // Clipped text can extend into a gap in the measured layout. In that
  // case still try the compact fit between the real interactive boxes.
  for (const obstacles of [s.obstacles, controls]) {
    const home = dock({ ...s, obstacles });
    if (home) return home;
    const rows = obstacles.map((b) => b.top + b.height).sort((a, b) => b - a);
    for (const top of rows) {
      if (top < s.top || top > floor) continue;
      for (const left of [s.left, s.width - (s.right ?? s.left) - s.size]) {
        const hit = box(left, top, s.size, 44);
        if (!obstacles.some((b) => overlaps(hit, b, 0))) return hit;
      }
    }
  }
  return box(s.left, Math.max(floor, 0), s.size);
}
export function flight(from: Box, to: Box, ceiling = 0) {
  const dx = to.left - from.left,
    dy = to.top - from.top;
  const steps = Math.max(16, Math.ceil(Math.hypot(dx, dy) / 16));
  const lift = Math.max(0, Math.min(160, 54 + Math.hypot(dx, dy) * 0.18, Math.min(from.top, to.top) - ceiling));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return box(from.left + dx * t, from.top + dy * t - lift * 4 * t * (1 - t), from.width);
  });
}
export function place(s: Scene, home: Box, target: Box, bubble: Box, stayHome = false) {
  const size = s.size,
    half = size / 2;
  const cx = target.left + target.width / 2,
    cy = target.top + target.height / 2;
  const room = { ...s, obstacles: [...s.obstacles, target] };
  const phone = s.width < 768;
  const directions = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  let best:
    | { at: Box; label?: Box; marker?: Box; angle: number; glide: boolean; left: boolean; score: number }
    | undefined;
  function consider(at: Box, marker?: Box, angle = 0) {
    const left = at.left + half > cx;
    const glide = at !== home && flight(home, at, s.top).every((p) => free(room, p));
    const w = bubble.width,
      h = bubble.height;
    const x = Math.max(s.left, Math.min(s.width - w - (s.right ?? s.left), at.left + half - w / 2));
    const positions = [
      box(left ? at.left - w - 6 : at.left + size + 6, at.top + half - h / 2, w, h),
      box(x, at.top - h - 5, w, h),
      box(x, at.top + size + 5, w, h),
      box(left ? at.left + size + 6 : at.left - w - 6, at.top + half - h / 2, w, h),
    ];
    const label = positions.find((p) => free(room, p) && (!marker || !overlaps(marker, p)));
    const score = Number(!!label) * 4 + Number(at !== home) * 7 + Number(glide) + Number(!!marker) * 2;
    if (!best || best.score < score) best = { at, label, marker, angle, glide, left, score };
  }
  for (const len of phone ? [20] : [32, 20])
    for (const [dx, dy] of directions) {
      const mx = cx + dx * (target.width / 2 + 9 + len / 2),
        my = cy + dy * (target.height / 2 + 9 + len / 2);
      const marker = box(mx - (dx ? len : 18) / 2, my - (dy ? len : 18) / 2, dx ? len : 18, dy ? len : 18);
      if (!free(room, marker)) continue;
      const angle = (Math.atan2(-dy, -dx) * 180) / Math.PI;
      const at = box(mx + dx * (len / 2 + half + 2) - half, my + dy * (len / 2 + half + 2) - half, size);
      if (!stayHome && free(room, at)) consider(at, marker, angle);
      if (!overlaps(home, marker)) consider(home, marker, angle);
    }
  // A row of closely spaced controls may leave no space for an arrow.
  // Look for a clear landing beside the row and point with the hand instead.
  if (!stayHome && (!best || best.at === home)) {
    for (const [dx, dy] of directions) {
      for (const offset of [0, -half, half, -size, size]) {
        const at = clampPosition(s,
          cx - half + dx * (target.width / 2 + half + 12) + offset * dy,
          cy - half + dy * (target.height / 2 + half + 12) + offset * dx,
        );
        if (free(room, at)) consider(at);
      }
    }
  }
  if (!best) consider(home);
  return best!;
}
export function enoughVisible(b: Box, width: number, height: number, header: number) {
  const w = Math.max(0, Math.min(width, b.left + b.width) - Math.max(0, b.left));
  const h = Math.max(0, Math.min(height, b.top + b.height) - Math.max(header, b.top));
  return b.width > 0 && b.height > 0 && w * h >= b.width * b.height * 0.7;
}
export function rendered(el: HTMLElement) {
  const closed = el.closest("details:not([open])");
  if (closed && !el.matches("summary")) return false;
  if (
    !el.isConnected ||
    el.matches(":disabled,[aria-disabled=true]") ||
    el.closest("[hidden],[inert],[aria-hidden=true],dialog:not([open])") ||
    !el.getClientRects().length
  )
    return false;
  const style = getComputedStyle(el);
  return style.visibility === "visible" && style.pointerEvents !== "none";
}
export function visible(el: HTMLElement, header: number) {
  if (!rendered(el)) return false;
  // The transparent range receives input over the whole comparison image.
  // Require a visible painted thumb before guiding visitors to it.
  const handle =
    el.dataset.guideId === "divider" ? el.parentElement?.querySelector(".split-line span") : null;
  const r = (handle ?? el).getBoundingClientRect();
  if (!enoughVisible(r, innerWidth, innerHeight, header)) return false;
  for (let node: HTMLElement | null = el; node; node = node.parentElement) {
    if ((node !== el || !handle) && Number(getComputedStyle(node).opacity) < 0.65) return false;
  }
  return [0.25, 0.5, 0.75].every((fraction) => {
    const x = r.left + r.width * fraction, y = r.top + r.height / 2;
    const hit = document.elementFromPoint(x, y);
    // A jump may briefly cross its own target. Still check for real overlays.
    if (el.hasAttribute("data-sora-point") && hit?.closest("[data-sora]"))
      return el.contains(document.elementsFromPoint(x, y).find(node => !node.closest("[data-sora]")) ?? null);
    return el.contains(hit);
  });
}
