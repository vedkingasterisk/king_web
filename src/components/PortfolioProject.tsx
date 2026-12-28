import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { projects, type Project } from "../data/projectIndex";
import { projectTours } from "../data/projectTours";
import { PublicFrame } from "./PublicFrame";

export function PortfolioProject({ project }: { project: Project }) {
  const slug = project.url.split("/").at(-2)!;
  const screens = projectTours[slug];
  const [active, setActive] = useState(0);
  const [title, description] = screens[active];
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const dialog = useRef<HTMLDialogElement>(null);
  const image = <img src={`/images/portfolio/${slug}/${active + 1}.webp`} alt={project.title + " – " + title} />;
  function move(direction: number) {
    setActive(i => (i + direction + screens.length) % screens.length);
  }
  function keys(event: KeyboardEvent) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }
  }
  const controls = <div className="work-steps">
    <button aria-label="Previous screen" onClick={() => move(-1)}><ChevronLeft size={20}/></button>
    <span className="public-kicker">{active + 1} / {screens.length}</span>
    <button aria-label="Next screen" onClick={() => move(1)}><ChevronRight size={20}/></button>
  </div>;
  return <PublicFrame title={project.title} project>
    <article className="project-detail public-enter">
      <div className="project-heading">
        <img className="work-mark" src={project.image} alt="" />
        <h1>{project.title}</h1>
        <a className="public-link" href="/contact/">Discuss a similar project <ArrowRight size={17}/></a>
      </div>
      <section className="project-tour" aria-label="Project screens" onKeyDown={keys}>
        <div className="project-info">
          <div className="work-toolbar">
            <span className="public-kicker">Project tour</span>
            {controls}
          </div>
          <div aria-live="polite">
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          <label>Choose a screen
            <select value={active} onChange={event => setActive(Number(event.target.value))}>
              {screens.map(([name], i) => <option value={i} key={name}>{i + 1}. {name}</option>)}
            </select>
          </label>
        </div>
        <button className="project-art" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
          {image}<span><Expand size={16}/> Enlarge</span>
        </button>
        <dialog className="work-dialog" ref={dialog} aria-label="Project preview">
          <div className="work-toolbar">
            <h2 aria-live="polite">{title}</h2>
            <button aria-label="Close preview" onClick={() => dialog.current?.close()}><X/></button>
          </div>
          <div className="work-image">{image}</div>
          {controls}
        </dialog>
      </section>
      <nav className="project-nav" aria-label="Portfolio navigation">
        <a className="public-link" href="/portfolios/"><ArrowLeft size={17}/> All projects</a>
        <a className="public-link" href={next.url}>Next project · {next.title} <ArrowRight size={17}/></a>
      </nav>
    </article>
  </PublicFrame>;
}
