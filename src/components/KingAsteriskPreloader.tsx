import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import "./preloader.css";

const logo = "/images/kingasterisk/king-logo-with-out-bg.png";
const key = "kingasterisk.intro.v1";
const orange = "#fc7204",
  blue = "#96c8e8";
// Pixel coordinates in the original transparent 1024 x 423 artwork.
const tips = [
  [26, 118, 14],
  [95, 68, 12],
  [202, 29, 17],
  [303, 72, 13],
  [379, 119, 14],
];
const cuts = [370, 436, 459, 515, 569, 645, 699, 741, 792, 835, 858, 917, 1015];
const star = "M92 284H129V246H262V287H302V420H92Z";
const base = "M40 226Q200 151 348 226V285H262V246H129V285H40Z";
const peaks =
  "M35 129L82 135L91 78L104 77L151 120L188 48H216L250 118L291 84H307L321 132L368 124L371 152L347 219Q206 151 52 219Z";
const topText = "M372 136H963V110H1024V246H573V270H518V246H372Z";
const subText = "M438 246H518V270H573V246H1024V353H438Z";

function shouldPlay() {
  const dev = (import.meta as ImportMeta & { env: { DEV: boolean } }).env.DEV;
  if (dev && new URLSearchParams(location.search).get("intro") === "replay")
    return true;
  try {
    return !sessionStorage.getItem(key);
  } catch {
    return false;
  }
}

// Radial sectors uncover the six original arms. Overlap adjacent seams slightly.
function sector(i: number, r: number) {
  const theta = ((i * 60 - 2) * Math.PI) / 180;
  const edge = (a: number) =>
    [201 + r * Math.cos(a), 330 + r * Math.sin(a)].join(" ");
  return "M201 330L" + edge(theta - 0.55) + "L" + edge(theta + 0.55) + "Z";
}

function Artwork() {
  return (
    <svg
      viewBox="0 0 1024 423"
      className="ka-mark"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <image id="ka-source" href={logo} width="1024" height="423" />
        {Object.entries({ star, base, peaks, topText, subText }).map(
          ([name, d]) => (
            <clipPath id={"ka-" + name} key={name}>
              <path d={d} />
            </clipPath>
          ),
        )}
        <clipPath id="ka-arms">
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} className="ka-arm" d={sector(i, 1)} />
          ))}
        </clipPath>
        <clipPath id="ka-tips">
          {tips.map(([cx, cy], i) => (
            <circle key={i} className="ka-tip" cx={cx} cy={cy} r="0" />
          ))}
        </clipPath>
        <clipPath id="ka-unfold">
          {tips.map(([cx], i) => (
            <path key={i} className="ka-peak" d={peak(i, cx, 0)} />
          ))}
        </clipPath>
        <clipPath id="ka-letters">
          {cuts.slice(1).map((end, i) => (
            <rect
              key={end}
              className="ka-letter"
              x={cuts[i]}
              y="275"
              width={end - cuts[i] + 0.5}
              height="170"
            />
          ))}
        </clipPath>
        <clipPath id="ka-subline">
          <rect className="ka-submask" x="430" y="235" width="0" height="130" />
        </clipPath>
        <mask
          id="ka-band"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="370"
          height="300"
        >
          {[-1, 1].map((dir) => (
            <path
              key={dir}
              d="M199 211C347 211 353 254 272 275"
              transform={dir === 1 ? undefined : "translate(398 0) scale(-1 1)"}
              fill="none"
              stroke="white"
              strokeWidth="58"
              strokeLinecap="round"
              strokeDasharray="300"
              strokeDashoffset="300"
              className="ka-sweep"
            />
          ))}
        </mask>
        <mask id="ka-glint" style={{ maskType: "alpha" }}>
          <use href="#ka-source" />
        </mask>
        <linearGradient id="ka-light">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".5" stopColor="white" stopOpacity=".32" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g className="ka-build">
        <g className="ka-symbol" transform="translate(311 -118.5)">
          {[orange, blue, blue].map((color, i) => (
            <circle
              key={i}
              className="ka-echo"
              cx="201"
              cy="330"
              r="4"
              stroke={color}
              fill="none"
              strokeWidth="3"
              opacity="0"
            />
          ))}
          <rect
            className="ka-origin"
            x="179"
            y="308"
            width="44"
            height="44"
            rx="22"
            fill={orange}
          />
          <g clipPath="url(#ka-star)" className="ka-spin">
            <g clipPath="url(#ka-arms)">
              <use href="#ka-source" />
            </g>
          </g>
          <g clipPath="url(#ka-base)" mask="url(#ka-band)">
            <use href="#ka-source" />
          </g>
          <g clipPath="url(#ka-peaks)">
            <g clipPath="url(#ka-unfold)">
              <use href="#ka-source" />
            </g>
          </g>
          <g clipPath="url(#ka-tips)">
            <use href="#ka-source" />
          </g>
        </g>
        <g className="ka-name">
          <g clipPath="url(#ka-topText)">
            <g clipPath="url(#ka-letters)">
              <use href="#ka-source" />
            </g>
          </g>
        </g>
        <g className="ka-sub">
          <g clipPath="url(#ka-subText)">
            <g clipPath="url(#ka-subline)">
              <use href="#ka-source" />
            </g>
          </g>
        </g>
      </g>
      <use className="ka-final" href="#ka-source" opacity="0" />
      <g mask="url(#ka-glint)">
        <rect
          className="ka-shine"
          x="-230"
          width="185"
          height="423"
          transform="skewX(-14)"
          fill="url(#ka-light)"
        />
      </g>
    </svg>
  );
}

