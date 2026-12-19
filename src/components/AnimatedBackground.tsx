import { useEffect, useId, useRef, type CSSProperties } from "react";

type Variant = "network" | "wave" | "contour" | "matrix" | "light" | "signal" | "blueprint" | "branch";
type Point = readonly [number, number];

interface BackgroundProps {
  variant: Variant;
  zone?: "hero" | "body";
  color?: string;
  accent?: string;
  density?: "low" | "standard";
  opacity?: number;
  speed?: number;
  interaction?: "pointer" | "scroll" | "none";
}

const networkNodes = [[160, 415], [300, 260], [465, 345], [590, 190], [745, 270], [860, 125], [935, 365], [1100, 205], [1160, 455]] as const;
const networkPaths = [
  "M160 415 Q221 285 300 260 T465 345 T590 190 T745 270 T860 125",
  "M465 345 Q680 459 745 270 T1100 205",
  "M590 190 Q765 425 935 365 T1160 455",
  "M860 125 Q949 178 935 365 T1160 455",
];
const blueprintPaths = [
  "M190 385 H380 V314 H590 V238 H780 V120 H1110",
  "M327 486 H525 V410 H662 V344 H924 V238 H1120",
  "M600 525 V465 H814 V411 H1020 V367 H1160",
];
const branchPaths = [
  "M284 311 H526 Q570 311 570 270 V166 Q570 130 610 130 H1015",
  "M284 311 H1015",
  "M284 311 H526 Q570 311 570 352 V446 Q570 482 610 482 H1015",
];

function Connections({
  paths, points, speed, dense,
}: {
  paths: string[];
  points: readonly Point[];
  speed: number;
  dense: boolean;
}) {
  return (
    <>
      {paths.map((path, index) => (
        <g key={path} className={index > 1 ? "ambient-detail" : undefined}>
          <path d={path} opacity=".7" />
          {(dense || index < 2) && (
            <path d={path} pathLength="100" className="ambient-packet" style={{ animationDelay: `${-index * speed * .29}s` }} />
          )}
        </g>
      ))}
      {points.map(([x, y], index) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={index % 3 === 0 ? 5 : 3} fill="var(--ambient-fill)" className={index % 3 === 2 ? "ambient-detail" : undefined} />
      ))}
    </>
  );
}

function Geometry({ variant, speed, dense, gridId }: { variant: Variant; speed: number; dense: boolean; gridId: string }) {
  if (variant === "network") return <Connections paths={networkPaths} points={networkNodes} speed={speed} dense={dense} />;
  if (variant === "blueprint" || variant === "branch") {
    return <>
      {variant === "blueprint" && <>
        <defs><pattern id={gridId} width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" opacity=".5" /></pattern></defs>
        <rect x="140" width="1060" height="600" stroke="none" fill={`url(#${gridId})`} />
      </>}
      <Connections
        paths={variant === "branch" ? branchPaths : blueprintPaths}
        points={variant === "branch" ? [[284, 311], [570, 311], [1015, 130], [1015, 311], [1015, 482]] : [[380, 314], [590, 238], [780, 120], [662, 344], [924, 238], [1020, 367]]}
        speed={speed}
        dense={dense}
      />
    </>;
  }
  if (variant === "matrix") {
    return <g stroke="none">{Array.from({ length: dense ? 96 : 48 }, (_, index) => {
      const x = 300 + index % 12 * 75;
      const y = 60 + Math.floor(index / 12) * 68;
      return <circle key={index} data-ambient-dot cx={x} cy={y} r={index % 5 === 0 ? 2.7 : 1.7} fill="var(--ambient-fill)" className={index % 2 ? "ambient-detail" : undefined} />;
    })}</g>;
  }
  if (variant === "signal") {
    return <g>
      {[44, 84, 126, 170, 218].map((radius, index) => <circle key={radius} cx="950" cy="288" r={radius} className={`ambient-ring ${index > 2 ? "ambient-detail" : ""}`} style={{ animationDelay: `${-index * speed * .16}s` }} />)}
      <circle cx="950" cy="288" r="5" fill="var(--ambient-fill)" />
      <path d="M490 317 H664 L689 302 L710 333 L736 274 L765 344 L786 309 H919" />
    </g>;
  }
  if (variant === "contour") {
    return <g className="ambient-contours">
      {Array.from({ length: dense ? 8 : 5 }, (_, i) => <ellipse key={i} cx="940" cy="320" rx={140 + i * 50} ry={65 + i * 31} transform="rotate(-25 940 320)" className={i % 2 ? "ambient-detail" : undefined} />)}
    </g>;
  }
  if (variant === "wave") {
    return <g className="ambient-wave">
      {Array.from({ length: dense ? 7 : 4 }, (_, i) => (
        <path key={i} d={`M50 ${460 + i * 22} C438 ${460 + i * 13} 540 ${196 + i * 25} 741 ${290 + i * 24} S1012 ${455 + i * 13} 1250 ${180 + i * 31}`} className={i % 2 ? "ambient-detail" : undefined} />
      ))}
    </g>;
  }
  return null;
}

