import { readFile, readdir, writeFile } from "node:fs/promises";
import { parseDocument, DomUtils } from "htmlparser2";
import { pool, check, env, prod, hash, rows, tx, origin } from "./core";
import { cleanWP, normalizeWP } from "./import";
import { assetsFor, release } from "./media";
import { render } from "./render";
import { article } from "./contract";

check(
  !prod &&
    env.S3_ENDPOINT === "http://127.0.0.1:"+(Number(env.PORT)-600) &&
    env.MYSQL_REHEARSAL==="1" && ["ka_app","ka_test","ka_current"].includes(env.MYSQL_DATABASE!) &&
    origin === "http://127.0.0.1:"+env.PORT &&
    env.ASSET_URL === env.S3_ENDPOINT+"/king-public",
  "Local rehearsal only",
);
const apply = process.argv.includes("--apply");
const wp = new Map<number, any>();
for (const file of await readdir(".local/wp"))
  for (const entry of JSON.parse(await readFile(".local/wp/" + file, "utf8")))
    wp.set(entry.id, entry);
const inventory = await rows(
  "select m.id,m.source,m.state,exists(select 1 from deliveries d where d.media=m.id) delivered from media m where source is not null",
);
const media = new Map(inventory.map((m) => [m.source, m]));
const assets = await assetsFor(inventory.map((m) => m.id));
const normalize = (s: string) => s.replace(/\s+/gu, " ").trim();
const text = (d: Parameters<typeof DomUtils.textContent>[0]) =>
  normalize(DomUtils.textContent(d));
const nodes = (d: ReturnType<typeof parseDocument>, name: string) =>
  DomUtils.findAll((el) => el.name === name, d.children);
