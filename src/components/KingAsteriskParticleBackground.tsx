import { useEffect, useRef } from "react";

const layers = [
  { min: 2, max: 3.6, low: 0.18, high: 0.32, speed: 7, depth: 0.32 },
  { min: 3.6, max: 5, low: 0.27, high: 0.42, speed: 12, depth: 0.64 },
  { min: 5, max: 7, low: 0.35, high: 0.45, speed: 18, depth: 1 },
];
const intensity = { space: 1, content: 0.55, faq: 0.3, form: 0.15, media: 0 };
const tau = 2 * Math.PI;
const random = (min: number, max: number) => min + Math.random() * (max - min);
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
const clamp = (n: number) => Math.max(0, Math.min(1, n));

function palette() {
  const styles = getComputedStyle(document.documentElement);
  const color = (token: string, fallback: string) =>
    styles.getPropertyValue("--color-" + token).trim() || fallback;
  return [
    color("sky-brand", "#5DADE2"),
    color("orange-brand", "#FF8500"),
    color("soft-blue", "#A8D8F5"),
    color("slate-dark", "#102333"),
    color("amber-brand", "#FFBE73"),
  ];
}

// Interpolate independent random steering targets with zero slope at the knots.
function smooth(t: number) {
  return t * t * (3 - 2 * t);
}
function spawn(width: number, height: number, colors: string[]) {
  const z = Math.random(),
    c = Math.random();
  const layer = layers[z < 0.5 ? 0 : z < 0.85 ? 1 : 2];
  const shape = Math.random();
  const glyph =
    shape < 0.7
      ? "dot"
      : shape < 0.85
        ? "ring"
        : shape < 0.93
          ? "plus"
          : shape < 0.98
            ? "asterisk"
            : "pulse";
  const size =
    glyph === "dot"
      ? random(layer.min, layer.max)
      : random(6, 8 + 5 * layer.depth);
  const accent = z > 0.85 && Math.random() < 0.55;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    ox: 0,
    oy: 0,
    vx: 0,
    vy: 0,
    px: 0,
    py: 0,
    alpha: 0,
    hiddenFor: 0,
    retry: random(0.25, 0.7),
    layer,
    size,
    opacity: accent ? random(0.45, 0.58) : random(layer.low, layer.high),
    speed: layer.speed * random(0.65, 1.35),
    phase: random(0, tau),
    angle: random(0, tau),
    rate: random(0.24, 0.62),
    color: colors[c < 0.4 ? 0 : c < 0.65 ? 1 : c < 0.8 ? 2 : c < 0.9 ? 3 : 4],
    glyph,
    rotation: random(0, tau),
    spin: random(-0.32, 0.32),
    turn: Math.random(),
    from: random(-1, 1),
    to: random(-1, 1),
    halo: glyph === "dot" && z > 0.75 && Math.random() < 0.4,
    life: random(0, 1),
    duration: random(16, 38),
  };
}
type Particle = ReturnType<typeof spawn>;
type Pen = CanvasRenderingContext2D;

