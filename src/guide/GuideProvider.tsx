import { lazy, Suspense, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Character } from "./Character";
import type { Source } from "./conversation";
import { snapshot } from "../snapshot";
import { defaults, languages, ui, type Language, type Family, type GuideConfig } from "./registry";
import { hiddenPreference, rememberHidden } from "./policy";
import { connect, type Controls, type View } from "./connect";
import "./guide.css";

const loadChat = () => import("./Chat");
const ChatSession = lazy(loadChat);
const config: GuideConfig = snapshot.sections.websiteGuide ?? defaults;
const destination = "ka.sora.destination";
type Route = { path: string; family: Family; slug: string };

export default function GuideProvider(route: Route) {
  const [hidden, hide] = useState(hiddenPreference);
  const [lang, translate] = useState<Language>("en");
  const [view, set] = useState<View>({});
  const control = useRef<Controls | null>(null);
  const host = useRef<HTMLDivElement>(null);

  const [started, start] = useState(false);
  const [chat, updateChat] = useState({busy:false, draft:"", speaking:false});
  const [journey, transition] = useState<"opening" | "closing" | null>(null);
  const wasOpen = useRef(false);
  const launch = useRef<{ left: number; top: number } | null>(null);
  const { home, cue, menu, paused, reduced } = view;
  const { path, slug, family } = route;
  useLayoutEffect(() => {
    if (menu) start(true);
  }, [menu]);
  useLayoutEffect(() => {
    const update = () => translate(languages.find((l) => l === document.documentElement.lang) ?? "en");
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    if (hidden) {
      set({});
      return;
    }
    set(({ home, reduced, paused }) => ({ home, reduced, paused }));
    const instance = connect({ family, slug, config, lang, host: host.current!, set });
    control.current = instance;
    try {
      const request = JSON.parse(sessionStorage.getItem(destination) ?? "null");
      if (request?.url === path && request.until > Date.now()) {
        sessionStorage.removeItem(destination);
        instance.guide(request.focus);
      }
    } catch {
      /* Storage may be unavailable. */
    }
    return () => {
      instance.dispose();
      control.current = null;
    };
  }, [path, slug, family, hidden, lang]);
  useLayoutEffect(() => {
    if (wasOpen.current === !!menu) return;
    wasOpen.current = !!menu;
    if (reduced) {
      transition(null);
      return;
    }
    transition(menu ? "opening" : "closing");
    const timer = setTimeout(() => transition(null), menu ? 540 : 420);
    return () => clearTimeout(timer);
  }, [!!menu]);
  function guide({ url, focus }: Source) {
    control.current?.close(false);
    if (url === path) control.current?.guide(focus);
    else if (!url.includes("."))
      try {
        sessionStorage.setItem(destination, JSON.stringify({ url, focus, until: Date.now() + 15000 }));
      } catch {
        /* Native navigation still works. */
      }
  }
  function preference(value: boolean) {
    control.current?.close(false);
    rememberHidden(value);
    hide(value);
  }
  const footer = document.getElementById("guide-preference");
  if (hidden)
    return footer
      ? createPortal(
          <button type="button" className="sora-restore" onClick={() => preference(false)}>
            {ui.restore[lang]}
          </button>,
          footer,
        )
      : null;
  const at = cue?.layout.at ?? home;
  const marker = cue?.layout.marker;
  const label = cue?.layout.label;
  const from = menu ? launch.current : null;
  const left = from?.left ?? at?.left ?? 0,
    top = from?.top ?? at?.top ?? 0;
  const viewport = window.visualViewport;
  const x = viewport?.offsetLeft ?? 0,
    y = viewport?.offsetTop ?? 0;
  const width = viewport?.width ?? innerWidth,
    height = viewport?.height ?? innerHeight;
  const narrow = width < 680;
  const edge = narrow ? 8 : 20;
  const panelWidth = Math.min(406, width - 2 * edge);
  const floor = narrow && height > 520 ? (scrollY > 560 ? 138 : 82) : edge;
  const panelHeight = Math.min(620, Math.max(170, height - floor - (height > 480 ? 116 : edge)));
  const frame = {
    left: x + (narrow || left < x + width / 2 ? edge : width - panelWidth - edge),
    top: y + height - panelHeight - floor,
    width: panelWidth,
    height: panelHeight,
  };
  if (!narrow && frame.left > x + width / 2 && height > 530) {
    frame.top = Math.max(y + 116, frame.top - 76);
    frame.height = Math.min(620, y + height - frame.top - (scrollY > 560 ? 138 : 96));
  }
  const size = at?.width ?? 72;
  const tx = menu ? frame.left + 37 - size / 2 : left,
    ty = menu ? frame.top + 36 - size / 2 : top;
  const origin = { x: left + size / 2 - frame.left, y: top + size / 2 - frame.top };
  return createPortal(
    <div
      className="sora"
      ref={host}
      data-sora=""
      data-open={menu ? "true" : undefined}
      data-journey={journey ?? undefined}
      translate="no"
      lang={lang}
      data-cue={cue && (cue.tip?.id ?? "section")}
      data-paused={paused || !home || undefined}
    >
      <div
        className="sora-travel"
        style={{ transform: `translate3d(${tx}px,${ty}px,0) scale(${menu ? 54 / size : 1})` }}
      >
        <button
          type="button"
          className="sora-trigger"
          style={{ height: menu ? size : at?.height }}
          aria-expanded={!!menu}
          aria-haspopup="dialog"
          aria-controls={menu ? "sora-menu" : undefined}
          aria-label={menu ? ui.close[lang] : ui.open[lang]}
          title={ui.move[lang]}
          aria-description={ui.move[lang]}
          aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home"
          onPointerDown={() => { void loadChat().catch(() => {}); }}
          onClick={(event) => {
            if (menu) control.current?.close(true);
            else {
              launch.current = event.currentTarget.getBoundingClientRect();
              control.current?.open();
            }
          }}
        >
          <Character
            view={view}
            busy={chat.busy}
            draft={chat.draft}
            speaking={chat.speaking}
            journey={journey}
          />
        </button>
      </div>
      <div aria-hidden="true" className="sora-hint sora-measure" />
      {cue && (
        <div
          key={cue.serial}
          aria-hidden="true"
          className="sora-sign"
        >
          {label && (
            <div className="sora-hint" style={label}>
              {cue.text}
            </div>
          )}
          {marker && (
            <svg
              className="sora-arrow"
              viewBox="0 0 32 18"
              style={{
                width: Math.max(marker.width, marker.height),
                height: 18,
                left: marker.left + marker.width / 2 - Math.max(marker.width, marker.height) / 2,
                top: marker.top + marker.height / 2 - 9,
                transform: `rotate(${cue.layout.angle}deg)`,
              }}
            >
              <path
                d="M2 13 Q13 1 29 10 M23 3 L29 10 L20 13"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>
      )}
      <Suspense fallback={null}>
        {(started || menu) && (
          <ChatSession
            frame={frame}
            origin={origin}
            view={view}
            lang={lang}
            control={control.current}
            onMood={updateChat}
            hide={() => preference(true)}
            guide={guide}
          />
        )}
      </Suspense>
    </div>,
    document.body,
  );
}
