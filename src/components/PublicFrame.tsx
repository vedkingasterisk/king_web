import { useEffect, type ReactNode } from "react";
import "../publicPages.css";

export function PublicFrame({ title, children, project }: { title: string; children: ReactNode; project?: boolean }) {
  useEffect(() => {
    // A direct fragment can arrive before the lazy route has mounted.
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.closest("[data-public]")) return;
    const frame = requestAnimationFrame(() => target.scrollIntoView({ behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, []);

  return <div className="editorial-page subpage-theme public-pages" data-public={title} id="top">
    <div className="public-shell">
      <nav aria-label="Breadcrumb" className="public-trail">
        <a href="/">Home</a><span aria-hidden="true">/</span>
        {project && <><a href="/portfolios/">Portfolio</a><span aria-hidden="true">/</span></>}
        <span aria-current="page">{title}</span>
      </nav>
      {children}
    </div>
  </div>;
}
