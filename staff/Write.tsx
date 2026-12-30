import { Help } from "./Help";
import { useState, useRef, useEffect } from "react";
import { api, Field, note, params, run, date } from "./shared";
import {
  article,
  moduleBlock,
  preflight,
  templates,
  type Article,
  type Block,
} from "../server/contract";
import Editor from "./Editor";
import Media from "./Media";
const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
export default function Write({
  user,
  data,
  initial,
}: {
  user: any;
  data: any;
  initial: any;
}) {
  const [a, set] = useState<Article>(
    () =>
      initial?.data ||
      article.parse({
        path: "/blog/untitled-" + crypto.randomUUID() + "/",
        doc: { type: "doc", content: [{ type: "paragraph" }] },
        theme: data.terms.find((t: any) => t.id === params.get("preset"))
          ?.theme || {
          template: templates.find((t) => params.get("layout") === t),
        },
      }),
  );
  const [drawer, draw] = useState(false);
  const [post, update] = useState<any>(
      initial || { version: 0, status: "draft" },
    ),
    [status, label] = useState(
      initial ? "Saved " + date(initial.updated) : "Not saved",
    ),
    [dirty, mark] = useState(false),
    [tab, open] = useState("Document"),
    [focus, toggle] = useState(false),
    [when, time] = useState(""),
    [preview, show] = useState(""),
    [width, size] = useState("100%"),
    [picker, pick] = useState<((m: any) => void) | null>(null),
    [history, revisions] = useState<any>(),
    [comment, feedback] = useState(""),
    [busy, wait] = useState(false);
  const counter = useRef(0),
    lock = useRef(false),
    custom = useRef(!!initial),
    drag = useRef(0);
  const publisher = user.role !== "editor",
    checks = preflight(a),
    live = post.public_path || a.path;
  function change(value: Partial<Article>) {
    counter.current++;
    set((prev) => ({ ...prev, ...value }));
    mark(true);
    label("Unsaved changes");
  }
  const choose = (fn: (m: any) => void) => pick(() => fn);
  async function save() {
    if (lock.current) throw Error("Wait for the save to finish");
    if (!dirty && post.id) return post;
    lock.current = true;
    wait(true);
    label("Saving…");
    const seq = counter.current;
    try {
      const next = await api("posts", {
        id: post.id,
        version: post.version,
        data: a,
      });
      update({ ...post, ...next });
      window.history.replaceState({}, "", "/seo/write/?id=" + next.id);
      if (seq === counter.current) {
        mark(false);
        label("Saved " + new Date().toLocaleTimeString());
      } else throw Error("More edits pending. Save again.");
      return next;
    } catch (e: any) {
      label("Save failed · " + e.message);
      throw e;
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  useEffect(() => {
    if (dirty && a.title && !busy && !status.startsWith("Save failed")) {
      const t = setTimeout(() => run(save), 1400);
      return () => clearTimeout(t);
    }
  }, [a, dirty, busy]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        run(save);
      }
      if (
        e.key === "Escape" &&
        !(
          "showPopover" in HTMLElement.prototype &&
          document.querySelector(".help-pop:popover-open")
        )
      ) {
        pick(null);
        show("");
        draw(false);
      }
    };
    addEventListener("beforeunload", warn);
    addEventListener("keydown", key);
    return () => {
      removeEventListener("beforeunload", warn);
      removeEventListener("keydown", key);
    };
  });
  function transition(action: string, from?: number) {
    return run(async () => {
      if (action === "schedule" && !when)
        throw Error("Select a publication time");
      const instant =
        action === "schedule" ? new Date(when).toISOString() : undefined;
      if (
        !confirm(
          action +
            " · " +
            (action === "withdraw" ? live : a.path) +
            " · " +
            (["publish", "schedule"].includes(action)
              ? "Public"
              : "Editorial workflow") +
            " · " +
            (instant || "now") +
            "?",
        )
      )
        return;
      const p = await save();
      await api("posts/" + p.id + "/workflow", {
        version: p.version,
        action,
        when: instant,
        comment,
        from,
      });
      location.reload();
    });
  }
  const property = (key: keyof Article, title: string, type = "text") => (
    <Field
      label={title}
      value={a[key]}
      on={(value) => change({ [key]: value })}
      type={type}
    />
  );
  const themeField = (
    k: keyof Article["theme"],
    values?: readonly string[],
  ) => (
    <Field
      key={k}
      label={k}
      value={a.theme[k]}
      options={values}
      type={typeof a.theme[k] === "boolean" ? "checkbox" : "color"}
      on={(v) => change({ theme: { ...a.theme, [k]: v } })}
    />
  );
  const move = (i: number, j: number) => {
    const blocks = [...a.blocks];
    blocks.splice(j, 0, ...blocks.splice(i, 1));
    change({ blocks });
  };
  function patch(i: number, b: Partial<Block>) {
    change({ blocks: a.blocks.map((v, j) => (i === j ? { ...v, ...b } : v)) });
  }
  const duplicate = data.posts.some(
    (p: any) =>
      p.id !== post.id &&
      (p.data.seoTitle || p.data.title) === (a.seoTitle || a.title),
  );
  const broken = [...JSON.stringify(a.doc).matchAll(/"href":"(\/[^"]+)"/g)]
    .map((m) => m[1])
    .filter((p) => p !== "/" && !data.links.some((l: any) => l.path === p));
  const steps: Record<string, string[]> = {
    draft: ["submit", "archive"],
    changes: ["submit", "archive"],
    review: ["approve", "request"],
    approved: ["publish", "schedule"],
    scheduled: ["cancel", "schedule", "publish"],
    unpublished: ["submit", "archive"],
    archived: ["restore"],
  };
  return (
    <>
      <div className="row actions">
        <a href="/seo/posts/">← Posts</a>
        <span className="badge">
          {post.status} · v{post.version}
        </span>
        <small className="grow" role="status">
          {status}
        </small>
        <button
          className="inspector-toggle"
          aria-expanded={drawer}
          onClick={() => {
            toggle(false);
            draw(!drawer);
          }}
        >
          Settings
        </button>
        <button onClick={() => toggle(!focus)}>
          {focus ? "Inspector" : "Focus"}
        </button>
        <button disabled={busy} onClick={() => run(save)}>
          Save
        </button>
        <button
          disabled={busy}
          onClick={() =>
            run(async () => {
              const p = await save();
              show((await api("posts/" + p.id + "/preview", {})).url);
            })
          }
        >
          Preview
        </button>
        {post.live && (
          <>
            <a target="_blank" href={live}>
              View live
            </a>
            <button
              onClick={() =>
                run(async () => {
                  await navigator.clipboard.writeText(location.origin + live);
                  note("URL copied");
                })
              }
            >
              Copy URL
            </button>
          </>
        )}
        {(dirty ? ["submit"] : steps[post.status] || [])
          .filter((s) => publisher || s === "submit")
          .map((s) => (
            <button
              className={
                ["submit", "approve", "publish"].includes(s) ? "primary" : ""
              }
              key={s}
              disabled={busy}
              onClick={() => transition(s)}
            >
              {s}
            </button>
          ))}
        {publisher && post.live && (
          <button onClick={() => transition("withdraw")}>Unpublish</button>
        )}
      </div>
      <div className={"writer " + (focus ? "focus" : "")}>
        <section className="paper panel">
          <div className="field-title">
            <label htmlFor="article-title">Article title</label>
            <Help name="Article title" />
          </div>
          <div className="headline-field" data-title={a.title}>
            <textarea
              rows={1}
              id="article-title"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing)
                  e.preventDefault();
              }}
              className="title"
              placeholder="Article title"
              aria-label="Article title"
              value={a.title}
              onChange={(e) => {
                const title = e.target.value.replace(/[\r\n]+/g, " ");
                change({
                  title,
                  ...(!custom.current && slug(title)
                    ? { path: "/blog/" + slug(title) + "/" }
                    : {}),
                });
              }}
            />
          </div>
          {a.importedHtml !== undefined && (
            <Help name="Imported article HTML" />
          )}
          {a.importedHtml !== undefined && (
            <label className="stack">
              Imported article HTML
              <small>
                Keep the /wp-media/ image references. Use the preview to check
                your edits. Add new images and blocks below.
              </small>
              <textarea
                rows={20}
                spellCheck={false}
                value={a.importedHtml}
                onChange={(e) => change({ importedHtml: e.target.value })}
              />
            </label>
          )}
          <Editor
            doc={a.doc}
            change={(doc) => change({ doc })}
            choose={choose}
          />
          <h3>
            Story blocks <Help name="Story blocks" />
          </h3>
          {a.blocks.map((b, i) => (
            <section
              key={i}
              className="panel stack"
              draggable
              onDragStart={() => (drag.current = i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => move(drag.current, i)}
            >
              <div className="row">
                <b>
                  {b.kind} <Help name={b.kind} />
                </b>
                <button disabled={!i} onClick={() => move(i, i - 1)}>
                  ↑
                </button>
                <button
                  disabled={i === a.blocks.length - 1}
                  onClick={() => move(i, i + 1)}
                >
                  ↓
                </button>
                <button onClick={() => change({ blocks: [...a.blocks, b] })}>
                  Duplicate
                </button>
                <button
                  onClick={() =>
                    change({ blocks: a.blocks.filter((_, j) => i !== j) })
                  }
                >
                  Delete
                </button>
              </div>
              <Field
                label="Label or alt text"
                value={b.label}
                on={(label) => patch(i, { label })}
              />
              <Field
                label="Caption or body"
                type="textarea"
                value={b.detail}
                on={(detail) => patch(i, { detail })}
              />
              {["Related", "Button", "CTA", "YouTube"].includes(b.kind) && (
                <Field
                  label="URL"
                  value={b.url}
                  on={(url) => patch(i, { url })}
                />
              )}
              {["Image", "Gallery", "Video"].includes(b.kind) && (
                <>
                  <button
                    onClick={() =>
                      choose((m) =>
                        patch(i, {
                          ids: b.kind === "Gallery" ? [...b.ids, m.id] : [m.id],
                        }),
                      )
                    }
                  >
                    Choose media · {b.ids.length}
                  </button>
                  {b.kind === "Video" && b.ids[0] && (
                    <button
                      onClick={() =>
                        choose((m) => patch(i, { ids: [b.ids[0], m.id] }))
                      }
                    >
                      Choose poster
                    </button>
                  )}
                  <Field
                    label="Width %"
                    value={b.width}
                    type="number"
                    on={(v) => patch(i, { width: +v })}
                  />
                  <Field
                    label="Focal point"
                    type="range"
                    value={b.focus}
                    on={(v) => patch(i, { focus: +v })}
                  />
                  <Field
                    type="checkbox"
                    label="Decorative"
                    value={b.decorative}
                    on={(decorative) => patch(i, { decorative })}
                  />
                </>
              )}
            </section>
          ))}
          <div className="row">
            {moduleBlock.shape.kind.options.map((kind) => (
              <button
                key={kind}
                onClick={() =>
                  change({ blocks: [...a.blocks, moduleBlock.parse({ kind })] })
                }
              >
                + {kind}
              </button>
            ))}
          </div>
        </section>
        {!focus && (
          <aside
            className={"inspector panel stack" + (drawer ? " drawer" : "")}
          >
            <div className="row">
              <button className="inspector-toggle" onClick={() => draw(false)}>
                Close
              </button>
              {["Document", "Theme", "SEO", "History"].map((t) => (
                <button
                  key={t}
                  aria-pressed={t === tab}
                  onClick={() => {
                    open(t);
                    if (t === "History" && post.id)
                      run(async () =>
                        revisions(await api("posts/" + post.id + "/history")),
                      );
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="field-title">
              <strong>{tab}</strong>
              <Help name={tab} />
            </div>
            {tab === "Document" && (
              <>
                <Field
                  label="Public path"
                  value={a.path}
                  on={(path) => {
                    custom.current = true;
                    change({ path });
                  }}
                />
                <small>{location.origin + a.path}</small>
                {publisher &&
                  data.links
                    .filter(
                      (l: any) => l.kind === "redirect" && l.post === post.id,
                    )
                    .map((l: any) => (
                      <button
                        key={l.path}
                        onClick={() => {
                          custom.current = true;
                          change({ path: l.path });
                        }}
                      >
                        Reuse previous URL {l.path}
                      </button>
                    ))}
                {property("excerpt", "Archive excerpt", "textarea")}
                {property("author", "Author")}
                {property("category", "Category")}
                {a.additionalCategories && (
                  <Field
                    label="Additional categories"
                    value={a.additionalCategories.join(",")}
                    on={(v) => change({ additionalCategories: v.split(",") })}
                  />
                )}
                <Field
                  label="Display date"
                  type="date"
                  value={a.displayDate}
                  on={(v) => change({ displayDate: v || undefined })}
                />
                <Field
                  label="Tags, comma separated"
                  value={a.tags.join(",")}
                  on={(s) => change({ tags: s.split(",") })}
                />
                <div className="field-title">
                  Featured image <Help name="Featured image" />
                </div>
                {a.cover && (
                  <img
                    className="inspector-image"
                    alt="Selected article cover"
                    src={"/api/v1/media/" + a.cover}
                  />
                )}
                <button onClick={() => choose((m) => change({ cover: m.id }))}>
                  {a.cover ? "Replace cover" : "Choose cover"}
                </button>
                {a.cover && (
                  <button onClick={() => change({ cover: "" })}>
                    Remove cover
                  </button>
                )}
                {property(
                  "featured",
                  "Latest Updates (requires cover)",
                  "checkbox",
                )}
                {publisher && (
                  <>
                    <Field
                      label={
                        "Schedule · " +
                        Intl.DateTimeFormat().resolvedOptions().timeZone
                      }
                      type="datetime-local"
                      value={when}
                      on={time}
                    />
                    {!!when && (
                      <small>
                        {new Date(when).toLocaleString("en-GB", {
                          timeZone: data.timezone,
                        })}{" "}
                        {data.timezone} · {new Date(when).toUTCString()}
                      </small>
                    )}
                    <Field
                      label="Review feedback"
                      type="textarea"
                      value={comment}
                      on={feedback}
                    />
                  </>
                )}
                {post.id && (
                  <button onClick={() => transition("revoke")}>
                    Revoke previews
                  </button>
                )}
              </>
            )}
            {tab === "Theme" && (
              <>
                {themeField("template", templates)}
                {themeField("accent")}
                {themeField("highlight")}
                {themeField("type", ["Sans", "Serif", "Mono"])}
                {themeField("coverStyle", ["Wide", "Inset", "Hidden"])}
                {themeField("spacing", ["Compact", "Regular", "Spacious"])}
                {themeField("cta", ["Top", "Bottom", "Hidden"])}
                {(["date", "byline", "sidebar", "related"] as const).map((k) =>
                  themeField(k),
                )}
                <button
                  onClick={() =>
                    run(async () => {
                      const name = prompt("Preset name");
                      if (name) {
                        await api("terms", {
                          kind: "template",
                          name,
                          theme: a.theme,
                        });
                        note("Preset saved");
                      }
                    })
                  }
                >
                  Save preset
                </button>
                {data.terms
                  .filter((t: any) => t.theme)
                  .map((t: any) => (
                    <button
                      key={t.id}
                      onClick={() => change({ theme: t.theme })}
                    >
                      {t.name} v{t.version}
                    </button>
                  ))}
              </>
            )}
            {tab === "SEO" && (
              <>
                {property("topic", "Primary topic")}
                <Field
                  label="Secondary keywords"
                  value={a.secondaryKeywords?.join(",") || ""}
                  on={(v) =>
                    change({ secondaryKeywords: v ? v.split(",") : [] })
                  }
                />
                {property("seoTitle", "Search title")}
                {property("description", "Search description", "textarea")}
                {property("canonical", "Canonical path")}
                {property("noindex", "Hide from search", "checkbox")}
                {property("nofollow", "Nofollow", "checkbox")}
                <section className="snippet">
                  <b>{a.seoTitle || a.title}</b>
                  <small>{location.origin + a.path}</small>
                  {publisher &&
                    data.links
                      .filter(
                        (l: any) => l.kind === "redirect" && l.post === post.id,
                      )
                      .map((l: any) => (
                        <button
                          key={l.path}
                          onClick={() => {
                            custom.current = true;
                            change({ path: l.path });
                          }}
                        >
                          Reuse previous URL {l.path}
                        </button>
                      ))}
                  {a.description || a.excerpt}
                </section>
                {property("socialTitle", "Social title")}
                {property(
                  "socialDescription",
                  "Social description",
                  "textarea",
                )}
                <div className="field-title">
                  Sharing <Help name="Social image" />
                </div>
                <button
                  onClick={() => choose((m) => change({ socialImage: m.id }))}
                >
                  {a.socialImage
                    ? "Replace social image"
                    : "Choose social image"}
                </button>
                {(a.socialImage || a.cover) && (
                  <img
                    className="inspector-image"
                    alt="Social sharing preview"
                    src={"/api/v1/media/" + (a.socialImage || a.cover)}
                  />
                )}
                <b>{a.socialTitle || a.title}</b>
                <p>{a.socialDescription || a.description || a.excerpt}</p>
                <h3>
                  Link suggestions <Help name="Link suggestions" />
                </h3>
                {data.links
                  .filter(
                    (l: any) =>
                      l.path.includes(slug(a.topic)) && l.path !== a.path,
                  )
                  .slice(0, 4)
                  .map((l: any) => (
                    <button
                      key={l.path}
                      onClick={() => navigator.clipboard.writeText(l.path)}
                    >
                      {l.path}
                    </button>
                  ))}
              </>
            )}
            {tab === "History" && (
              <>
                {!history && <p>Save a revision to see history.</p>}
                {history?.comments.map((c: any) => (
                  <p key={c.created}>
                    v{c.version} · {c.comment}
                  </p>
                ))}
                {history?.revisions.map((r: any) => (
                  <details key={r.version}>
                    <summary>
                      v{r.version} · {date(r.created)}
                    </summary>
                    {Object.keys(r.data)
                      .filter(
                        (k) =>
                          JSON.stringify(r.data[k]) !==
                          JSON.stringify((a as any)[k]),
                      )
                      .map((k) => (
                        <p key={k}>
                          <b>{k}</b> {JSON.stringify(r.data[k])}
                        </p>
                      ))}
                    {publisher && (
                      <button onClick={() => transition("restore", r.version)}>
                        Restore as draft
                      </button>
                    )}
                  </details>
                ))}
              </>
            )}
            <hr />
            <strong>
              Preflight <Help name="Preflight" />
            </strong>
            {[...checks.errors, ...broken.map((s) => "Check link " + s)].map(
              (s, i) => (
                <span className="danger" key={i}>
                  {s}
                </span>
              ),
            )}
            {!duplicate &&
              !broken.length &&
              !checks.errors.length &&
              !checks.tips.length && <small>All current checks passed.</small>}
            {duplicate && <span>Duplicate search title</span>}
            {checks.tips.map((s) => (
              <small key={s}>{s}</small>
            ))}
          </aside>
        )}
      </div>
      {picker && (
        <div className="overlay" role="dialog">
          <button onClick={() => pick(null)}>Close library</button>
          <Media
            pick={(m) => {
              picker(m);
              pick(null);
            }}
          />
        </div>
      )}
      {preview && (
        <div className="overlay" role="dialog">
          <div className="row">
            {["390px", "768px", "100%"].map((v, i) => (
              <button key={v} onClick={() => size(v)}>
                {["Phone", "Tablet", "Desktop"][i]}
              </button>
            ))}
            <Help name="Preview" />
            <button onClick={() => show("")}>Close preview</button>
          </div>
          <iframe title="Article preview" style={{ width }} src={preview} />
        </div>
      )}
    </>
  );
}
