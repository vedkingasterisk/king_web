import { useState } from "react";
import { ArrowUpRight, BookOpen, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { blogArchive } from "../data/blogArchive";
import { BLOG_PAGE_SIZE, blogHref } from "../data/publicRoutes";
import { EnterView } from "./EnterView";
import { PublicPageHero, publicHeading, publicWrap } from "./PublicPageHero";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });
const pageButton = "grid min-h-11 min-w-11 place-items-center rounded-xl border border-royal/20 bg-white/70 px-2 text-sm font-bold text-royal hover:bg-ice aria-[current=page]:border-royal aria-[current=page]:bg-royal aria-[current=page]:text-white";

function paginationItems(current: number, count: number) {
  const pages = [...new Set([1, current - 1, current, current + 1, count])]
    .filter((page) => page >= 1 && page <= count)
    .sort((a, b) => a - b);
  return pages.flatMap((page, index) => index > 0 && page - pages[index - 1] > 1 ? [`gap-${page}`, page] : [page]);
}

export default function BlogPage({ page = 1 }: { page?: number }) {
  const [query, setQuery] = useState("");
  const [searchPage, setSearchPage] = useState(1);
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const searching = terms.length > 0;
  const matches = searching ? blogArchive.filter(({ title, excerpt }) => {
    const text = `${title} ${excerpt}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  }) : blogArchive;
  const current = searching ? searchPage : page;
  const pageCount = Math.ceil(matches.length / BLOG_PAGE_SIZE);
  const posts = matches.slice((current - 1) * BLOG_PAGE_SIZE, current * BLOG_PAGE_SIZE);
  function goToSearchPage(next: number) {
    setSearchPage(next);
    document.getElementById("blog-search")?.focus();
  }

  return (
    <div className="subpage-theme editorial-page">
      <PublicPageHero title="Blog" description="Find release guides, troubleshooting tips, and practical articles on VICIdial, Asterisk, VoIP, and CRM integration." image={blogArchive[0].image} destination="#articles" action="Browse articles" layout="integration" />
      <section id="articles" aria-labelledby="articles-title" className={`${publicWrap} scroll-mt-28 py-10 sm:py-16`}>
        <EnterView className="page-surface flex flex-wrap items-end justify-between gap-4 rounded-3xl border p-5 sm:p-7">
          <div>
            <h2 id="articles-title" className={publicHeading}>KingAsterisk articles</h2>
            <p role="status" className="mt-2 text-sm font-medium text-slate-700">
              {searching ? `${matches.length} matching ${matches.length === 1 ? "article" : "articles"}` : `${matches.length} articles · Page ${current} of ${pageCount}`}
            </p>
          </div>
          <label className="public-field w-full sm:max-w-xs">
            Search articles
            <span className="relative block">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-royal" aria-hidden="true" />
              <input id="blog-search" type="search" value={query} onChange={(event) => { setQuery(event.target.value); setSearchPage(1); }} placeholder="Search by topic or title" />
            </span>
          </label>
        </EnterView>
        {posts.length ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map(({ title, date, url, excerpt, image }, index) => (
              <article key={url} className={`public-card page-surface flex min-w-0 flex-col overflow-hidden rounded-2xl border ${index % 3 === 1 ? "page-surface-alt" : index % 3 === 2 ? "page-surface-warm" : ""}`}>
                <a tabIndex={-1} aria-hidden="true" href={url} className="group block overflow-hidden bg-midnight/10">
                  {image
                    ? <img src={image} alt="" loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]" />
                    : <span className="public-map grid aspect-[16/9] w-full place-items-center text-ice"><BookOpen className="size-12" /></span>}
                </a>
                <div className="flex flex-1 flex-col items-start p-5">
                  <time dateTime={date} className="text-sm font-medium text-royal">{dateFormat.format(new Date(date))}</time>
                  <h3 className="mt-2 font-display text-xl leading-snug font-bold text-midnight">
                    <a href={url} className="flex items-start gap-2 hover:underline">{title}<ArrowUpRight className="mt-1 size-4 shrink-0 text-royal" aria-hidden="true" /></a>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">{excerpt}</p>
                </div>
              </article>
            ))}
          </div>
        ) : <p className="page-surface mt-6 rounded-2xl border p-6 text-midnight">No articles found. Try a different title or topic.</p>}
        {pageCount > 1 && (
          <nav aria-label="Blog pages" className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {current > 1 && (searching
              ? <button type="button" className={pageButton} aria-label="Previous page" onClick={() => goToSearchPage(current - 1)}><ChevronLeft className="size-5" aria-hidden="true" /></button>
              : <a href={blogHref(current - 1)} rel="prev" className={pageButton} aria-label="Previous page"><ChevronLeft className="size-5" aria-hidden="true" /></a>)}
            {paginationItems(current, pageCount).map((item) => typeof item === "string"
              ? <span key={item} className="px-1 text-royal" aria-hidden="true">…</span>
              : item === current
                ? <span key={item} className={pageButton} aria-current="page" aria-label={`Page ${item}`}>{item}</span>
                : searching
                  ? <button key={item} type="button" className={pageButton} aria-label={`Page ${item}`} onClick={() => goToSearchPage(item)}>{item}</button>
                  : <a key={item} href={blogHref(item)} className={pageButton} aria-label={`Page ${item}`}>{item}</a>)}
            {current < pageCount && (searching
              ? <button type="button" className={pageButton} aria-label="Next page" onClick={() => goToSearchPage(current + 1)}><ChevronRight className="size-5" aria-hidden="true" /></button>
              : <a href={blogHref(current + 1)} rel="next" className={pageButton} aria-label="Next page"><ChevronRight className="size-5" aria-hidden="true" /></a>)}
          </nav>
        )}
      </section>
    </div>
  );
}
