import { useEffect, useRef } from "react";
import "./neural-grid.css";

const random = (min: number, max: number) => min + Math.random() * (max - min);
const tau = Math.PI * 2;
const orange = "#FF8500";
const highlight = "#FF9D32";
const blue = "#2476B8";
const secondary = "#59ACE2";
const connection = "#438BC4";

type Position = { px: number; py: number };
interface Point extends Position {
  x: number; y: number;
  offsetX: number; offsetY: number;
  angle: number; phase: number; turn: number;
  speed: number; depth: number; pulse: number; proximity: number;
  neighbors: Point[];
}
function createPoint(width: number, height: number): Point {
  const depth = Math.random();
  return {
    x: width * Math.random(), y: height * Math.random(),
    px: 0, py: 0, offsetX: 0, offsetY: 0,
    angle: random(0, tau), phase: random(0, tau), turn: random(.2, .6),
    speed: random(3, 12), depth, pulse: 0, proximity: 0,
    neighbors: [],
  };
}

type Signal = { from: Point; to: Point; progress: number; duration: number };

// Opaque section backgrounds sit under the canvas. Mask the finished frame so
// even a long connection or ripple cannot cross a foreground image or control.
function contentMask(root: HTMLElement, invalidate: () => void) {
  const protectedContent = [
    "img", "video", "iframe", "canvas", "svg:not(.ambient-art svg)", "nav:not([aria-label=Breadcrumb])",
    "form", "table", "a", "button", "input", "select", "textarea", "[role=button]",
    "[role=img]", ".page-dark", ".demo-stage",
  ].join(",");
  const selector = protectedContent + ", nav,h1,h2,h3,h4,h5,h6,p,blockquote,summary,figcaption,label,li:not(:has(div,section,p))";
  const visible = new Map<Element, boolean>();
  const sizes = new ResizeObserver(invalidate);
  sizes.observe(root);
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting && root.contains(target)) visible.set(target, target.matches(protectedContent));
      else visible.delete(target);
    }
    invalidate();
  }, { rootMargin: "120px" });

  function track(node: Node, add: boolean) {
    if (!(node instanceof Element)) return;
    function update(element: Element) {
      if (add) {
        visible.set(element, element.matches(protectedContent));
        observer.observe(element);
        if (element.matches("img,video,iframe")) sizes.observe(element);
      } else {
        observer.unobserve(element);
        sizes.unobserve(element);
        visible.delete(element);
      }
    }
    if (node.matches(selector)) update(node);
    node.querySelectorAll(selector).forEach(update);
  }
  const changes = new MutationObserver(records => {
    for (const record of records) {
      record.removedNodes.forEach(node => track(node, false));
      record.addedNodes.forEach(node => track(node, true));
    }
    invalidate();
  });
  changes.observe(root, { childList: true, subtree: true });
  track(root, true);
  return {
    apply(ctx: CanvasRenderingContext2D, width: number, height: number) {
      const bounds = root.getBoundingClientRect();
      if (bounds.bottom < height) ctx.clearRect(0, bounds.bottom, width, height);
      if (bounds.top > 0) ctx.clearRect(0, 0, width, bounds.top);
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = .8;
      ctx.fillStyle = "#000";
      ctx.beginPath();
      for (const [element, exclude] of visible) {
        const { x, y, width: w, height: h } = element.getBoundingClientRect();
        if (!w || !h || y > height || y + h < 0) continue;
        if (exclude) ctx.clearRect(x - 2, y - 2, w + 4, h + 4);
        else ctx.rect(x, y, w, h);
      }
      ctx.fill();
      ctx.restore();
    },
    stop() { observer.disconnect(); sizes.disconnect(); changes.disconnect(); },
  };
}