const summary: Record<string, number> = {};
const review: { path: string; reasons: string[] }[] = [];
for (const row of await rows(
  "select l.*,p.kind,s.source_hash from legacy l join paths p using(path) left join legacy_snapshots s using(path) order by position",
)) {
  const { path, listing, body } = row;
  const source = wp.get(row.wp_id);
  const issues = new Set<string>();
  const hold = (reason: string) => issues.add(reason);
  const report = () => {
    if (issues.size) review.push({ path, reasons: [...issues] });
    for (const k of issues) summary[k] = (summary[k] || 0) + 1;
  };
  if (!source || !body || source.content.protected) {
    hold("Missing full source");
    report();
    continue;
  }
  const normalized = normalizeWP(source.content.rendered);
  const raw = parseDocument(normalized),
    safe = parseDocument(body);
  // WordPress includes styles in the body. CSS is neither readable text nor permitted markup.
  for (const style of nodes(raw, "style")) DomUtils.removeElement(style);
  // Code Block Pro stores a second, hidden copy next to its visible code block.
  // Require the visible text to survive sanitization before ignoring that copy.
  const copies = nodes(raw, "textarea");
  const renderedCode = nodes(safe, "pre").map(text);
  for (const copy of copies) {
    if (
      copy.attribs.class === "code-block-pro-copy-button-textarea" &&
      copy.attribs["aria-hidden"] === "true" &&
      Object.hasOwn(copy.attribs, "readonly") &&
      text(copy) &&
      renderedCode.includes(text(copy))
    )
      DomUtils.removeElement(copy);
    else hold("Unmatched hidden content");
  }
  // The code plugin uses two non-text SVG icons per block. Neither icon is rendered.
  const icons = nodes(raw, "svg");
  if (
    copies.length &&
    icons.length === 2 * copies.length &&
    !nodes(safe, "svg").length &&
    icons.every(
      (icon) =>
        !text(icon) &&
        ["g,circle,circle,circle", "path,path"].includes(
          DomUtils.findAll(() => true, icon.children)
            .map((child) => child.name)
            .join(","),
        ),
    )
  ) {
    for (const icon of icons) DomUtils.removeElement(icon);
  }
  if (
    row.kind !== "legacy" ||
    source.link !== listing.url ||
    source.author !== 1 ||
    row.author_id !== 1 ||
    text(parseDocument(source.title.rendered)) !== normalize(listing.title) ||
    source.date.slice(0, 10) !== listing.date ||
    row.source_date?.toISOString() !==
      new Date(source.date_gmt + "Z").toISOString()
  )
    hold("Source metadata");
  if (
    cleanWP(normalized) !== body ||
    text(raw) !== text(safe) ||
    text(safe).length < 200
  )
    hold("Body text or sanitizer change");
  if (nodes(safe, "h2").some((h) => text(h) === normalize(listing.title)))
    hold("Repeated title");
  for (const tag of [
    "a",
    "img",
    "iframe",
    "video",
    "source",
    "table",
    "figcaption",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
  ]) {
    const fields = (doc: typeof raw) =>
      nodes(doc, tag).map((el) => [
        el.attribs.href,
        el.attribs.src,
        el.attribs.alt,
        text(el),
      ]);
    if (JSON.stringify(fields(raw)) !== JSON.stringify(fields(safe)))
      hold("Review " + tag);
  }
  if (
    nodes(raw, "script").length ||
    nodes(raw, "object").length ||
    nodes(raw, "form").length ||
    nodes(raw, "svg").length
  )
    hold("Active source content");
  for (const el of nodes(safe, "iframe")) {
    const src = el.attribs.src || "";
    const match = src.match(
      /^https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/([\w-]{11}\?si=[\w-]+)$/,
    );
    if (!match) {
      hold("Embed");
      continue;
    }
    el.name = "a";
    el.attribs = { href: src, "data-youtube": match[1], class: "action" };
    el.children = parseDocument("Play video").children;
  }
  const ids = new Set<string>();
  function add(src: string) {
    const m = media.get(src);
    if (
      !m ||
      (!src?.startsWith("https://kingasterisk.com/wp-content/uploads/") &&
        src !== listing.image)
    ) {
      hold("External or unknown image");
      return;
    }
    if (!assets[m.id]) {
      hold("Media pending");
      return;
    }
    ids.add(src);
    return assets[m.id];
  }
  const cover = add(listing.image);
  for (const tag of ["img", "video", "source"])
    for (const el of nodes(safe, tag)) {
      const m = add(el.attribs.src);
      if (!m) continue;
      const files = m.files
        .filter((v: any) => v.mime === "image/webp")
        .sort((a: any, b: any) => a.width - b.width);
      const largest = files.at(-1);
      const url = (v: any) => env.ASSET_URL + "/" + v.key;
      if (!largest) {
        hold("Missing image or poster");
        continue;
      }
      if (tag === "img") {
        Object.assign(el.attribs, {
          src: url(largest),
          width: String(largest.width),
          height: String(largest.height),
          alt: el.attribs.alt || "",
          loading: "lazy",
          srcset: files
            .map((v: any) => url(v) + " " + v.width + "w")
            .join(", "),
          sizes: "(max-width: 800px) 94vw, 960px",
        });
      } else {
        const movie = m.files.find((v: any) => v.mime === "video/mp4");
        if (!movie) {
          hold("Video unavailable");
          continue;
        }
        el.attribs = {
          src: url(movie),
          controls: "",
          preload: "none",
          poster: url(largest),
        };
      }
    }
  const input = article.safeParse({
    title: listing.title,
    description: listing.excerpt,
    author: "kingasterisk",
    path,
    cover: cover?.id,
    theme: { coverStyle: "Hidden" },
    doc: { type: "doc", content: [] },
  });
  if (!input.success) hold("Article metadata");
  const fingerprint = hash(JSON.stringify(source));
  if (row.source_hash && row.source_hash !== fingerprint)
    hold("Previously verified source changed");
  report();
  if (!input.success || issues.size || row.source_hash || !apply) continue;
  const modified = new Date(source.modified_gmt + "Z");
  const { head, html } = render(
    input.data,
    assets,
    false,
    row.source_date,
    modified,
    listing.date,
  );
  const snapshot = html.replace(
    '<div class="prose">',
    (marker) =>
      marker + DomUtils.getOuterHTML(safe.children, { encodeEntities: "utf8" }),
  );
  for (const src of ids) {
    const m = media.get(src)!;
    if (m.delivered) continue;
    await release({ [m.id]: assets[m.id] });
    await pool.query(
      "insert into deliveries(media,id) values($1,$2) /* deduplicate */",
      [m.id, "legacy-" + m.id],
    );
    m.delivered = true;
  }
  await tx(async (c) => {
    await c.query(
      "insert into legacy_snapshots(path,source_hash,head,body,modified) values($1,$2,$3,$4,$5) /* deduplicate */",
      [path, fingerprint, head, snapshot, modified],
    );
    await c.query(
      "update legacy set state='verified' where path=$1 and state='review'",
      [path],
    );
  });
}
const [{ total, verified }] = await rows(
  "select count(*) total,count(case when state='verified' then 1 end) verified from legacy",
);
const result = {
  apply,
  total,
  verified,
  eligible: total - review.length,
  held: review.length,
  summary,
};
console.log(result);
await writeFile(
  ".local/legacy-review.json",
  JSON.stringify({ ...result, review }, null, 2),
);
await pool.end();
