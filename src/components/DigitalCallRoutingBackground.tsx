import { useEffect, useRef } from "react";

const blue = "39,129,193";
const orange = "239,133,33";
const tau = 2 * Math.PI;
const containerSelector = ".editorial-page .mx-auto.w-full[class*='max-w-']";
const foreground = [
  "h1", "h2", "h3", "h4", "h5", "h6", "p", "a", "button", "nav", "ul", "ol",
  "blockquote", "form", "label", "input", "table", "details", "figure", "img",
  "video", "iframe", "canvas", "[role=img]", ".page-surface", ".page-dark",
  ".demo-stage", ".editorial-art", "svg:not(.ambient-art svg)",
].join(",");

type Route = { y: number; end: number; index: number };
type Edge = { margin: number; routes: Route[]; obstacles: DOMRect[] };

// On phones the normal gutter is often only 16px. Use the free vertical
// intervals between blocks instead of squeezing a path across their content.
function openSlots(top: number, bottom: number, obstacles: DOMRect[]): Route[] {
  const slots: Route[] = [];
  let start = top;
  function addSlot(stop: number) {
    const space = stop - start;
    if (space < 46) return;
    const y = start + 10;
    slots.push({ y, end: y + Math.min(42, space - 21), index: slots.length });
  }
  for (const rect of obstacles.sort((a, b) => a.top - b.top)) {
    addSlot(Math.min(bottom, rect.top));
    start = Math.max(start, rect.bottom);
    if (start >= bottom) break;
  }
  addSlot(bottom);
  return slots.slice(0, 3);
}

function measure(root: HTMLElement, width: number, height: number) {
  const header = document.querySelector("header");
  const actions = document.querySelector('[aria-label="Chat with KingAsterisk on WhatsApp"]')?.parentElement;
  const top = Math.ceil(Math.max(0, header?.getBoundingClientRect().bottom ?? 0));
  const bottom = Math.min(height, actions?.getBoundingClientRect().top ?? height) - 8;
  const bounds = root.getBoundingClientRect();
  const clipBottom = Math.floor(Math.min(bottom, bounds.bottom));
  const containers = root.querySelectorAll(containerSelector);
  if (!containers.length || clipBottom - top < 64) return null;

  const margins = [width / 4, width / 4];
  for (const container of containers) {
    const rect = container.getBoundingClientRect();
    if (!rect.width) continue;
    const style = getComputedStyle(container);
    margins[0] = Math.min(margins[0], rect.left + parseFloat(style.paddingLeft));
    margins[1] = Math.min(margins[1], width - rect.right + parseFloat(style.paddingRight));
  }

  const mobile = width < 640;
  const tablet = width < 1024;
  const rects = Array.from(root.querySelectorAll(foreground), el => el.getBoundingClientRect())
    .filter(r => r.width && r.height && r.bottom > top && r.top < clipBottom);
  const edges = margins.map((gutter, side): Edge => {
    const narrow = mobile || gutter < 26;
    const margin = narrow ? Math.min(68, width * .17) : gutter;
    const obstacles = rects.filter(r => (side ? width - r.right : r.left) < margin + 3);
    if (narrow) return { margin, obstacles, routes: openSlots(top, clipBottom, obstacles) };

    const span = bottom - top;
    const count = Math.min(tablet ? 4 : width >= 1400 ? 8 : 6, Math.floor(span / 54));
    const routes = Array.from({ length: count }, (_, index) => {
      const y = top + span * (.035 + index / count);
      const end = y + span * (.055 + .035 * (index % 3));
      return { y, end, index };
    });
    return { margin, routes, obstacles };
  });
  return edges.some(edge => edge.routes.length) ? { edges, top, bottom, clipBottom, mobile, tablet } : null;
}

type Layout = NonNullable<ReturnType<typeof measure>>;

