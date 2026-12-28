import { useEffect, useLayoutEffect, useRef } from "react";
import { motion, useIsPresent } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  ChevronRight,
  Minus,
  RotateCcw,
  X,
  Trash2,
  PanelsTopLeft,
  PhoneCall,
  Scale,
  MonitorPlay,
  Mail,
  BriefcaseBusiness,
  BookOpenText,
} from "lucide-react";
import type { Controls, View } from "./connect";
import type { Source, useConversation } from "./conversation";
import { demoPortal } from "./links";
import { ui, type Language } from "./registry";
const suggestions = [
  ["Explore our services", PanelsTopLeft],
  ["Find the right dialer", PhoneCall],
  ["Compare pricing", Scale],
  ["Request a live demo", MonitorPlay],
  ["Contact our team", Mail],
  ["Explore career opportunities", BriefcaseBusiness],
] as const;
type Props = {
  lang: Language;
  view: View;
  control: Controls;
  chat: ReturnType<typeof useConversation>;
  hide: () => void;
  guide: (source: Source) => void;
  frame: { left: number; top: number; width: number; height: number };
  origin: { x: number; y: number };
};
export function Chat({ lang, view, control, chat, hide, guide, frame, origin }: Props) {
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const stick = useRef(true);
  const present = useIsPresent();
  const { turns, draft, write, ask, busy } = chat;
  const menu = view.menu ?? [];
  useEffect(() => {
    if (matchMedia("(pointer:fine)").matches) field.current?.focus({ preventScroll: true });
    else log.current?.focus({ preventScroll: true });
  }, []);
  useLayoutEffect(() => {
    const el = log.current;
    if (!el) return;
    if (!turns.length) el.scrollTop = 0;
    else if (stick.current) el.scrollTop = el.scrollHeight;
  }, [turns]);
  const action = (s: Source) => (
    <a
      key={s.url}
      href={s.url}
      target={s.url === demoPortal ? "_blank" : undefined}
      rel={s.url === demoPortal ? "noopener noreferrer" : undefined}
      className="sora-source"
      title={s.title + " · " + s.heading}
      onClick={(event) => {
        if (
          s.url !== demoPortal &&
          event.button === 0 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.shiftKey &&
          !event.altKey
        ) {
          if (s.url === location.pathname) event.preventDefault();
          guide(s);
        }
      }}
    >
      <BookOpenText size={15} />
      {s.label}
      <ChevronRight size={14} />
    </a>
  );
  const contact: Source = {
    url: "/contact/",
    label: "Contact our team",
    focus: "contact",
    title: "Contact",
    heading: "Contact details",
  };
  const spring = { type: "spring" as const, duration: view.reduced ? 0 : 0.52, bounce: 0.105 };
  return (
    <motion.div
      role="dialog"
      aria-labelledby="sora-title"
      id="sora-menu"
      className="sora-panel"
      data-lenis-prevent=""
      inert={!present}
      style={{ ...frame, transformOrigin: origin.x + "px " + origin.y + "px" }}
      initial={view.reduced ? false : { scale: 0.1, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={spring}
      exit={{
        scale: 0.08,
        opacity: 0,
        transition: { ...spring, duration: view.reduced ? 0 : 0.4, bounce: 0 },
      }}
    >
      <div className="sora-heading">
        <div>
          <strong id="sora-title">Sora</strong>
          <small>KingAsterisk assistant</small>
        </div>
        {view.pinned && (
          <button title={ui.reset[lang]} aria-label={ui.reset[lang]} onClick={control.resetPosition}>
            <RotateCcw size={16} />
          </button>
        )}
        <button
          title="Clear conversation"
          aria-label="Clear conversation"
          disabled={!turns.length && !draft}
          onClick={() => {
            chat.clear();
            field.current?.focus();
          }}
        >
          <Trash2 size={16} />
        </button>
        <button aria-label={ui.minimize[lang]} onClick={() => control.close(true)}>
          <Minus size={18} />
        </button>
        <button aria-label={ui.close[lang]} onClick={() => control.close(true)}>
          <X size={18} />
        </button>
      </div>
      <div
        className="sora-log"
        tabIndex={-1}
        ref={log}
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 64;
        }}
      >
        <div className="sora-bubble sora-welcome">
          Hi! I'm Sora, your KingAsterisk assistant.
          <br />
          How can I help you today?
        </div>
        <div className="sora-choices">
          {suggestions.map(([question, Icon]) => (
            <button
              disabled={busy}
              key={question}
              onClick={() => {
                stick.current = true;
                void ask(question);
              }}
            >
              <Icon size={15} />
              {question}
            </button>
          ))}
        </div>
        {menu.length > 0 && (
          <div className="sora-actions">
            <strong>{ui.title[lang]}</strong>
            {menu.slice(0, 3).map(({ tip, text }) => (
              <button
                key={tip.id}
                data-action={tip.id}
                onClick={(e) => control.show(tip.id, e.detail === 0)}
              >
                {text}
                <ArrowRight size={15} />
              </button>
            ))}
          </div>
        )}
        {turns.map(({ question, answer, sources }, i) => (
          <div key={i} className="sora-turn">
            <div className="sora-bubble sora-question">{question}</div>
            <div className="sora-bubble">
              {answer || (
                <span role="status" aria-label="Sora is thinking" className="sora-dots">
                  <i />
                  <i />
                  <i />
                </span>
              )}
            </div>
            {sources.map(action)}
            {answer && !sources.length && (!busy || i < turns.length - 1) && action(contact)}
          </div>
        ))}
        <div className="sr-only" role="status">
          {busy ? "Sora is thinking" : turns.at(-1)?.answer}
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          stick.current = true;
          void ask(draft);
        }}
        className="sora-compose"
      >
        <input
          ref={field}
          aria-label="Message Sora"
          autoComplete="off"
          value={draft}
          maxLength={500}
          onChange={(e) => write(e.target.value)}
          placeholder="Ask Sora a question…"
        />
        <button type="submit" disabled={busy || !draft.trim()} aria-label="Send message">
          <ArrowUp size={20} />
        </button>
      </form>
      <div className="sora-foot">
        {menu.length > 1 && (
          <button
            onClick={() => {
              control.next();
              log.current?.querySelector(".sora-actions")?.scrollIntoView({ block: "nearest" });
            }}
          >
            {ui.next[lang]}
            <ChevronRight size={13} />
          </button>
        )}
        <a
          href="/contact/"
          onClick={(e) => {
            if (location.pathname === "/contact/") e.preventDefault();
            guide(contact);
          }}
        >
          Contact our team
        </a>
        <button onClick={hide}>{ui.hide[lang]}</button>
      </div>
    </motion.div>
  );
}
