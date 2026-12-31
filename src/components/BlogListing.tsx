import {snapshot} from "../snapshot";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import type { BlogPost } from "../data/blogArchive";
import type { archiveSlice } from "../data/articleIndex";
import { blogHref } from "../data/publicRoutes";
import { PublicFrame } from "./PublicFrame";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });
const monthFormat = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" });

function paginationItems(current: number, count: number) {
  const pages = [...new Set([1, current - 1, current, current + 1, count])]
    .filter(page => page >= 1 && page <= count)
    .sort((a, b) => a - b);
  return pages.flatMap((page, i) => i > 0 && page - pages[i - 1] > 1 ? [`gap-${page}`, page] : [page]);
}

function readSearch() {
  const params = new URLSearchParams(typeof location === "undefined" ? "" : location.search);
  return { category: snapshot.databaseBlog ? params.get("category") || "" : "", query: (params.get("q") ?? "").slice(0,200), resultPage: Number.parseInt(params.get("result") ?? "", 10) || 1 };
}

function Story({ post, index }: { post: BlogPost; index: number }) {
  const { title, date, image, url, excerpt } = post;
  const [fallback, setFallback] = useState(false);
  const [failed, setFailed] = useState(false);
  return <article className="story" style={{ "--order": index } as CSSProperties}>
    <a href={url} aria-label={title}>
      <div className="story-cover">
        {image && !failed
          ? <img src={image} srcSet={fallback?undefined:post.variants} sizes={index===0?"(min-width: 900px) 730px, 95vw":"(min-width: 900px) 380px, 90vw"} alt={post.alt || ""} decoding="async" loading={index < 2 ? "eager" : "lazy"}
              fetchPriority={index === 0 ? "high" : "auto"} onError={() => post.variants&&!fallback?setFallback(true):setFailed(true)} />
          : <span aria-hidden="true">{monthFormat.format(new Date(date))}</span>}
      </div>
      <div className="story-copy">
        <time className="public-kicker" dateTime={date}>{dateFormat.format(new Date(date))}</time>
        <h3>{title}</h3>
        <p>{excerpt}</p>
        <span className="story-action">Read article <ArrowUpRight size={17} aria-hidden="true"/></span>
      </div>
    </a>
  </article>;
}