function drawEdge(ctx: CanvasRenderingContext2D, layout: Layout, side: number,
  width: number, time: number, mouse: number) {
  const { top, bottom, clipBottom, mobile, tablet } = layout;
  const { routes, margin, obstacles } = layout.edges[side];
  if (!routes.length) return;

  ctx.save();
  if (side) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }
  // Clip all paint, including shadows and the ambient gradient, to this edge.
  ctx.beginPath();
  ctx.rect(0, top, margin, clipBottom - top);
  ctx.clip();
  const strength = mobile ? .68 : tablet ? .8 : 1;
  const ambientColor = side ? orange : blue;
  const center = top + (bottom - top) * .45;
  const ambientRadius = width * .25;
  const ambient = ctx.createRadialGradient(0, center, 0, 0, center, ambientRadius);
  ambient.addColorStop(0, "rgba(" + ambientColor + ",0.10)");
  ambient.addColorStop(1, "rgba(" + ambientColor + ",0)");
  ctx.globalAlpha = strength;
  ctx.fillStyle = ambient;
  // Keep phone illumination in the gutter even when a route uses a wider gap.
  ctx.save();
  if (mobile) ctx.scale(16 / ambientRadius, 1);
  ctx.fillRect(0, top, ambientRadius, clipBottom - top);
  ctx.restore();

  // Scale the demo's horizontal coordinates together. Leave room for the
  // endpoint, ripple and pointer shift without changing any page dimensions.
  const gap = Math.min(26, margin * .35);
  const shift = Math.min(4, margin * .055);
  const W = Math.min(width, (margin - gap - shift) / .174);
  const ripple = Math.min(mobile ? 7 : 14, gap - 1);
  for (const { y, end, index: i } of routes) {
    const x = W * (.036 + .017 * (i % 5)) + mouse * shift;
    const tail = W * .07;
    const radius = Math.min(13, (end - y) / 2, x + 6, tail);
    const path = new Path2D();
    path.moveTo(-8, y);
    path.lineTo(x - radius, y);
    path.quadraticCurveTo(x, y, x, y + radius);
    path.lineTo(x, end - radius);
    path.quadraticCurveTo(x, end, x + radius, end);
    path.lineTo(x + tail, end);
    ctx.strokeStyle = "rgba(70,121,164,0.25)";
    ctx.lineWidth = 1;
    ctx.stroke(path);

    const color = (i + side) % 3 === 0 ? orange : blue;
    const length = x + end - y + tail + 12;
    ctx.save();
    ctx.setLineDash([18, length + 90]);
    ctx.lineDashOffset = -(time * 53 + i * 43 + side * 50) % (length + 108);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = "rgba(" + color + ",0.9)";
    ctx.shadowColor = "rgba(" + color + ",0.5)";
    ctx.shadowBlur = mobile ? 3 : 6;
    ctx.stroke(path);
    ctx.restore();

    const f = (time * .36 + i * .21 + side * .34) % 1;
    ctx.beginPath();
    ctx.arc(x + tail, end, 2.4, 0, tau);
    ctx.fillStyle = "rgba(" + color + ",0.75)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + tail, end, 3 + f * (ripple - 3), 0, tau);
    ctx.strokeStyle = "rgba(" + color + "," + .5 * (1 - f) + ")";
    ctx.lineWidth = .8;
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "destination-out";
  const fade = ctx.createLinearGradient(margin - gap, 0, margin, 0);
  fade.addColorStop(0, "transparent");
  fade.addColorStop(1, "black");
  ctx.fillStyle = fade;
  ctx.fillRect(0, top, margin, clipBottom - top);
  for (const rect of obstacles) {
    const left = side ? width - rect.right : rect.left;
    ctx.clearRect(left - 3, rect.top - 3, rect.width + 6, rect.height + 6);
  }
  ctx.restore();
}

function start(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, root: HTMLElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  let width = 0, height = 0, frame = 0, last = 0, time = 0;
  let mouse = 0, target = 0, dirty = true;
  let layout: Layout | null = null;

  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function invalidate() {
    dirty = true;
    schedule();
  }
  function draw(now: number) {
    frame = 0;
    const dt = last ? Math.min((now - last) / 1000, .1) : 0;
    last = now;
    if (dirty) {
      layout = measure(root, width, height);
      dirty = false;
    }
    ctx.clearRect(0, 0, width, height);
    if (!layout) { last = 0; return; }
    if (!reduced.matches) {
      time += dt;
      mouse += (target - mouse) * (1 - Math.pow(1 - .055, dt * 60));
      schedule();
    }
    for (let side = 0; side < 2; side++) drawEdge(ctx, layout, side, width, time, mouse);
  }
  function reset() {
    cancelAnimationFrame(frame);
    frame = last = mouse = target = 0;
    invalidate();
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    reset();
  }
  function pointer(event: PointerEvent) {
    if (width >= 640 && finePointer.matches && !reduced.matches && event.pointerType === "mouse")
      target = Math.max(-1, Math.min(1, event.clientX * 2 / width - 1));
  }
  function leave() { target = 0; }

  const sizes = new ResizeObserver(invalidate);
  function observeContainers() {
    sizes.disconnect();
    sizes.observe(root);
    root.querySelectorAll(containerSelector).forEach(el => sizes.observe(el));
    const header = document.querySelector("header");
    if (header) sizes.observe(header);
    invalidate();
  }
  const changes = new MutationObserver(observeContainers);
  changes.observe(root, { childList: true, subtree: true });
  observeContainers();
  window.addEventListener("resize", resize, options);
  window.addEventListener("scroll", invalidate, options);
  window.addEventListener("pointermove", pointer, options);
  window.addEventListener("blur", leave, options);
  document.documentElement.addEventListener("pointerleave", leave, options);
  document.addEventListener("visibilitychange", reset, options);
  document.addEventListener("transitionend", invalidate, options);
  document.addEventListener("animationend", invalidate, options);
  root.addEventListener("load", invalidate, { ...options, capture: true });
  reduced.addEventListener("change", reset, options);
  resize();
  return () => {
    cancelAnimationFrame(frame);
    events.abort();
    changes.disconnect();
    sizes.disconnect();
  };
}

export function DigitalCallRoutingBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const main = document.getElementById("main-content");
    if (canvas && ctx && main) return start(canvas, ctx, main);
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="digital-call-routing fixed inset-0 z-[1] h-full w-full bg-transparent pointer-events-none print:hidden" />;
}
