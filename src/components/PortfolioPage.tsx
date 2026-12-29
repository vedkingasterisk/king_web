import { ImagePreview } from "./ImagePreview";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Columns2, Expand, X } from "lucide-react";
import { portfolioSections } from "../data/portfolioContent";
import { filterProjects, projects, themes, type Project } from "../data/projectIndex";
import { PublicFrame } from "./PublicFrame";
import { ThemeComparison } from "./ThemeComparison";

const compactQuery = "(max-width: 800px)";
function onSizeChange(update: () => void) {
  const media = matchMedia(compactQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
const number = (value: number) => String(value).padStart(2, "0");

function ProjectImage({ project }: { project: Project }) {
  const [frame, setFrame] = useState<{ current: Project; last?: Project }>({ current: project });

  useEffect(() => {
    if (frame.current.url === project.url) return;
    const next = new Image();
    let active = true;
    next.src = project.screen;
    const reveal = () => {
      if (active) setFrame({ current: project, last: frame.current });
    };
    next.decode().then(reveal, () => {
      if (next.naturalWidth) reveal();
      else next.onload = reveal;
    });
    return () => {
      active = false;
      next.onload = null;
      next.removeAttribute("src");
    };
  }, [project, frame.current]);

  return <>
    {frame.last && <img src={frame.last.screen} alt="" />}
    <img key={frame.current.url} className={frame.last ? "work-change" : ""} src={frame.current.screen}
      alt={`Project artwork for ${frame.current.title}`} />
  </>;
}

function StepButtons({ move }: { move: (direction: number) => void }) {
  return <div className="work-steps">
    <button aria-label="Previous project" onClick={() => move(-1)}><ChevronLeft size={20} /></button>
    <button aria-label="Next project" onClick={() => move(1)}><ChevronRight size={20} /></button>
  </div>;
}

export function PortfolioPage() {
  const [category, setCategory] = useState("");
  const [selected, setSelected] = useState(projects[0]);
  const [hover, setHover] = useState<Project>();
  const [compare, setCompare] = useState(false);
  const [enlarged, setEnlarged] = useState<Project>();
  const compact = useSyncExternalStore(onSizeChange, () => matchMedia(compactQuery).matches, () => false);
  const pending = useRef<number | undefined>(undefined);
  const list = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const scroll = useRef(0);
  const restore = useRef<string | null>(null);
  const matches = filterProjects(category);
  const current = hover ?? selected;
  const index = matches.indexOf(current);
  const canCompare = themes.includes(current);

  function clearHover() {
    clearTimeout(pending.current);
    setHover(undefined);
  }
  function select(project: Project) {
    clearHover();
    setCompare(false);
    setSelected(project);
  }
  function step(project: Project, direction: number) {
    return matches[(matches.indexOf(project) + direction + matches.length) % matches.length];
  }

  useEffect(() => {
    if (compact) clearHover();
    return () => clearTimeout(pending.current);
  }, [compact]);
  useLayoutEffect(() => {
    const host = list.current;
    const row = host?.querySelector<HTMLElement>('.work-row [aria-pressed="true"]');
    if (!host || !row) return;
    const align = () => host.style.setProperty("--row", row.offsetTop + row.offsetHeight / 2 + "px");
    align();
    const observer = new ResizeObserver(align);
    observer.observe(host);
    if (restore.current) {
      const target = document.querySelector<HTMLElement>(restore.current);
      target?.focus({ preventScroll: true });
      if (compact) row.scrollIntoView({ block: "start", behavior: "instant" });
      restore.current = null;
    }
    return () => observer.disconnect();
  }, [current, compact, compare, category]);

  function openPreview() {
    scroll.current = window.scrollY;
    setEnlarged(current);
    dialog.current?.showModal();
  }

  const compareButton = canCompare && <button data-guide-id="compare" className="work-tool compare-trigger"
    onClick={() => { clearHover(); setCompare(true); }}>
    <Columns2 size={17} /> Compare themes
  </button>;

  const preview = <div className="work-preview">
    {compare ? <ThemeComparison initial={selected} close={() => {
      restore.current = ".compare-trigger";
      setCompare(false);
    }} /> : <>
      <div className="work-toolbar">
        <img className="work-mark" src={current.image} alt={current.title + " logo"} />
        <h2 aria-live="polite"><span className="public-kicker">{number(index + 1)} / {number(matches.length)}</span>{current.title}</h2>
        {!compact && compareButton}
        {matches.length > 1 && <StepButtons move={direction => {
          if (compact) restore.current = direction > 0 ? ".work-preview .work-steps button:last-child" : ".work-preview .work-steps button:first-child";
          select(step(current, direction));
        }} />}
      </div>
      <button className="work-image" ref={trigger} aria-haspopup="dialog" aria-label={`Enlarge image for ${current.title}`} onClick={openPreview}>
        <ProjectImage project={current} />
        <span><Expand size={16} /> Enlarge</span>
      </button>
      <div className="work-toolbar">
        {compact && compareButton}
        <a className="public-link" href={current.url}>View project <ArrowUpRight size={18} /></a>
      </div>
    </>}
  </div>;

  return <PublicFrame title="Portfolio">
    <div className="work-intro public-enter">
      <h1>Portfolio</h1>
      <p>See how we adapt dialers, CRM, telephony, and billing software to the teams who use them.</p>
      <a href="#projects" className="public-link">Explore our work <ArrowRight size={17} /></a>
    </div>
    <section id="projects" aria-label="Our Portfolio">
      <div className="work-filters" role="group" aria-label="Filter portfolio projects">
        {["", ...portfolioSections.map(section => section.title)].map(title =>
          <button key={title} aria-pressed={category === title} onClick={event => {
            setCategory(title);
            select(filterProjects(title)[0]);
            event.currentTarget.scrollIntoView({ inline: "nearest", block: "nearest" });
          }}>{title || "All projects"}</button>)}
      </div>
      <div className="work-layout">
        <div className="work-index" ref={list} onPointerLeave={clearHover}>
          <p role="status" className="public-kicker">{matches.length} {matches.length === 1 ? "project" : "projects"}{category && ` of ${projects.length}`}</p>
          {portfolioSections.filter(group => !category || group.title === category).map(group =>
            <section key={group.title} aria-label={group.title}>
              <h2>{group.title}</h2>
              {group.projects.map(project => <Fragment key={project.url}>
                <div className="work-row" onPointerEnter={e => {
                  if (e.currentTarget.closest("[data-guide-dismissed]") || compact || compare || e.pointerType !== "mouse" || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
                  clearTimeout(pending.current);
                  pending.current = window.setTimeout(() => setHover(project), 140);
                }} onPointerLeave={() => clearTimeout(pending.current)}>
                  <button data-guide-id="project" aria-pressed={current.url === project.url}
                    onFocus={e => { if (!e.currentTarget.hasAttribute("data-guide-focus") && e.currentTarget.matches(":focus-visible")) select(project); }}
                    onClick={() => {
                      if (compact && project !== selected) restore.current = '.work-row button[aria-pressed="true"]';
                      select(project);
                    }}>
                    <span>{number(matches.indexOf(project) + 1)}</span>{project.title}
                  </button>
                  <a href={project.url} aria-label={`View project: ${project.title}`}><ArrowUpRight size={17} /></a>
                </div>
                {compact && project === current && preview}
              </Fragment>)}
            </section>)}
        </div>
        {!compact && preview}
      </div>
    </section>
    <section className="work-partner">
      <div>
        <h2>Partner with us</h2>
        <p>Tell us about your contact center and the customer experience you want to deliver. We can help you choose or customize a solution around that workflow.</p>
        <a href="/contact/" className="public-link">Schedule a consultation <ArrowRight size={18} /></a>
      </div>
      <img src="/images/kingasterisk/contact.webp" alt="" loading="lazy" decoding="async" />
    </section>
    <dialog ref={dialog} className="work-dialog" aria-labelledby="project-preview-title"
      onClose={() => {
        setEnlarged(undefined);
        trigger.current?.focus({ preventScroll: true });
        window.scrollTo({ top: scroll.current, behavior: "instant" });
      }}>
      {enlarged && <>
        <div className="work-toolbar">
          <h2 id="project-preview-title" aria-live="polite">{enlarged.title}</h2>
          <button onClick={() => dialog.current?.close()} aria-label="Close preview"><X /></button>
        </div>
        <div className="work-image"><ProjectImage project={enlarged} /></div>
        <div className="work-toolbar">
          <ImagePreview src={enlarged.screen} alt={enlarged.title} className="public-link">Full size <Expand size={16} /></ImagePreview>
          <a href={enlarged.url} className="public-link">View project <ArrowUpRight size={18} /></a>
          {matches.length > 1 && <StepButtons move={direction => setEnlarged(step(enlarged, direction))} />}
        </div>
      </>}
    </dialog>
  </PublicFrame>;
}