function dot(ctx: Pen, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fill();
}
function paint(ctx: Pen, p: Particle) {
  const { px: x, py: y, size, alpha, color, glyph } = p;
  ctx.fillStyle = color;
  if (p.halo) {
    ctx.globalAlpha = alpha * 0.11;
    dot(ctx, x, y, size * 1.25);
  }
  ctx.globalAlpha = alpha;
  if (glyph === "dot") {
    dot(ctx, x, y, size / 2);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(p.rotation);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;
  ctx.lineCap = "round";
  const r = size / 2;
  ctx.beginPath();
  if (glyph === "ring") ctx.arc(0, 0, r, 0, tau);
  else if (glyph === "pulse") {
    const wave = (p.phase / 2) % 1;
    dot(ctx, 0, 0, 1.55);
    ctx.globalAlpha = alpha * (1 - wave);
    ctx.beginPath();
    ctx.arc(0, 0, 1.6 + (r - 1.6) * wave, 0, tau);
  } else {
    const arms = glyph === "plus" ? 2 : 3;
    for (let i = 0; i < arms; i++) {
      ctx.moveTo(-r, 0);
      ctx.lineTo(r, 0);
      ctx.rotate(Math.PI / arms);
    }
  }
  ctx.stroke();
  ctx.restore();
}

// Track only nearby content. Rectangles follow sticky controls, transforms and lazy media.
function observeZones(root: HTMLElement) {
  const nearby = new Set<Element>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) nearby.add(entry.target);
        else nearby.delete(entry.target);
    },
    { rootMargin: "180px" },
  );
  const selector =
    "section,form,table,article,details,.page-dark,.journey,img,picture,iframe,video,canvas,svg:not(.ambient-art svg),h1,h2,h3,h4,h5,h6,p,dt,dd,li:not(:has(img,button,a,section)),[role=button],blockquote,figcaption,summary,button,input,select,textarea,a,nav,pre,label,[role=img],[role=dialog]";
  function track(node: Element, add: boolean) {
    const update = (e: Element) => {
      if (add) observer.observe(e);
      else {
        observer.unobserve(e);
        nearby.delete(e);
      }
    };
    if (node.matches(selector)) update(node);
    node.querySelectorAll(selector).forEach(update);
  }
  track(root, true);
  const changes = new MutationObserver((records) => {
    for (const { addedNodes, removedNodes } of records) {
      removedNodes.forEach((n) => {
        if (n instanceof Element) track(n, false);
      });
      addedNodes.forEach((n) => {
        if (n instanceof Element) track(n, true);
      });
    }
  });
  changes.observe(root, { childList: true, subtree: true });
  const levels = new WeakMap<Element, number>();
  function level(e: Element) {
    if (
      e.matches(
        ".page-dark,#video-presentation,#video,#screens,#projects,[aria-labelledby=culture-gallery-title],[aria-label='Hero showcase']",
      )
    )
      return intensity.media;
    if (
      e.matches("form,table") ||
      e.querySelector('[aria-label="Select product"]')
    )
      return intensity.form;
    if (e.matches(".editorial-hero")) return intensity.space;
    if (
      e.matches("#questions,details") ||
      e.querySelector(".editorial-faq-item")
    )
      return intensity.faq;
    if (e.matches("article,#articles,#about-overview"))
      return intensity.content;
    if (e.matches("section")) {
      const rgb = getComputedStyle(e)
        .backgroundColor.match(/[\d.]+/g)
        ?.map(Number);
      if (rgb && (rgb[3] ?? 1) > 0.7 && rgb[0] + rgb[1] + rgb[2] < 400)
        return intensity.media;
      return intensity.space;
    }
    return intensity.media;
  }
  return {
    read() {
      const zones: { rect: DOMRect; strength: number }[] = [];
      for (const e of nearby) {
        const rect = e.getBoundingClientRect();
        if (
          !rect.width ||
          !rect.height ||
          rect.bottom < 0 ||
          rect.top > innerHeight
        )
          continue;
        let strength = levels.get(e);
        if (strength === undefined) {
          strength = level(e);
          levels.set(e, strength);
        }
        zones.push({ rect, strength });
      }
      return zones;
    },
    stop() {
      changes.disconnect();
      observer.disconnect();
      nearby.clear();
    },
  };
}

