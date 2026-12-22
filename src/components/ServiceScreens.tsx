import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { Screen } from "../data/serviceMedia";

const vicidialScreenNotes = [
  "Use the navigation rail to manage users and campaigns. The overview brings activity and shortcuts together.",
  "Keep lead fields beside call controls so agents can update a record while speaking.",
  "Give administrators a dedicated sign-in page with the organization’s branding.",
  "Adapt the agent login form to the campaign and the fields agents need at sign-in.",
  "Review live activity and agent states together before changing staffing or pacing.",
  "Compare campaign rows and open the settings for the campaign you want to change.",
];

export function Screens({ items, panorama = false, vicidial = false, supporting = false, selection }: {
  items: Screen[]; panorama?: boolean; vicidial?: boolean; supporting?: boolean;
  selection?: { index: number; choose: (index: number) => void; fallback?: ReactNode };
}) {
  const [localIndex, setSelected] = useState(0);
  const selected = selection?.index ?? localIndex;
  const [guided, setGuided] = useState(vicidial);
  const touch = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const enlarge = useRef<HTMLButtonElement>(null);
  const screenChoices = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  useEffect(() => {
    const chapters = screenChoices.current;
    const figure = stage.current;
    if (!guided || !chapters || !figure) return;
    const wide = window.matchMedia("(min-width: 960px)");
    const sync = () => {
      if (!wide.matches) return;
      // Start at the first chapter on a direct #screens visit. Distribute
      // transitions over the actual sticky travel, independent of font size.
      const start = parseFloat(getComputedStyle(figure).top);
      const distance = Math.max(1, chapters.offsetHeight - figure.offsetHeight);
      const progress = Math.min(1, Math.max(0, (start - chapters.getBoundingClientRect().top) / distance));
      setSelected(Math.round(progress * (items.length - 1)));
    };
    // Hash and history restores can land partway through the chapters.
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    wide.addEventListener("change", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      wide.removeEventListener("change", sync);
    };
  }, [guided, items.length]);
  const item = items[selected];
  const source = item?.original ?? item?.image;
  function move(index: number) {
    setGuided(false);
    const next = (index + items.length) % items.length;
    if (selection) selection.choose(next);
    else setSelected(next);
    const strip = screenChoices.current;
    if (strip && strip.scrollWidth > strip.clientWidth) {
      const choice = strip.querySelectorAll("button")[next];
      strip.scrollLeft += choice.getBoundingClientRect().left - strip.getBoundingClientRect().left;
    }
  }
  function keys(event: KeyboardEvent) {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const index = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 :
      (selected + (event.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
    move(index);
    if (screenChoices.current?.contains(event.target as Node)) {
      screenChoices.current.querySelectorAll("button")[index]?.focus();
    }
  }
  function hotspot(index: number) {
    move(index);
    enlarge.current?.focus({ preventScroll: true });
  }
  const controls = <>
    {items.length > 1 && <>
      <button type="button" className="demo-control" aria-label="Previous screen" onClick={() => move(selected - 1)}><ChevronLeft size={18} /></button>
      <button type="button" className="demo-control" aria-label="Next screen" onClick={() => move(selected + 1)}><ChevronRight size={18} /></button>
    </>}
    <a className="demo-control" target="_blank" rel="noreferrer" href={source}>Open full image <ArrowUpRight size={16} aria-hidden /></a>
  </>;
  return <div className="screen-tour" data-tour={vicidial} data-panorama={panorama} onKeyDown={keys}>
    {item ? <figure ref={stage}>
      <div className="screen-frame" onTouchStart={e => { touch.current = e.touches.length === 1 ? e.touches[0].clientX : null; }}
        onTouchEnd={e => {
          if (touch.current === null) return;
          const distance = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(distance) > 55) move(distance < 0 ? selected + 1 : selected - 1);
          touch.current = null;
        }}>
        <button ref={enlarge} type="button" aria-label={`Enlarge ${item.label}`} aria-haspopup="dialog" onClick={() => {
          setGuided(false);
          setOpen(true);
          dialog.current?.showModal();
        }}>
          <img src={item.image} loading={vicidial || panorama ? "eager" : "lazy"} alt={item.label} />
          <span><Maximize2 size={18} aria-hidden /></span>
        </button>
        {vicidial && !selected && <>
          <button type="button" aria-label="Explore real-time reports" className="screen-hotspot absolute top-[30%] left-[91%]" onClick={() => hotspot(4)}>+</button>
          <button type="button" aria-label="Explore campaign management" className="screen-hotspot absolute top-[31%] left-[53%]" onClick={() => hotspot(5)}>+</button>
        </>}
      </div>
      <figcaption>
        <div role="status">
          <strong>{selected + 1} / {items.length} · {item.label}</strong>
          {vicidial && <p>{vicidialScreenNotes[selected]}</p>}
        </div>
        <div className="sample-actions">{controls}
          {vicidial && <button type="button" className="demo-control guide-switch" aria-pressed={guided} onClick={() => setGuided(!guided)}>Follow scroll</button>}
        </div>
      </figcaption>
    </figure> : selection?.fallback}
    {items.length > 1 && <div ref={screenChoices} role="group" aria-label={supporting ? "Choose an example" : "Choose a product screen"} className="screen-options">
      {items.map(({ label, image }, index) => (
        <button type="button" key={image} aria-label={label} aria-pressed={selected === index} onClick={() => move(index)}>
          <img alt="" src={image} loading="lazy" />
          <span>{vicidial && <small>0{index + 1} / 06</small>}{label}</span>
          {vicidial && <span className="chapter-caption">{vicidialScreenNotes[index]}</span>}
        </button>
      ))}
    </div>}
    {item && <dialog ref={dialog} aria-label="Full screen product image" onClose={() => { setOpen(false); enlarge.current?.focus({preventScroll:true}); }}>
      <div className="sample-actions">
        <button type="button" className="demo-control" onClick={() => dialog.current?.close()}><X size={18} aria-hidden /> Close</button>
        {controls}
        <strong role="status">{item.label}</strong>
      </div>
      {open && <img alt={item.label} src={source} />}
    </dialog>}
  </div>;
}

export function Examples({ items, label, defaultOpen = false }: { items: Screen[]; label: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return <details id="examples" open={open} className="service-examples" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>{label} ({items.length})</summary>
    {open && <Screens supporting items={items} />}
  </details>;
}