export function AnimatedBackground({
  variant, zone = "hero", color = "#103e70", accent = "#c1824c", density = "standard",
  opacity = .095, speed = 26, interaction = "none",
}: BackgroundProps) {
  const layer = useRef<HTMLDivElement>(null);
  const graphic = useRef<SVGSVGElement>(null);
  const gridId = useId();

  useEffect(() => {
    const element = layer.current;
    const host = element?.parentElement;
    if (!element || !host || element.closest(".neural-theme")) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const desktop = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    const dots = Array.from(graphic.current?.querySelectorAll<SVGCircleElement>("[data-ambient-dot]") ?? [], (dot) => ({
      dot, x: dot.cx.baseVal.value, y: dot.cy.baseVal.value,
    }));
    let visible = false;
    let tracking = false;
    let frame = 0;
    let pointer: Point | undefined;
    const passive = { passive: true };

    function render() {
      frame = 0;
      if (!element || !host) return;
      if (interaction === "scroll") {
        const position = host.getBoundingClientRect().top / Math.max(window.innerHeight, 1);
        element.style.setProperty("--ambient-scroll", `${Math.max(-24, Math.min(24, position * 24))}px`);
      } else if (pointer) {
        const bounds = element.getBoundingClientRect();
        const x = (pointer[0] - bounds.left) / Math.max(bounds.width, 1) - .5;
        const y = (pointer[1] - bounds.top) / Math.max(bounds.height, 1) - .5;
        element.style.setProperty("--ambient-x", `${x * 25}px`);
        element.style.setProperty("--ambient-y", `${y * 16}px`);
        if (dots.length) {
          const inverse = graphic.current?.getScreenCTM()?.inverse();
          if (!inverse) return;
          const point = new DOMPoint(...pointer).matrixTransform(inverse);
          for (const { dot, x: dotX, y: dotY } of dots) {
            const dx = dotX - point.x;
            const dy = dotY - point.y;
            const influence = Math.max(0, 1 - Math.hypot(dx, dy) / 135) * .33;
            dot.style.translate = `${dx * influence}px ${dy * influence}px`;
          }
        }
      }
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(render);
    }

    function trackPointer(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      pointer = [event.clientX, event.clientY];
      schedule();
    }

    function reset() {
      pointer = undefined;
      window.cancelAnimationFrame(frame);
      frame = 0;
      for (const variable of ["--ambient-scroll", "--ambient-x", "--ambient-y"]) element?.style.removeProperty(variable);
      for (const { dot } of dots) dot.style.removeProperty("translate");
    }

    function stopTracking() {
      host?.removeEventListener("pointermove", trackPointer);
      host?.removeEventListener("pointerleave", reset);
      window.removeEventListener("scroll", schedule);
      reset();
      tracking = false;
    }

    function synchronize() {
      const running = visible && motion.matches && !document.hidden;
      if (element) element.dataset.running = String(running);
      const shouldTrack = running && desktop.matches && interaction !== "none";
      if (shouldTrack === tracking) return;
      if (!shouldTrack) {
        stopTracking();
      } else if (host) {
        tracking = true;
        if (interaction === "scroll") {
          window.addEventListener("scroll", schedule, passive);
          schedule();
        } else {
          host.addEventListener("pointermove", trackPointer, passive);
          host.addEventListener("pointerleave", reset, passive);
        }
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      synchronize();
    });
    observer.observe(element);
    motion.addEventListener("change", synchronize);
    desktop.addEventListener("change", synchronize);
    document.addEventListener("visibilitychange", synchronize);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", synchronize);
      desktop.removeEventListener("change", synchronize);
      document.removeEventListener("visibilitychange", synchronize);
      stopTracking();
    };
  }, [interaction, variant, density]);

  const style = {
    "--ambient-fill": color, "--ambient-accent": accent, "--ambient-opacity": opacity, "--ambient-duration": `${speed}s`,
  } as CSSProperties;

  return (
    <div ref={layer} aria-hidden="true" className="ambient-layer" data-zone={zone} data-variant={variant} style={style}>
      <div className="ambient-art">
        {variant === "light" ? <div className="ambient-light" /> : (
          <svg ref={graphic} viewBox="0 0 1200 600" preserveAspectRatio="xMaxYMid slice" focusable="false" fill="none" stroke="var(--ambient-fill)" strokeWidth="1.2">
            <Geometry variant={variant} dense={density === "standard"} speed={speed} gridId={gridId} />
          </svg>
        )}
      </div>
    </div>
  );
}
