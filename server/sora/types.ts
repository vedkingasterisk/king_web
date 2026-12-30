export type Entry = {
  url: string;
  title: string;
  heading: string;
  content: string;
  updated: string;
  kind:
    "overview" | "section" | "article" | "document" | "plan" | "job" | "contact" | "demo" | "faq" | "staff";
  product?: string;
};
export type Article = {
  path: string;
  title: string;
  body: string;
  updated: string;
  excerpt: string;
  date: string;
};
export type Input = {
  databaseBlog: boolean;
  sections: Record<string, any>;
  updated: string;
  articles: Article[];
  posts: { title: string; date: string; excerpt: string; url: string }[];
};
export { approvedPath } from "../../src/guide/links";