export default function Archive({page=1,local,available}: {page?:number; local?:typeof archiveSlice; available?:number}) {
  const [{ category, query, resultPage }, setSearch] = useState(readSearch);
  const input = useRef<HTMLInputElement>(null);
  const [remote, setRemote] = useState(snapshot.blog);
  const [message, setMessage] = useState(snapshot.databaseBlog && !snapshot.blog ? "Loading articles…" : "");
  const { total, pages, current, start, posts } = remote ?? (snapshot.databaseBlog ?
    {total:0,pages:0,current:page,start:0,posts:[] as BlogPost[]} : local!(page,query,resultPage));
  const searching = !!(query.trim() || category);
  useEffect(() => {
    if (!snapshot.databaseBlog) return;
    if (!searching && snapshot.blog?.current === page) {
      setRemote(snapshot.blog);
      setMessage("");
      return;
    }
    const controller = new AbortController();
    const params = new URLSearchParams({q:query,category,page:String(Math.max(1,Math.min(searching ? resultPage : page,100000)))});
    setMessage(searching ? "Searching…" : "Loading articles…");
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/v1/blog?" + params,{signal:controller.signal});
        if (!response.ok) throw Error();
        const data = await response.json();
        if (!controller.signal.aborted) {
          setRemote(data);
          setMessage("");
        }
      } catch {
        if (!controller.signal.aborted) setMessage("Search unavailable. Please try again.");
      }
    },180);
    return () => {clearTimeout(timer);controller.abort()};
  },[category,query,resultPage,searching,page]);
  const front = !searching && page === 1;

  useEffect(() => {
    const restore = () => setSearch(readSearch());
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  useEffect(() => {
    if (snapshot.private || snapshot.sections['seo:'+location.pathname]?.noindex) return;
    const robots = document.head.querySelector('meta[name="robots"]') ?? document.createElement('meta');
    if (searching) {
      robots.setAttribute('name','robots');
      robots.setAttribute('content','noindex,follow');
      document.head.append(robots);
    } else robots.remove();
  }, [searching]);

  // Keep the browse path intact. Only the start of a search and explicit
  // pagination create entries. Typing refines the current entry in place.
  function update(value: string, next = 1, navigate = false, filter = category) {
    const url = new URL(location.href);
    if (value.trim()) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    if (filter) url.searchParams.set("category",filter);
    else url.searchParams.delete("category");
    if (next > 1) url.searchParams.set("result", String(next));
    else url.searchParams.delete("result");
    if (navigate || filter !== category || searching !== Boolean(value.trim() || filter)) history.pushState(history.state, "", url);
    else history.replaceState(history.state, "", url);
    setSearch({ category:filter, query: value, resultPage: next });
    if (navigate || !value) {
      input.current?.focus({ preventScroll: true });
      input.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }

  function pageLink(number: number, rel?: "prev" | "next") {
    const label = rel ? (rel === "prev" ? "Previous page" : "Next page") : `Page ${number}`;
    const content = rel ? (rel === "prev" ? <ChevronLeft /> : <ChevronRight />) : number;
    if (number === current) return <span key={label} aria-label={label} aria-current="page">{number}</span>;
    return searching
      ? <button data-guide-id="archive" key={label} aria-label={label} onClick={() => update(query, number, true)}>{content}</button>
      : <a data-guide-id="archive" key={label} aria-label={label} href={blogHref(number)} rel={rel}>{content}</a>;
  }

  return <PublicFrame title="Blog">
    <div className="magazine-head public-enter">
      <div>
        <h1>Blog</h1>
        <p>Find release guides, troubleshooting tips, and practical articles on VICIdial, Asterisk, VoIP, and CRM integration.</p>
      </div>
      <div>
        <label htmlFor="blog-search">Search articles</label>
        <div className="archive-input">
          <Search size={19} aria-hidden="true" />
          <input data-guide-id="search" ref={input} id="blog-search" type="search" maxLength={200} value={query} placeholder={`Search all ${remote?.available ?? available ?? ""} articles`}
            onChange={event => update(event.target.value)} />
          {query && <button aria-label="Clear search" onClick={() => update("")}><X size={18} /></button>}
        </div>
        {remote && remote.categories.length > 0 &&
          <select aria-label="Filter by category" value={category}
            onChange={event=>update(query,1,false,event.target.value)}>
            <option value="">All categories</option>
            {remote.categories.map(name=><option key={name} value={name}>{name}</option>)}
          </select>}
      </div>
    </div>
    <section id="articles" aria-labelledby="articles-title">
      <div className="edition">
        <h2 id="articles-title" className="public-kicker">{searching ? "Search results" : front ? "Latest articles" : "Article archive"}</h2>
        <p role="status">{total > 0 && <>{start + 1}–{start + posts.length} of </>}{total} {searching && "matching "}{total === 1 ? "article" : "articles"}
          {pages > 0 && <span>Page {current} of {pages}</span>}
        </p>
      </div>
      {message ? <p role="status">{message}</p> : total ? <div className={front ? "front-stories" : "archive-stories"} key={current}>
        {posts.map((post, index) => <Fragment key={post.url}>
          {!front && post.date.slice(0, 7) !== posts[index - 1]?.date.slice(0, 7) &&
            <h2 className="month-line">{monthFormat.format(new Date(post.date))}</h2>}
          <Story post={post} index={index} />
        </Fragment>)}
      </div> : <div className="archive-empty">
        <h2>No articles found</h2>
        <p>Try a different title or topic, or return to the archive.</p>
        <button className="public-link" onClick={() => update("",1,false,"")}>Clear search <X size={17} /></button>
      </div>}
      {!message && pages > 1 && <nav aria-label="Blog pages" className="archive-pages">
        {current > 1 && pageLink(current - 1, "prev")}
        {paginationItems(current, pages).map(item => typeof item === "string"
          ? <span key={item} aria-hidden="true">…</span> : pageLink(item))}
        {current < pages && pageLink(current + 1, "next")}
      </nav>}
    </section>
  </PublicFrame>;
}