function peak(i: number, cx: number, height: number) {
  const left = [27, 87, 153, 249, 313][i],
    right = [90, 155, 251, 315, 375][i];
  return `M${left} 224 L${cx - (cx - left) * height} ${224 - 210 * height} L${cx + (right - cx) * height} ${224 - 210 * height} L${right} 224Z`;
}

function assemble(el: HTMLElement) {
  const q = gsap.utils.selector(el);
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
  tl.fromTo(
    q(".ka-origin"),
    { scale: 0.18, svgOrigin: "201 330" },
    { scale: 1, duration: 0.27, ease: "power2.inOut" },
    0,
  )
    .to(
      q(".ka-origin"),
      { attr: { rx: 6 }, rotation: 45, duration: 0.16 },
      0.16,
    )
    .to(q(".ka-origin"), { scale: 0.05, duration: 0.15 }, 0.35);
  q(".ka-echo").forEach((ring, i) => {
    const start = [0.05, 0.13, 0.64][i];
    tl.fromTo(
      ring,
      { attr: { r: 10 }, opacity: 0.42 },
      {
        attr: { r: i === 2 ? 158 : 108 + i * 42 },
        opacity: 0,
        duration: 0.48,
        ease: "sine.out",
      },
      start,
    );
  });
  tl.fromTo(
    q(".ka-spin"),
    { rotation: -48, scale: 0.84, svgOrigin: "201 330" },
    { rotation: 0, scale: 1, duration: 0.43, ease: "back.out(1.1)" },
    0.29,
  );
  q(".ka-arm").forEach((arm, i) =>
    tl.to(
      arm,
      { attr: { d: sector(i, 122) }, duration: 0.31, ease: "power2.inOut" },
      0.27 + i * 0.018,
    ),
  );
  tl.to(
    q(".ka-symbol"),
    {
      attr: { transform: "translate(311 0)" },
      duration: 0.44,
      ease: "power3.inOut",
    },
    0.62,
  ).to(
    q(".ka-sweep"),
    { attr: { "stroke-dashoffset": 0 }, duration: 0.29, ease: "power2.inOut" },
    0.695,
  );
  q(".ka-peak").forEach((node, i) =>
    tl.to(
      node,
      {
        attr: { d: peak(i, tips[i][0], 1) },
        duration: 0.235,
        ease: "power2.inOut",
      },
      0.775 + Math.abs(i - 2) * 0.023,
    ),
  );
  q(".ka-tip").forEach((node, i) =>
    tl.to(
      node,
      { attr: { r: tips[i][2] }, duration: 0.112, ease: "back.out(1.15)" },
      0.96 + i * 0.023,
    ),
  );
  tl.to(
    q(".ka-symbol"),
    {
      attr: { transform: "translate(0 0)" },
      duration: 0.425,
      ease: "power3.inOut",
    },
    1.08,
  )
    .fromTo(
      q(".ka-name"),
      { x: 323 },
      { x: 0, duration: 0.425, ease: "power3.inOut" },
      1.08,
    )
    .to(
      q(".ka-letter"),
      {
        attr: { y: 105 },
        duration: 0.198,
        stagger: 0.019,
        ease: "power2.inOut",
      },
      1.155,
    )
    .fromTo(q(".ka-sub"), { y: 22 }, { y: 0, duration: 0.33 }, 1.4)
    .to(
      q(".ka-submask"),
      { attr: { width: 594 }, duration: 0.34, ease: "power3.inOut" },
      1.4,
    )
    .to(
      q(".ka-shine"),
      { attr: { x: 1150 }, duration: 0.35, ease: "sine.inOut" },
      1.45,
    )
    .set(q(".ka-build"), { opacity: 0 }, 1.75)
    .set(q(".ka-final"), { opacity: 1 }, 1.75);
  return tl;
}

