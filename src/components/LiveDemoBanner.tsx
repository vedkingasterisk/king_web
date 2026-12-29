import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Globe2, LayoutDashboard, Maximize, Minimize, MonitorPlay, Play } from "lucide-react";
import { SITE_META } from "../data/siteData";

const DEMO_PORTAL_VIEWS = [
  {
    id: "admin",
    label: "Admin Portal",
    icon: LayoutDashboard,
    path: "theme-14/dialer/admin.php",
    detail: "Explore customized admin menus, user management, campaigns, and real-time reports.",
  },
  {
    id: "agent",
    label: "Agent Interface",
    icon: MonitorPlay,
    path: "theme-14/agent/dialer.php",
    detail: "Test browser-based agent screens, lead views, call actions, and disposition workflows.",
  },
  {
    id: "multilingual",
    label: "Multilingual Themes",
    icon: Globe2,
    path: "multi-language-custom-theme/dialer/index.php",
    detail: "Choose a language to preview the localized dialer theme.",
  },
];

const DEMO_LANGUAGES = ["French", "German", "Greek", "Italian", "Portuguese", "Spanish"];

export function LiveDemoBanner() {
  const [selected, setSelected] = useState(DEMO_PORTAL_VIEWS[0]);
  const [language, setLanguage] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState(false);
  const previewRef = useRef<HTMLIFrameElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const fullscreenButtonRef = useRef<HTMLButtonElement>(null);
  const isMultilingual = selected.id === "multilingual";
  const previewPath = isMultilingual && language
    ? `${language.toLowerCase()}-language-custom-theme/dialer/welcome.php`
    : selected.path;
  const previewUrl = new URL(previewPath, SITE_META.demoUrl).href;
  const previewTitle = isMultilingual && language ? `${language} dialer theme` : selected.label;
  const fullscreenLabel = isFullscreen ? "Minimize demo" : "Fullscreen";
  const FullscreenIcon = isFullscreen ? Minimize : Maximize;

  useEffect(() => {
    function syncFullscreen() {
      setIsFullscreen(document.fullscreenElement === playerRef.current);
    }

    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const frame = previewRef.current;
    if (!viewport || !frame) return;
    // The remote login pages stack their panels below the desktop breakpoint.
    // Give the iframe room for the full layout, then fit it to the inline player.
    const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      if (!width || !height) return;
      const portrait = width < height;
      const scale = Math.min(1, width / (portrait ? 420 : 1200), height / (portrait ? 1000 : 800));
      // A wider phone layout also makes the portal's stacked artwork taller.
      const frameWidth = portrait ? 420 : Math.ceil(width / scale);
      frame.style.width = frameWidth + "px";
      frame.style.height = Math.ceil(height / scale) + "px";
      frame.style.transform = `translateX(${(width - frameWidth * scale) / 2}px) scale(${scale})`;
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  function requestDemoFill() {
    // The portal owns the public sample account and the form. Never send credentials.
    previewRef.current?.contentWindow?.postMessage(
      { type: "kingasterisk:fill-public-demo" }, new URL(SITE_META.demoUrl).origin,
    );
  }

  function focusDemo() {
    requestDemoFill();
    const panel = panelRef.current;
    const player = playerRef.current;
    if (!panel || !player) return;
    // Keep the controls in view when they fit. On short screens prioritize the
    // player and its fullscreen toolbar below the floating navigation.
    const target = panel.offsetHeight + 96 <= window.innerHeight ? panel : player;
    target.scrollIntoView({ block: "start" });
    previewRef.current?.focus({ preventScroll: true });
  }

  async function toggleFullscreen() {
    const player = playerRef.current;
    if (!player) return;

    setFullscreenError(false);
    try {
      if (document.fullscreenElement === player) {
        await document.exitFullscreen();
        fullscreenButtonRef.current?.focus({ preventScroll: true });
      } else {
        await player.requestFullscreen();
      }
    } catch {
      setFullscreenError(true);
    }
  }

  return (
    <section
      id="live-demo"
      className="relative scroll-mt-20 overflow-hidden bg-[#041426] py-5 text-white sm:py-8"
    >
      <div className="mesh-midnight pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="bg-hairline-grid-dark pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />

      <div className="relative z-10 mx-auto max-w-[1120px] px-3 sm:px-6">
        <div className="rounded-2xl border border-white/12 bg-gradient-to-br from-[#061D35]/95 via-[#041426]/95 to-[#103E70]/45 p-3 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.75)] sm:p-5">
          <div className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-3 sm:gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#65B7EA]/30 bg-[#65B7EA]/10 px-3.5 py-1 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#65B7EA] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF850B]" />
                Interactive Environment
              </span>

              <h2 className="mt-2 font-display text-[clamp(1.5rem,3vw,2.35rem)] font-bold leading-tight tracking-[-0.03em] text-white">
                View the Solution Live
              </h2>

              <p className="mt-1.5 max-w-4xl text-sm leading-relaxed text-white/70">
                Experience KingAsterisk&apos;s customized VICIdial admin panels, agent screens, and
                themes directly inside our public live demo portal at{" "}
                <span className="font-medium text-[#65B7EA]">demo.kingasterisk.com</span>.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="min-w-0"
            >
              <div ref={panelRef} className="scroll-mt-24 overflow-hidden rounded-2xl border border-white/10 bg-[#041426]/85">
                <div className="p-2.5 sm:p-3">
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Live demo views">
                    {DEMO_PORTAL_VIEWS.map((view) => {
                      const Icon = view.icon;
                      const active = view.id === selected.id;
                      return (
                        <button data-guide-id={active ? undefined : `demo-${view.id}`}
                          key={view.id}
                          type="button"
                          onClick={() => setSelected(view)}
                          aria-pressed={active}
                          aria-controls="live-demo-preview"
                          className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-all ${
                            active
                              ? "bg-white text-[#041426] shadow-md"
                              : "border border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/[0.09] hover:text-white"
                          }`}
                        >
                          <Icon className={`h-3.5 w-3.5 ${active ? "text-[#FF850B]" : "text-[#65B7EA]"}`} aria-hidden="true" />
                          <span>{view.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2.5">
                    <div>
                      <p className="text-[13.5px] leading-relaxed text-white/70">{selected.detail}</p>
                      {isMultilingual && (
                        <label className="mt-2 flex flex-wrap items-center gap-2 text-[13px] font-medium text-white/80">
                          Language
                          <select
                            value={language}
                            onChange={(event) => setLanguage(event.target.value)}
                            className="rounded-lg border border-white/15 bg-[#061D35] px-2.5 py-1.5 text-white"
                          >
                            <option value="">Multilingual Dialer</option>
                            {DEMO_LANGUAGES.map((item) => (
                              <option key={item} value={item}>{item}</option>
                            ))}
                          </select>
                        </label>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        aria-controls="live-demo-preview"
                        onClick={focusDemo}
                        className="btn-orange inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        Live Demo
                      </button>
                      <a
                        href={previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:border-[#65B7EA]/50"
                      >
                        Preview in New Tab
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
                <div
                  ref={playerRef}
                  className="live-demo-player scroll-mt-24 bg-midnight"
                >
                  {typeof document !== "undefined" && document.fullscreenEnabled && (
                    <div className="live-demo-toolbar flex items-center justify-end gap-3 border-t border-white/10 px-2 py-1">
                      {fullscreenError && (
                        <p className="text-xs text-white/80" role="status">Couldn’t switch fullscreen mode.</p>
                      )}
                      <button data-guide-id="fullscreen"
                        ref={fullscreenButtonRef}
                        type="button"
                        aria-controls="live-demo-preview"
                        title={isFullscreen ? "Return to the website" : "Open the demo in fullscreen"}
                        onClick={toggleFullscreen}
                        className="inline-flex min-h-9 items-center gap-2 rounded-lg px-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                      >
                        <FullscreenIcon className="h-4 w-4" aria-hidden="true" />
                        {fullscreenLabel}
                      </button>
                    </div>
                  )}
                  <div className="live-demo-viewport" ref={viewportRef}>
                    <iframe
                      id="live-demo-preview"
                      ref={previewRef}
                      onLoad={requestDemoFill}
                      src={previewUrl}
                      title={`${previewTitle} live demo`}
                      loading="lazy"
                      sandbox="allow-forms allow-same-origin allow-scripts"
                      className="absolute inset-0 size-full origin-top-left bg-white"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
