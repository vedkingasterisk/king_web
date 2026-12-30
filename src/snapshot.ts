import type {Family,GuideEvent,TargetId} from "./guide/registry";
import type { BlogPost } from "./data/blogArchive";
type Snapshot = {
  consent?: boolean;
  cdn?: string;
  presentation?: string;
  gallery?: Record<string,string>;
  covers?: Record<string, [string, number[]]>;
  count?: number;
  databaseBlog?: boolean;
  blog?: {
    posts: BlogPost[];
    categories: string[];
    available: number;
    total: number;
    pages: number;
    current: number;
    start: number;
    searching: boolean;
  };
  verified?: number[];
  sections: Record<string, any>;
  posts: (BlogPost & { featured: boolean; id: string; category: string })[];
  private?: boolean;
  article?: boolean;
  articleOutline?: boolean;
};
const data =
  typeof document === "undefined" ? null : document.getElementById("snapshot");
export const snapshot: Snapshot = data
  ? JSON.parse(data.textContent!)
  : { sections: {}, posts: [] };
function readArticle() {
  const article = document.getElementById("article-body");
  for (const link of article?.querySelectorAll<HTMLAnchorElement>("a[data-youtube]") ?? []) {
    const id = link.dataset.youtube?.split("?")[0];
    if (!id || !/^[a-zA-Z0-9_-]{11}$/.test(id) || link.querySelector("img")) continue;
    const poster = document.createElement("img");
    poster.alt = "";
    poster.loading = "lazy";
    poster.referrerPolicy = "no-referrer";
    poster.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    link.prepend(poster);
  }
  return article?.innerHTML;
}
export const articleBody = typeof document === "undefined" ? "" : readArticle();
export function applySections(model: Record<string, unknown>) {
  for (const [key, value] of Object.entries(model)) {
    const next = snapshot.sections[key];
    if (!next) continue;
    if (Array.isArray(value)) value.splice(0, value.length, ...next);
    else if (value && typeof value === "object") Object.assign(value, next);
  }
}
function analyticsAllowed() {
  if (
    snapshot.private ||
    !data ||
    navigator.doNotTrack === "1" ||
    (navigator as any).globalPrivacyControl ||
    (document as Document & { prerendering?: boolean }).prerendering
  )
    return false;
  try {
    if (
      localStorage.getItem("king-analytics") === "off" ||
      (snapshot.consent && localStorage.getItem("king-analytics") !== "on")
    )
      return false;
    return true;
  } catch { return false }
}

export function trackGuide(kind: GuideEvent, family: Family, target?: TargetId) {
  if (!analyticsAllowed()) return;
  void fetch("/api/v1/guide-events", {
    method: "POST", referrerPolicy: "no-referrer", keepalive: true,
    headers: { "X-King": "1", "Content-Type": "application/json" },
    body: JSON.stringify({ kind, family, target }),
  }).catch(() => {});
}

export function track(kind = "view") {
  if (!analyticsAllowed()) return;
  try {
    const visitor = localStorage.getItem("ka-visitor") || crypto.randomUUID();
    const session =
      (Date.now() - Number(localStorage.getItem("ka-last")) < 1800000 &&
        localStorage.getItem("ka-session")) ||
      crypto.randomUUID();
    localStorage.setItem("ka-visitor", visitor);
    localStorage.setItem("ka-last", String(Date.now()));
    localStorage.setItem("ka-session", session);
    const ref = document.referrer ? new URL(document.referrer) : null;
    const channel = !ref
      ? "Direct"
      : ref.origin === location.origin
        ? "Internal"
        : /google|bing|duckduckgo/.test(ref.hostname)
          ? "Search"
          : "Referral";
    const device =
      innerWidth < 640 ? "Phone" : innerWidth < 1024 ? "Tablet" : "Desktop";
    void fetch("/api/v1/events", {
      method: "POST",
      headers: { "X-King": "1", "Content-Type": "application/json" },
      body: JSON.stringify({
        id: crypto.randomUUID(),
        kind,
        visitor,
        session,
        path: location.pathname,
        channel,
        device,
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* Storage and analytics are optional. */
  }
}
export function observe() {
  let previous = "";
  function view() {
    if (location.pathname !== previous) {
      previous = location.pathname;
      track();
    }
  }
  view();
  addEventListener("popstate", view);
  addEventListener("ka-navigate", view);
  addEventListener("click", (event) => {
    const el = (event.target as Element).closest<HTMLElement>("a,button");
    if (el?.hasAttribute("data-copy"))
      void navigator.clipboard
        .writeText(location.origin + location.pathname)
        .then(
          () => (el.textContent = "Link copied"),
          () => (el.textContent = "Copy the address from your browser"),
        );
    if (el?.dataset.youtube) {
      event.preventDefault();
      const frame = document.createElement("iframe");
      frame.src =
        "https://www.youtube-nocookie.com/embed/" +
        el.dataset.youtube +
        "&autoplay=1";
      frame.title = el.textContent || "Video";
      frame.allowFullscreen = true;
      el.replaceWith(frame);
    }
    const url = el?.getAttribute("href") || "";
    if (/wa\.me|whatsapp\.com/.test(url)) track("whatsapp");
    else if (/\.pdf/i.test(url)) track("brochure");
    else if (/demo\.kingasterisk/.test(url)) track("demo");
  });
}