export function KingAsteriskPreloader() {
  const [playing, setPlaying] = useState(shouldPlay);
  const host = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = host.current;
    if (!el) return;
    const html = document.documentElement;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const mark = el.querySelector<SVGSVGElement>(".ka-mark")!;
    const veil = el.querySelector<HTMLElement>(".ka-veil")!;
    let frame = 0,
      done = false,
      revealed = false;
    let animation: gsap.Context | undefined;
    const transitions: Animation[] = [];
    let restingScale = 1;
    const start = performance.now();
    function reveal() {
      if (revealed) return;
      revealed = true;
      html.removeAttribute("data-ka-intro");
      window.dispatchEvent(new Event("ka-reveal"));
    }
    function finish() {
      if (done) return;
      done = true;
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      reveal();
      html.removeAttribute("data-ka-flight");
      el!.style.display = "none";
      setPlaying(false);
    }
    const timeout = window.setTimeout(finish, 4000);
    html.dataset.kaIntro = "";
    try {
      sessionStorage.setItem(key, "1");
    } catch {
      /* Storage may be disabled after initial read. */
    }
    function fly(now: number) {
      if (done) return;
      const reduced = media.matches;
      const elapsed = now - start;
      const nav = document.querySelector<HTMLImageElement>(
        "header nav a[href='/'] img",
      );
      const picture = document.querySelector<HTMLImageElement>(
        "#main-content section[aria-label='Hero showcase'] picture img",
      );
      const ready =
        document.querySelector("#main-content h1") &&
        (!picture || picture.complete) &&
        (!nav || nav.complete);
      if (!reduced && !ready && elapsed < 3450) {
        restingScale = 1 + 0.014 * (1 - Math.cos((elapsed - 1800) * 0.004));
        mark.style.transform = `scale(${restingScale})`;
        frame = requestAnimationFrame(fly);
        return;
      }

      // Let the compositor carry the handoff even while the hero is painting.
      const timing: KeyframeAnimationOptions = {
        duration: reduced ? 120 : 500,
        easing: "cubic-bezier(.65,0,.35,1)",
        fill: "forwards",
      };
      const target = () => {
        const rect = nav?.getBoundingClientRect();
        if (
          reduced ||
          !nav?.naturalWidth ||
          !rect ||
          rect.width < 10 ||
          rect.height < 10 ||
          rect.bottom <= 0 ||
          !mark.clientWidth
        ) {
          return [{ opacity: 1 }, { opacity: 0 }];
        }
        const x = rect.left + rect.width / 2 - el!.clientWidth / 2;
        const y = rect.top + rect.height / 2 - el!.clientHeight / 2;
        return [
          { transform: `translate3d(0,0,0) scale(${restingScale})` },
          {
            transform: `translate3d(${x}px,${y}px,0) scale(${rect.width / mark.clientWidth})`,
          },
        ];
      };
      try {
        const flight = mark.animate(target(), timing);
        transitions.push(
          flight,
          veil.animate([{ opacity: 1 }, { opacity: 0 }], timing),
        );
        html.dataset.kaFlight = "";
        reveal();
        flight.onfinish = finish;
        function followNav() {
          if (done) return;
          if (flight.effect instanceof KeyframeEffect)
            flight.effect.setKeyframes(target());
          frame = requestAnimationFrame(followNav);
        }
        // Only track layout changes during a resize or scroll, not every frame.
        const retarget = () => {
          cancelAnimationFrame(frame);
          followNav();
        };
        window.addEventListener("resize", retarget, {
          signal: listeners.signal,
        });
        window.addEventListener("scroll", retarget, {
          passive: true,
          signal: listeners.signal,
        });
      } catch {
        finish();
      }
    }
    const listeners = new AbortController();
    try {
      if (media.matches) {
        el.classList.add("ka-static");
        frame = requestAnimationFrame(function brief(now) {
          if (now - start >= 160) fly(now);
          else frame = requestAnimationFrame(brief);
        });
      } else {
        animation = gsap.context(() => {
          const timeline = assemble(el);
          // Use the same clock for the formation and the measured handoff.
          // This avoids GSAP's global lag smoothing stretching a first visit.
          frame = requestAnimationFrame(function draw(now) {
            if (done) return;
            const seconds = Math.max(0, now - start) / 1000;
            timeline.time(seconds);
            if (seconds < 1.8) frame = requestAnimationFrame(draw);
            else fly(now);
          });
        }, el);
      }
    } catch {
      finish();
    }
    const skip = () => finish();
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    window.addEventListener("pagehide", skip);
    media.addEventListener("change", skip);
    return () => {
      done = true;
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      listeners.abort();
      transitions.forEach((effect) => effect.cancel());
      animation?.revert();
      html.removeAttribute("data-ka-intro");
      html.removeAttribute("data-ka-flight");
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("pagehide", skip);
      media.removeEventListener("change", skip);
    };
  }, [playing]);
  return playing ? (
    <div ref={host} className="ka-intro" aria-hidden="true">
      <div className="ka-veil" />
      <Artwork />
    </div>
  ) : null;
}