function start(canvas: HTMLCanvasElement, ctx: Pen, root: HTMLElement) {
  const colors = palette();
  const zones = observeZones(root);
  const particles: Particle[] = [];
  let width = 0,
    height = 0,
    quality = 1;
  let frame = 0,
    last = 0,
    elapsed = 0,
    frameTime = 1 / 60,
    check = 0;
  let scroll = scrollY,
    impulse = 0;
  let mouseX = 0,
    mouseY = 0,
    active = false,
    panX = 0,
    panY = 0;
  let connection:
    | { a: Particle; b: Particle; age: number; color: string; bend: number }
    | undefined;
  let wait = random(5, 10);
  function populate() {
    const [low, high] =
      width < 600
        ? [30, 50]
        : width < 1024
          ? [60, 90]
          : width < 1440
            ? [100, 140]
            : [140, 200];
    const count = Math.round(
      Math.max(
        low,
        Math.min(high, (width * height) / (width < 600 ? 6600 : 7200)) *
          quality,
      ),
    );
    while (particles.length < count)
      particles.push(spawn(width, height, colors));
    particles.length = count;
    connection = undefined;
  }
  function resize() {
    const w = innerWidth,
      h = innerHeight;
    for (const p of particles) {
      p.x *= w / width;
      p.y *= h / height;
    }
    width = w;
    height = h;
    const ratio = Math.min(
      devicePixelRatio || 1,
      1.5,
      Math.sqrt(3600000 / (w * h)),
    );
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    populate();
  }

  function signal(dt: number) {
    wait -= dt;
    if (!connection && wait <= 0) {
      wait = random(5, 10);
      // Try several pairs so an isolated particle can't prevent a transmission.
      const offset = Math.floor(Math.random() * particles.length);
      for (let i = 0; i < particles.length; i++) {
        const a = particles[(i + offset) % particles.length];
        if (
          a.alpha < 0.2 ||
          a.py < 110 ||
          a.py > height ||
          a.px < 8 ||
          a.px > width - 8
        )
          continue;
        const b = particles.find((p) => {
          if (
            p.alpha < 0.17 ||
            p.py < 110 ||
            p.py > height ||
            p.px < 14 ||
            p.px > width - 14
          )
            return false;
          const d = Math.hypot(a.px - p.px, a.py - p.py);
          return d > 45 && d < 148;
        });
        if (b) {
          connection = {
            a,
            b,
            age: 0,
            bend: Math.random() < 0.5 ? -0.22 : 0.22,
            color: colors[Math.random() < 0.5 ? 0 : 1],
          };
          break;
        }
      }
    }
    if (!connection) return;
    connection.age += dt;
    const { a, b, age } = connection;
    const dx = b.px - a.px,
      dy = b.py - a.py;
    const distance = Math.hypot(dx, dy);
    if (age >= 3.4 || distance > 210) {
      connection = undefined;
      return;
    }
    const mx = a.px + dx * 0.5 - dy * connection.bend,
      my = a.py + dy * 0.5 + dx * connection.bend;
    const t = smooth(clamp(age / 2.25)),
      u = 1 - t;
    const fade =
      clamp(age / 0.45) *
      clamp((3.4 - age) / 1.15) *
      clamp((210 - distance) / 35) *
      clamp(Math.min(a.alpha, b.alpha) * 5);
    ctx.strokeStyle = ctx.fillStyle = connection.color;
    ctx.lineWidth = 0.85;
    ctx.globalAlpha = 0.38 * fade;
    ctx.beginPath();
    ctx.moveTo(a.px, a.py);
    ctx.quadraticCurveTo(mx, my, b.px, b.py);
    ctx.stroke();
    ctx.globalAlpha = 0.6 * fade;
    dot(
      ctx,
      u * u * a.px + 2 * u * t * mx + t * t * b.px,
      u * u * a.py + 2 * u * t * my + t * t * b.py,
      2,
    );
    if (t === 1) {
      const ripple = (age - 2.25) / 1.15;
      ctx.globalAlpha = 0.4 * fade;
      ctx.beginPath();
      ctx.arc(b.px, b.py, 3 + 11 * ripple, 0, tau);
      ctx.stroke();
      ctx.globalAlpha = 0.15 * fade;
      dot(ctx, b.px, b.py, 6);
    }
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = last
      ? Math.max(0.001, Math.min(0.05, (now - last) / 1000))
      : 1 / 60;
    last = now;
    elapsed += dt;
    frameTime += (dt - frameTime) * ease(1, dt);
    if (elapsed > check + 4) {
      check = elapsed;
      const next = frameTime > 0.029 ? 0.72 : frameTime < 0.02 ? 1 : quality;
      if (next !== quality) {
        quality = next;
        populate();
      }
    }
    const bounds = root.getBoundingClientRect();
    const areas = zones.read();
    ctx.clearRect(0, 0, width, height);
    const delta = scrollY - scroll;
    scroll = scrollY;
    impulse +=
      (Math.max(-1400, Math.min(1400, delta / dt)) - impulse) * ease(6, dt);
    panX += ((active ? (mouseX / width - 0.5) * 24 : 0) - panX) * ease(4, dt);
    panY += ((active ? (mouseY / height - 0.5) * 24 : 0) - panY) * ease(4, dt);
    const blocked = areas.some(
      ({ rect: r, strength }) =>
        !strength &&
        r.top <= 0 &&
        r.bottom >= height &&
        r.left <= 0 &&
        r.right >= width,
    );
    if (!areas.length || blocked || bounds.bottom <= 0 || bounds.top >= height)
      return;
    for (const p of particles) {
      const depth = p.layer.depth;
      p.phase += dt * p.rate;
      p.life = (p.life + dt / p.duration) % 1;
      p.turn += dt * p.rate * 0.62;
      if (p.turn >= 1) {
        p.turn -= 1;
        p.from = p.to;
        p.to = random(-1, 1);
      }
      const direction =
        p.angle +
        1.3 * (p.from + (p.to - p.from) * smooth(p.turn)) +
        0.28 * Math.sin(p.phase);

      p.x += Math.cos(direction) * p.speed * dt;
      p.y += (Math.sin(direction) * p.speed - impulse * 0.115 * depth) * dt;
      if (p.x < -64) p.x += width + 128;
      if (p.x > width + 64) p.x -= width + 128;
      if (p.y < -64) p.y += height + 128;
      if (p.y > height + 64) p.y -= height + 128;
      const x = p.x + panX * depth,
        y = p.y + panY * depth;
      const dx = x - mouseX,
        dy = y - mouseY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const influence = active ? clamp(1 - distance / 160) : 0;
      p.rotation += p.spin * dt * (1 + 3 * influence);
      const force =
        (38 * depth * influence * influence) / Math.max(10, distance);
      const spring = 7 + depth * 6;
      const damping = Math.exp(-1.65 * spring * dt);
      p.vx =
        (p.vx + ((dx - 0.24 * dy) * force - p.ox) * spring * spring * dt) *
        damping;
      p.vy =
        (p.vy + ((dy + 0.24 * dx) * force - p.oy) * spring * spring * dt) *
        damping;
      p.ox += p.vx * dt;
      p.oy += p.vy * dt;
      p.px = x + p.ox;
      p.py = y + p.oy;
      let strength: number = intensity.space;
      for (const { rect: r, strength: s } of areas) {
        if (s === 1) continue;
        const gap = Math.max(
          r.left - p.px,
          p.px - r.right,
          r.top - p.py,
          p.py - r.bottom,
        );
        const feather = width < 600 ? 14 : 30;
        if (gap >= feather) continue;
        strength = Math.min(
          strength,
          s + (1 - s) * smooth(clamp((gap - 2) / (feather - 2))),
        );
        if (strength === 0) break;
      }
      // Give obscured particles another chance in a gap, only after fading out.
      // Bound attempts so a dense mobile layout can't force repeated searches.
      p.hiddenFor = strength ? 0 : p.hiddenFor + dt;
      if (p.hiddenFor > p.retry && p.alpha < 0.01 && Math.abs(impulse) < 60) {
        p.hiddenFor = 0;
        p.retry = random(2, 5);
        for (let attempt = 0; attempt < 5; attempt++) {
          const nextX = random(6, width - 6);
          const nextY = random(108, height - 6);
          if (
            areas.some(
              ({ rect: r, strength: s }) =>
                !s &&
                nextX > r.left - 5 &&
                nextX < r.right + 5 &&
                nextY > r.top - 5 &&
                nextY < r.bottom + 5,
            )
          )
            continue;
          p.x = nextX;
          p.y = nextY;
          p.alpha = 0;
          break;
        }
      }
      const envelope = clamp(Math.min(p.life, 1 - p.life) * 9);
      const target =
        Math.min(0.6, p.opacity * (1 + 0.38 * influence)) * envelope * strength;
      p.alpha += (target - p.alpha) * ease(6, dt);
      if (strength && p.alpha > 0.012) paint(ctx, p);
    }
    signal(dt);
    // Clear the full footprint, including halos and travelling signals.
    for (const { rect: r, strength } of areas)
      if (!strength)
        ctx.clearRect(r.left - 2, r.top - 2, r.width + 4, r.height + 4);
    ctx.clearRect(0, 0, width, Math.max(0, bounds.top));
    if (bounds.bottom < height)
      ctx.clearRect(0, bounds.bottom, width, height - bounds.bottom);
  }
  function pointer(e: PointerEvent) {
    active = e.pointerType === "mouse" || e.pointerType === "pen";
    mouseX = e.clientX;
    mouseY = e.clientY;
  }
  function leave() {
    active = false;
  }
  function visibility() {
    cancelAnimationFrame(frame);
    last = 0;
    scroll = scrollY;
    impulse = 0;
    if (!document.hidden) frame = requestAnimationFrame(tick);
  }
  resize();
  visibility();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", pointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  window.addEventListener("blur", leave);
  document.addEventListener("visibilitychange", visibility);
  return () => {
    cancelAnimationFrame(frame);
    zones.stop();
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", pointer);
    document.documentElement.removeEventListener("pointerleave", leave);
    window.removeEventListener("blur", leave);
    document.removeEventListener("visibilitychange", visibility);
    ctx.clearRect(0, 0, width, height);
  };
}

export function KingAsteriskParticleBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const root = document.getElementById("main-content");
    if (!canvas || !ctx || !root) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    function sync() {
      stop?.();
      stop = motion.matches ? undefined : start(canvas!, ctx!, root!);
    }
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      stop?.();
    };
  }, []);
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full motion-reduce:hidden print:hidden"
    />
  );
}