function start(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mouse = matchMedia("(hover: hover) and (pointer: fine)");
  const points: Point[] = [];
  const signals: Signal[] = [];
  function redrawStatic() {
    if (reduced.matches) resume();
  }
  const mask = contentMask(document.getElementById("main-content")!, redrawStatic);
  const cursor = { px: 0, py: 0, x: 0, y: 0, active: false, opacity: 0 };
  let width = 1, height = 1, range = 165, limit = 7;
  let frame = 0, last = 0, delay = 0;

  function glow(x: number, y: number, radius: number, color: string) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color.slice(0, 7) + "00");
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function line(a: Position, b: Position, color: string, opacity: number) {
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(a.px, a.py);
    ctx.lineTo(b.px, b.py);
    ctx.stroke();
  }

  function dot(x: number, y: number, radius: number, color: string) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function move(p: Point, dt: number) {
    p.phase += p.turn * dt;
    p.angle += Math.sin(p.phase) * .23 * dt;
    p.x += Math.cos(p.angle) * p.speed * dt;
    p.y += Math.sin(p.angle) * p.speed * dt;
    // Reflect outside the viewport so no edge jumps are visible.
    if (p.x < -12 || p.x > width + 12) {
      p.angle = Math.PI - p.angle;
      p.x = Math.max(-12, Math.min(width + 12, p.x));
    }
    if (p.y < -12 || p.y > height + 12) {
      p.angle = -p.angle;
      p.y = Math.max(-12, Math.min(height + 12, p.y));
    }
    const dx = p.x - cursor.px, dy = p.y - cursor.py;
    const distance = Math.max(1, Math.hypot(dx, dy));
    p.proximity = cursor.opacity * Math.max(0, 1 - distance / 160);
    const force = 26 * p.proximity ** 2 / distance;
    const damping = 1 - Math.exp(-6 * dt);
    p.offsetX += (dx * force - p.offsetX) * damping;
    p.offsetY += (dy * force - p.offsetY) * damping;
    p.px = p.x + p.offsetX;
    p.py = p.y + p.offsetY;
    p.pulse = Math.max(0, p.pulse - dt * 1.3);
    p.neighbors.length = 0;
  }

  function connect() {
    // Insert after checking adjacent cells so every pair is visited only once.
    const cells = new Map<number, Point[]>();
    const stride = Math.ceil(width / range) + 4;
    for (const p of points) {
      const key = Math.floor(p.px / range) + Math.floor(p.py / range) * stride;
      for (let row = -1; row <= 1; row++) {
        for (let col = -1; col <= 1; col++) {
          const cell = cells.get(key + row * stride + col);
          if (!cell) continue;
          for (const q of cell) {
            const distance = Math.hypot(p.px - q.px, p.py - q.py);
            if (distance >= range) continue;
            const strength = 1 - distance / range;
            line(p, q, connection, (.12 + .18 * strength) * Math.min(1, strength * 8));
            if (distance > 32 && strength > .18) {
              p.neighbors.push(q);
              q.neighbors.push(p);
            }
          }
        }
      }
      const bucket = cells.get(key);
      if (bucket) bucket.push(p);
      else cells.set(key, [p]);
    }
  }

  function transmit(from: Point, progress = 0, previous?: Point) {
    const targets = from.neighbors.filter(q => q !== previous &&
      !signals.some(s => (s.from === from && s.to === q) || (s.to === from && s.from === q)));
    const to = targets[Math.floor(Math.random() * targets.length)];
    if (to) signals.push({ from, to, progress, duration: random(1.5, 3.5) });
  }

  function draw(now: number) {
    const dt = last ? Math.min(.08, (now - last) / 1000) : 0;
    last = now;
    ctx.clearRect(0, 0, width, height);
    const ease = 1 - Math.exp(-10 * dt);
    cursor.px += (cursor.x - cursor.px) * ease;
    cursor.py += (cursor.y - cursor.py) * ease;
    cursor.opacity += (Number(cursor.active) - cursor.opacity) * ease;
    for (const p of points) move(p, dt);
    connect();
    for (const p of points) {
      if (p.proximity > .01) line(cursor, p, orange, p.proximity * .3);
      ctx.globalAlpha = Math.min(.7, .4 + p.depth * .3 + p.proximity * .15);
      const color = p.depth < .35 ? secondary : blue;
      glow(p.px, p.py, 7 + 5 * p.depth, color + "21");
      dot(p.px, p.py, 1.5 + 2 * p.depth, color);
      if (p.pulse) {
        ctx.globalAlpha = p.pulse * .9;
        dot(p.px, p.py, 3.5, highlight);
        ctx.beginPath();
        ctx.arc(p.px, p.py, 4 + 19 * (1 - p.pulse), 0, tau);
        ctx.strokeStyle = orange;
        ctx.stroke();
      }
    }

    delay -= dt;
    if (delay <= 0 && signals.length < limit) {
      const connected = points.filter(p => p.neighbors.length);
      if (connected.length) {
        const count = signals.length ? 1 : Math.ceil(limit / 2);
        for (let i = 0; i < count; i++)
          transmit(connected[Math.floor(Math.random() * connected.length)], count === 1 ? 0 : (i + .5) / count);
      }
      delay = 2.2 / limit;
    }
    for (let i = signals.length - 1; i >= 0; i--) {
      const signal = signals[i];
      const { from, to } = signal;
      signal.progress += dt / signal.duration;
      const t = signal.progress;
      if (t >= 1) {
        to.pulse = 1;
        signals.splice(i, 1);
        if (Math.random() < .4) transmit(to, 0, from);
        continue;
      }
      const x = from.px + (to.px - from.px) * t;
      const y = from.py + (to.py - from.py) * t;
      line(from, to, orange, .18 * Math.sin(Math.PI * t));
      ctx.globalAlpha = (.7 + .2 * Math.sin(Math.PI * t)) * Math.min(1, t * 10);
      glow(x, y, 11, orange + "66");
      dot(x, y, 2.6, orange);
    }
    mask.apply(ctx, width, height);
    if (!reduced.matches && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function resume() {
    cancelAnimationFrame(frame);
    last = 0;
    if (reduced.matches || document.hidden) {
      cursor.active = false;
      cursor.opacity = 0;
    }
    if (!document.hidden) frame = requestAnimationFrame(draw);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    for (const p of points) {
      p.x *= w / width;
      p.y *= h / height;
    }
    width = w;
    height = h;
    const ratio = Math.min(devicePixelRatio, 1.75);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = w < 640 ? 40 : w < 1024 ? 70 : w < 1440 ? 105 : 145;
    range = w < 640 ? 122 : 165;
    limit = w < 640 ? 2 : w < 1024 ? 4 : 7;
    if (points.length > count) {
      points.length = count;
      signals.length = 0;
      delay = 0;
    }
    while (points.length < count) points.push(createPoint(w, h));
    resume();
  }

  function pointer(e: PointerEvent) {
    if (e.pointerType !== "mouse" || !mouse.matches || reduced.matches) return;
    if (cursor.opacity < .01) {
      cursor.px = e.clientX;
      cursor.py = e.clientY;
    }
    cursor.active = true;
    cursor.x = e.clientX;
    cursor.y = e.clientY;
  }
  function leave() { cursor.active = false; }

  const events = new AbortController();
  const options = { signal: events.signal, passive: true };
  window.addEventListener("resize", resize, options);
  window.addEventListener("scroll", redrawStatic, options);
  document.addEventListener("animationend", redrawStatic, options);
  document.addEventListener("transitionend", redrawStatic, options);
  document.addEventListener("toggle", redrawStatic, { ...options, capture: true });
  window.addEventListener("pointermove", pointer, options);
  window.addEventListener("blur", leave, options);
  document.documentElement.addEventListener("pointerleave", leave, options);
  document.addEventListener("visibilitychange", resume, options);
  reduced.addEventListener("change", resume, options);
  resize();
  return () => {
    events.abort();
    mask.stop();
    cancelAnimationFrame(frame);
  };
}

export function NeuralGridBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) return start(canvas, ctx);
  }, []);
  return <canvas ref={ref} className="neural-grid" aria-hidden="true" />;
}
