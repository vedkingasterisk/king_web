import { blogArchive } from "./blogArchive";
import { BLOG_PAGE_SIZE } from "./publicRoutes";

export function archiveSlice(page: number, query = "", resultPage = 1) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const searching = words.length > 0;
  const matches = searching ? blogArchive.filter(({ title, excerpt }) => {
    const text = (title + " " + excerpt).toLowerCase();
    return words.every(word => text.includes(word));
  }) : blogArchive;
  const total = matches.length;
  const pages = Math.ceil(total / BLOG_PAGE_SIZE);
  const current = searching ? Math.max(1, Math.min(pages, resultPage)) : page;
  const start = (current - 1) * BLOG_PAGE_SIZE;
  return { searching, total, pages, current, start, posts: matches.slice(start, start + BLOG_PAGE_SIZE) };
}
