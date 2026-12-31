import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useIsPresent } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  ChevronRight,
  Minus,
  RotateCcw,
  X,
  Trash2,
  PanelsTopLeft,
  Headphones,
  Tags,
  MonitorPlay,
  ListRestart,
  Compass,
  ExternalLink,
  BookOpenText,
} from "lucide-react";
import type { Controls, View } from "./connect";
import { type Source, useConversation } from "./conversation";
import { demoPortal } from "./links";
import { ui, type Language } from "./registry";
import { labels, nextTopics, start, type Topic } from "./topics";

const starters = [
  { id: "find", Icon: PanelsTopLeft, detail: "Dialers, VICIdial, CRM and AI" },
  { id: "pricing", Icon: Tags, detail: "Compare plans or get a quote" },
  { id: "support", Icon: Headphones, detail: "Troubleshoot or talk to the team" },
  { id: "demo", Icon: MonitorPlay, detail: "Explore the dialer in action" },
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
// Stay mounted after first use so closing and reopening preserves the draft and active reply.
export default function ChatSession({control,onMood,...props}: Omit<Props,"chat"|"control"> & {
  control: Controls | null;
  onMood: (value: Pick<Props["chat"],"busy"|"draft"|"speaking">) => void;
}) {
  const chat = useConversation();
  const {busy,draft,speaking} = chat;
  useLayoutEffect(() => onMood({busy,draft,speaking}), [busy,draft,speaking,onMood]);
  return <AnimatePresence>
    {props.view.menu && control && <Chat key="chat" {...props} control={control} chat={chat} />}
  </AnimatePresence>;
}

export function Chat({ lang, view, control, chat, hide, guide, frame, origin }: Props) {
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const stick = useRef(true);
  const present = useIsPresent();
  const { turns, draft, write, ask, busy } = chat;
  const menu = view.menu ?? [];
  const [tour, showTour] = useState(false);
  const last = turns.at(-1);
  const options = nextTopics(last?.topic, last?.sources[0]?.url);
  const guiding = tour && menu.length > 0;
  function send(question: string, choice?: Topic) {
    showTour(false);
    stick.current = true;
    void ask(question, choice);
  }
  function choose(topic: Topic) {
    const question =
      last?.topic !== "pricing" && topic.endsWith("Price") ? labels[topic] + " pricing" : labels[topic];
    send(question, topic);
  }
  useEffect(() => {
    if (matchMedia("(pointer:fine)").matches) field.current?.focus({ preventScroll: true });
    else log.current?.focus({ preventScroll: true });
  }, []);
  useLayoutEffect(() => {
    const el = log.current;
    if (!el) return;
    if (!turns.length || guiding) el.scrollTop = 0;
    else if (stick.current) el.scrollTop = el.scrollHeight;
  }, [turns, guiding, busy]);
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
      {s.url === demoPortal ? <ExternalLink size={15} /> : <BookOpenText size={15} />}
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
            showTour(false);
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
        id="sora-log"
        className="sora-log"
        tabIndex={-1}
        ref={log}
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 64;
        }}
      >
        {guiding ? (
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
            {menu.length > 3 && (
              <button className="sora-next" onClick={control.next}>
                {ui.next[lang]} <ChevronRight size={15} />
              </button>
            )}
          </div>
        ) : !last ? (
          <div className="sora-welcome">
            <h2>How can I help?</h2>
            <p>Pick a topic or ask me a question.</p>
            <div className="sora-choices" role="group" aria-label="Help topics">
              {starters.map(({ id, Icon, detail }) => (
                <button key={id} data-topic={id} onClick={() => choose(id)}>
                  <span className="sora-topic-icon">
                    <Icon size={19} />
                  </span>
                  <span>
                    <strong>{labels[id]}</strong>
                    <small>{detail}</small>
                  </span>
                  <ChevronRight size={17} />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {turns.map(({ question, answer, sources, topic }, i) => (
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
                {answer && !topic && !sources.length && (!busy || i < turns.length - 1) && action(contact)}
              </div>
            ))}
            {!busy && (
              <div className="sora-replies" role="group" aria-label="Suggested replies">
                {options.map((id) => (
                  <button key={id} data-topic={id} onClick={() => choose(id)}>
                    {last.topic !== "pricing" && id.endsWith("Price") ? "See pricing" : labels[id]}
                    <ChevronRight size={15} />
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        <div className="sr-only" role="status">
          {busy ? "Sora is thinking" : turns.at(-1)?.answer}
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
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
        {menu.length > 0 && (
          <button
            aria-expanded={guiding}
            aria-controls="sora-log"
            onClick={() => {
              stick.current = true;
              showTour(!guiding);
            }}
          >
            <Compass size={14} />
            {guiding ? "Back to chat" : ui.title[lang]}
          </button>
        )}
        {last && options !== start && !guiding && (
          <button disabled={busy} onClick={() => choose("menu")}>
            <ListRestart size={14} /> Main menu
          </button>
        )}
        <button onClick={hide}>{ui.hide[lang]}</button>
      </div>
    </motion.div>
  );
}
