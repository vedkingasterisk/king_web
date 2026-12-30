import {
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Link2,
  List,
  Maximize2,
  Minus,
  Plus,
  UserRound,
  X,
} from "lucide-react";
import { articleBody, snapshot } from "../snapshot";
import "./articleReader.css";

const clean = (node?: Element | null) =>
  node?.textContent?.replace(/\s+/g, " ").trim() || "";
const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const dateFormat = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

// Upgrade only the known article shell. The stored HTML and server-rendered
// fallback stay intact, including the original heading anchors and media URLs.
function prepare() {
  if (!articleBody) return;
  const template = document.createElement("template");
  template.innerHTML = articleBody;
  const root = template.content;
  const article = root.querySelector<HTMLElement>("article.reading");
  const intro = article?.querySelector(":scope > header > div");
  const prose = article?.querySelector(":scope > .columns > .prose");
  if (!article || !intro?.querySelector("h1") || !prose) return;
  const title = clean(intro.querySelector("h1"));
  const category = clean(intro.querySelector("small"));
  const meta = clean(intro.querySelector("small:last-child"));
  const date = meta.match(/(?:^| · )(\d{4}-\d\d-\d\d)$/)?.[1];
  const author = date ? meta.slice(0, -date.length).replace(/ · $/, "") : meta;
  const cover = article.querySelector<HTMLImageElement>(
    ":scope > header > img",
  );
  // Migrated featured artwork often lives in the first body figure. Only
  // promote a single, unlinked landscape image without a caption or other text.
  const first = prose.firstElementChild;
  const lead = first?.querySelector<HTMLImageElement>("img");
  const banner =
    !cover &&
    first?.matches("figure:not([id])") &&
    lead &&
    !clean(first) &&
    !first.querySelector("a, video, iframe, [id]") &&
    first.querySelectorAll("img").length === 1 &&
    lead.width >= 480 &&
    lead.width > lead.height
      ? lead
      : null;
  if (banner) first?.remove();
  const hero = cover || banner;
  const imported = prose.querySelector("#wpj-jtoc");
  const original = article.querySelector(":scope > .columns > nav") || imported;
  const anchors = new Map(
    Array.from(original?.querySelectorAll('a[href^="#"]') || [], (a) => [
      slug(clean(a)),
      a.getAttribute("href")!.slice(1),
    ]),
  );
  const headings = Array.from(
    prose.querySelectorAll<HTMLElement>("h2,h3,h4"),
  ).filter(
    (h) =>
      clean(h) &&
      !h.closest("nav, #wpj-jtoc, [id^=sp_easy_accordion], details"),
  );
  const ids = new Set(Array.from(root.querySelectorAll("[id]"), (el) => el.id));
  const sections = headings.map((h) => {
    const name = clean(h);
    const preferred = anchors.get(slug(name));
    const base =
      preferred && /^[a-z0-9_-]+$/i.test(preferred)
        ? preferred
        : slug(name) || "section";
    if (!h.id) {
      let id = base,
        n = 1;
      while (ids.has(id)) id = base + "-" + ++n;
      h.id = id;
      ids.add(id);
    }
    h.tabIndex = -1;
    return { id: h.id, name, level: h.tagName };
  });
  const primary = sections.filter((s) => s.level === "H2");
  const outline =
    snapshot.articleOutline === false
      ? []
      : original && !imported
        ? sections
        : primary.length >= 2
          ? primary
          : sections;
  if (imported && sections.length) imported.remove();

  // Restore expandable answers without loading any WordPress scripts.
  for (const anchor of prose.querySelectorAll<HTMLAnchorElement>(
    '[id^="sp_easy_accordion"] h3 > a[id^="ea-header-"]',
  )) {
    const row = anchor.parentElement?.parentElement;
    const answer = anchor.parentElement?.nextElementSibling;
    if (
      !row ||
      !answer?.id.startsWith("collapse") ||
      row.children.length !== 2 ||
      anchor.parentElement?.children.length !== 1
    )
      continue;
    const faq = document.createElement("details");
    const question = document.createElement("summary");
    question.id = anchor.id;
    question.textContent = clean(anchor);
    faq.append(question, answer);
    row.replaceChildren(faq);
  }
  for (const img of prose.querySelectorAll<HTMLImageElement>("img")) {
    if (
      img.closest("a,button,summary,picture") ||
      (img.width && img.width < 180)
    )
      continue;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "reader-zoom";
    button.setAttribute(
      "aria-label",
      "Enlarge " + (img.alt || "article image"),
    );
    button.setAttribute("aria-haspopup", "dialog");
    img.replaceWith(button);
    button.append(img);
  }
  const minutes = Math.max(
    1,
    Math.ceil(clean(prose).split(/\s+/).length / 220),
  );
  const style = {
    "--accent": article.style.getPropertyValue("--accent") || "#103e70",
    "--marker": article.style.getPropertyValue("--marker") || "#ffe0ae",
  } as CSSProperties;
  return {
    title,
    category,
    author,
    date,
    minutes,
    style,
    outline,
    hero,
    excerpt: clean(intro.querySelector("p")),
    className: article.className,
    html: prose.innerHTML,
    related: root.querySelector("aside.reading")?.innerHTML,
  };
}
const model = prepare();

// Keep embeds, native disclosure state and selection intact when controls update.
const Body = memo(function Body({ html }: { html: string }) {
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
});

function CopyLink() {
  const [message, set] = useState("");
  useEffect(() => {
    if (!message) return;
    const timeout = setTimeout(() => set(""), 3000);
    return () => clearTimeout(timeout);
  }, [message]);
  return (
    <button
      className="reader-copy"
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(
            location.origin + location.pathname,
          );
          set("Link copied");
        } catch {
          set("Copy the browser address");
        }
      }}
    >
      {message === "Link copied" ? <Check size={16} /> : <Link2 size={16} />}
      {message || "Copy link"}
    </button>
  );
}

export default function ArticleReader() {
  const container = useRef<HTMLElement>(null);
  const rail = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [scale, setScale] = useState(0);
  const [expanded, toggle] = useState(false);
  useLayoutEffect(() => {
    const el = container.current;
    if (!el || !model) return;
    const items = model.outline.map(({ id }) => document.getElementById(id));
    const links = Array.from(rail.current?.querySelectorAll("a") || []);
    const article = el.querySelector(".prose")!;
    let frame = 0,
      active = -1;
    function refresh() {
      frame = 0;
      const bounds = article.getBoundingClientRect();
      const start = el!.getBoundingClientRect().top;
      const progress = Math.max(
        0,
        Math.min(1, -start / Math.max(bounds.bottom - start - innerHeight, 1)),
      );
      el!.style.setProperty("--read", String(progress));
      let i = 0;
      for (let j = 1; j < items.length; j++)
        if (
          (items[j]?.getBoundingClientRect().top ?? Infinity) <=
          Math.max(145, innerHeight * 0.24)
        )
          i = j;
      if (i === active) return;
      links[active]?.removeAttribute("aria-current");
      active = i;
      const link = links[i];
      if (!link) return;
      link.setAttribute("aria-current", "location");
      const list = link.parentElement!;
      if (
        link.offsetTop < list.scrollTop ||
        link.offsetTop + link.offsetHeight > list.scrollTop + list.clientHeight
      )
        list.scrollTop = link.offsetTop - list.clientHeight / 3;
    }
    const update = () => {
      if (!frame) frame = requestAnimationFrame(refresh);
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    observer.observe(article);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const fragment = () => {
      if (!location.hash) return;
      let id = location.hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        return;
      }
      const target = document.getElementById(id);
      if (!target || !el.contains(target)) return;
      const details = target.closest("details");
      if (details) details.open = true;
      target.scrollIntoView({ behavior: "instant" });
    };
    fragment();
    window.addEventListener("hashchange", fragment);
    refresh();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("hashchange", fragment);
    };
  }, []);
  if (!model)
    return <div dangerouslySetInnerHTML={{ __html: articleBody || "" }} />;
  const {
    title,
    category,
    author,
    date,
    minutes,
    style,
    outline,
    hero,
    excerpt,
    className,
    html,
    related,
  } = model;
  return (
    <div className="reader">
      <article
        ref={container}
        className={className}
        style={{ ...style, "--text-scale": scale } as CSSProperties}
        onClick={(e) => {
          const button = (e.target as Element).closest("button.reader-zoom");
          const source = button?.querySelector("img");
          const modal = dialog.current;
          if (!source || !modal) return;
          const img = modal.querySelector("img")!;
          img.src = source.getAttribute("src") || source.currentSrc;
          img.alt = source.alt;
          modal.showModal();
        }}
      >
        <div className="reader-progress" aria-hidden="true" />
        <header className={hero ? "has-art" : ""}>
          <div>
            <div className="reader-label">
              <a href="/blog/">
                <ArrowLeft size={16} />
                Blog
              </a>
              {category && <small>{category}</small>}
            </div>
            <h1>{title}</h1>
            {excerpt && <p>{excerpt}</p>}
            <div className="reader-meta">
              {author && (
                <span>
                  <UserRound />
                  {author}
                </span>
              )}
              {date && (
                <time dateTime={date}>
                  <CalendarDays />
                  {Number.isNaN(Date.parse(date))
                    ? date
                    : dateFormat.format(new Date(date))}
                </time>
              )}
              <span>
                <Clock3 />
                {minutes} min read
              </span>
            </div>
          </div>
          {hero && (
            <button
              className="reader-zoom reader-cover"
              aria-haspopup="dialog"
              aria-label="Enlarge article cover"
            >
              <img
                src={hero.getAttribute("src")!}
                srcSet={hero.getAttribute("srcset") || undefined}
                sizes="(max-width: 900px) 94vw, 540px"
                alt={hero.alt}
                width={hero.width}
                height={hero.height}
                fetchPriority="high"
                style={{ objectPosition: hero.style.objectPosition }}
              />
              <Maximize2 size={17} />
            </button>
          )}
        </header>
        <div className="columns">
          <aside ref={rail} className="reader-rail">
            <div className="reader-tools">
              <CopyLink />
              <div role="group" aria-label="Text size">
                <button
                  disabled={scale <= -1}
                  aria-label="Decrease text size"
                  onClick={() => setScale(scale - 1)}
                >
                  <Minus size={14} />
                </button>
                <span aria-hidden="true">Aa</span>
                <button
                  disabled={scale >= 2}
                  aria-label="Increase text size"
                  onClick={() => setScale(scale + 1)}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
            {!!outline.length && (
              <>
                <strong className="reader-index-title">
                  <List size={18} />
                  On this page
                </strong>
                <button
                  className="reader-toggle"
                  aria-controls="article-index"
                  aria-expanded={expanded}
                  onClick={() => toggle(!expanded)}
                >
                  <List size={18} />
                  On this page
                  <ChevronDown size={18} />
                </button>
                <nav
                  id="article-index"
                  data-lenis-prevent=""
                  aria-label="Contents"
                >
                  {outline.map(({ id, name, level }) => (
                    <a
                      key={id}
                      data-level={level}
                      data-guide-id="contents"
                      href={"#" + encodeURIComponent(id)}
                      onClick={() => toggle(false)}
                    >
                      {name}
                    </a>
                  ))}
                </nav>
              </>
            )}
          </aside>
          <Body html={html} />
        </div>
      </article>
      {related && (
        <aside
          className="reading reader-related"
          dangerouslySetInnerHTML={{ __html: related }}
        />
      )}
      <dialog
        className="reader-dialog"
        ref={dialog}
        aria-label="Article image"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <button
          aria-label="Close image"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <img alt="" />
      </dialog>
    </div>
  );
}
