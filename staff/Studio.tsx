import { Help } from "./Help";
import { lazy, useState } from "react";
import {
  api,
  Field,
  Loading,
  page,
  params,
  run,
  setParam,
  Table,
  useData,
  date,
} from "./shared";
import { templates, theme, preflight } from "../server/contract";
import Media from "./Media";
const Write = lazy(() => import("./Write"));
const menus: Record<string, string> = {
  authors: "author",
  categories: "category",
  tags: "tag",
  templates: "template",
};
export const statuses = [
  "draft",
  "review",
  "changes",
  "approved",
  "scheduled",
  "published",
  "unpublished",
  "archived",
];
function Directory({ data, reload }: { data: any; reload: () => void }) {
  const kind = menus[page],
    [name, setName] = useState(""),
    [base, choose] = useState<string>(templates[0]),
    [q, find] = useState("");
  const items = data.terms.filter(
    (t: any) =>
      t.kind === kind && t.name.toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <>
      <div className="row panel">
        <Field label={"New " + kind} value={name} on={setName} />
        {kind === "template" && (
          <Field
            label="Starting layout"
            value={base}
            options={templates}
            on={choose}
          />
        )}
        <button
          className="primary"
          onClick={() =>
            run(async () => {
              await api("terms", {
                kind,
                name,
                ...(kind === "template"
                  ? { theme: theme.parse({ template: base }) }
                  : {}),
              });
              setName("");
              reload();
            })
          }
        >
          Save
        </button>
        <Field label="Find" value={q} on={find} />
      </div>
      {kind === "template" && (
        <div className="cards">
          {templates.map((t, i) => (
            <a
              key={t}
              className={"panel preset p" + i}
              href={"/seo/write/?layout=" + encodeURIComponent(t)}
            >
              <small>LAYOUT 0{i + 1}</small>
              <h2>{t}</h2>
              <span>Write with this layout →</span>
            </a>
          ))}
        </div>
      )}
      <Table
        headers={["Name", "Version", "Usage"]}
        rows={items.map((t: any) => [
          t.name,
          t.version,
          kind === "template" ? (
            <div className="row">
              <a href={"/seo/write/?preset=" + t.id}>Use preset</a>
              <button
                onClick={() =>
                  run(async () => {
                    await api("terms", {
                      kind,
                      name: t.name + " copy",
                      theme: t.theme,
                    });
                    reload();
                  })
                }
              >
                Duplicate
              </button>
            </div>
          ) : (
            data.posts.filter((p: any) =>
              kind === "tag"
                ? p.data.tags.includes(t.name)
                : p.data[kind] === t.name ||
                  (kind === "category" &&
                    p.data.additionalCategories?.includes(t.name)),
            ).length + " posts"
          ),
        ])}
      />
    </>
  );
}
export default function Studio({ user }: { user: any }) {
  if (page === "media")
    return (
      <>
        <h1>
          Media library <Help name="Media library" />
        </h1>
        <Media />
      </>
    );
  return <Articles user={user} />;
}

function Articles({ user }: { user: any }) {
  const endpoint = page === "write" ? "posts?view=write&id=" + encodeURIComponent(params.get("id") || "")
    : page === "checks" ? "posts" : "posts?view=summary";
  const { data, error, reload } = useData(endpoint);
  const [filters, set] = useState(Object.fromEntries(params)),
    [selected, select] = useState<string[]>([]);
  if (!data) return <Loading error={error} />;
  const publisher = user.role !== "editor",
    posts: any[] = data.posts;
  if (page === "write")
    return (
      <Write
        user={user}
        data={data}
        initial={posts.find((p) => p.id === params.get("id"))}
      />
    );
  if (menus[page])
    return (
      <>
        <h1>
          {page} <Help name={page} />
        </h1>
        <Directory data={data} reload={reload} />
      </>
    );
  const change = (k: string) => (value: string) => {
    set({ ...filters, [k]: value });
    setParam(k, value);
  };
  const items = posts
    .filter(
      (p) =>
        (!filters.q ||
          [p.data.title, p.data.path, p.data.excerpt]
            .join(" ")
            .toLowerCase()
            .includes(filters.q.toLowerCase())) &&
        (!filters.status || p.status === filters.status) &&
        (!filters.author || filters.author === p.data.author) &&
        (!filters.category ||
          filters.category === p.data.category ||
          p.data.additionalCategories?.includes(filters.category)) &&
        (!filters.date || p.updated.startsWith(filters.date)),
    )
    .sort((a, b) =>
      filters.sort === "Title"
        ? a.data.title.localeCompare(b.data.title)
        : filters.sort === "Oldest"
          ? a.updated.localeCompare(b.updated)
          : b.updated.localeCompare(a.updated),
    );
  const edit = (p: any) => (
    <a href={"/seo/write/?id=" + p.id}>{p.data.title || "Untitled draft"}</a>
  );
  const action = (p: any, task: string) =>
    run(async () => {
      if (task === "Duplicate" || task === "Quick edit") {
        const current = await api("posts?view=detail&id=" + p.id);
        if (current.version !== p.version) throw Error("Record changed. Reload.");
        p = current;
      }
      if (task === "Duplicate")
        await api("posts", {
          version: 0,
          data: {
            ...p.data,
            title: p.data.title + " copy",
            path: "/blog/copy-" + crypto.randomUUID() + "/",
          },
        });
      if (task === "Quick edit") {
        const title = prompt("Article title", p.data.title);
        if (title)
          await api("posts", {
            id: p.id,
            version: p.version,
            data: { ...p.data, title },
          });
      }
      if (task === "Restore")
        await api("posts/" + p.id + "/workflow", {
          version: p.version,
          action: "restore",
        });
      reload();
    });
  const bulk = (action: string) =>
    run(async () => {
      if (!confirm(action + " " + selected.length + " posts?")) return;
      try {
        for (const p of items.filter((p) => selected.includes(p.id)))
          await api("posts/" + p.id + "/workflow", {
            action,
            version: p.version,
          });
      } finally {
        select([]);
        reload();
      }
    });
  const heading =
    (
      {
        overview: "Editorial overview",
        checks: "SEO checks",
        urls: "URL history",
      } as Record<string, string>
    )[page] || page;
  return (
    <>
      <div className="row">
        <h1 className="grow">
          {heading} <Help name={heading} />
        </h1>
        <a className="primary" href="/seo/write/">
          + New post
        </a>
      </div>
      {page === "overview" && data.wordpress?.length > 0 && (
        <details className="panel">
          <summary>
            WordPress migration · {data.wordpress.length} articles need review{" "}
            <Help name="WordPress migration" />
          </summary>
          <p>
            These source records are held outside the published archive. Resolve
            the reported issues before resuming the import.
          </p>
          {data.wordpress.map((row: any) => (
            <details key={row.wp_id}>
              <summary>
                #{row.wp_id} · {row.path}
              </summary>
              {row.issues.map((issue: string, i: number) => (
                <p key={i} style={{ overflowWrap: "anywhere" }}>
                  {issue}
                </p>
              ))}
            </details>
          ))}
        </details>
      )}
      {page === "overview" && (
        <div className="cards">
          {["draft", "review", "scheduled", "published"].map((status) => (
            <a
              key={status}
              className="panel metric"
              href={"/seo/posts/?status=" + status}
            >
              <small>{status}</small>
              <strong>
                {
                  posts.filter((p) =>
                    status === "published" ? p.live : p.status === status,
                  ).length
                }
              </strong>
            </a>
          ))}
        </div>
      )}
      <div className="row">
        <Field label="Search" value={filters.q} on={change("q")} />
        {page !== "urls" && (
          <>
            <Field
              label="Status"
              options={["", ...statuses]}
              value={filters.status}
              on={change("status")}
            />
            {["author", "category"].map((k) => (
              <Field
                key={k}
                label={k}
                value={filters[k]}
                options={[
                  "",
                  ...new Set<string>(
                    posts
                      .flatMap((p) =>
                        k === "category"
                          ? [
                              p.data.category,
                              ...(p.data.additionalCategories ?? []),
                            ]
                          : [p.data.author],
                      )
                      .filter(Boolean),
                  ),
                ]}
                on={change(k)}
              />
            ))}
            <Field
              label="Updated (UTC)"
              type="date"
              value={filters.date}
              on={change("date")}
            />
            <Field
              label="Sort"
              options={["Newest", "Oldest", "Title"]}
              value={filters.sort || "Newest"}
              on={change("sort")}
            />
          </>
        )}
      </div>
      {page === "urls" ? (
        <Table
          headers={["Previous URL", "Live destination", "Article"]}
          rows={data.links
            .filter(
              (l: any) =>
                l.kind === "redirect" && l.path.includes(filters.q || ""),
            )
            .map((l: any) => {
              const p = posts.find((p) => p.id === l.post);
              return [
                l.path,
                l.destination || (p?.live ? p.public_path : "Withdrawn"),
                p ? edit(p) : "Site redirect",
              ];
            })}
        />
      ) : page === "calendar" ? (
        <>
          <p>
            Publishing times in{" "}
            {Intl.DateTimeFormat().resolvedOptions().timeZone}
          </p>
          <Table
            headers={["Scheduled", "Post", "Revision"]}
            rows={items
              .filter((p) => p.due)
              .sort((a, b) => a.due.localeCompare(b.due))
              .map((p) => [date(p.due), edit(p), p.scheduled])}
          />
        </>
      ) : page === "checks" ? (
        <Table
          headers={["Post", "Required", "Suggestions"]}
          rows={items.map((p) => {
            const checks = preflight(p.data);
            return [
              edit(p),
              checks.errors.join(" · ") || "Clear",
              checks.tips.join(" · ") || "Clear",
            ];
          })}
        />
      ) : (
        <>
          {selected.length > 0 && (
            <div className="row">
              <button onClick={() => bulk("submit")}>Submit selected</button>
              {publisher && (
                <button onClick={() => bulk("archive")}>Trash selected</button>
              )}
            </div>
          )}
          <Table
            headers={["Select", "Post", "Status", "Updated", "Actions"]}
            rows={items.map((p) => [
              <input
                aria-label={"Select " + p.data.title}
                type="checkbox"
                checked={selected.includes(p.id)}
                onChange={(e) =>
                  select(
                    e.target.checked
                      ? [...selected, p.id]
                      : selected.filter((id) => id !== p.id),
                  )
                }
              />,
              <>
                {edit(p)}
                <small>{p.data.path}</small>
              </>,
              <span className="badge">
                {p.status}
                {p.live && p.version !== p.live ? " · live v" + p.live : ""}
              </span>,
              date(p.updated),
              <div className="row">
                {(p.status === "archived"
                  ? publisher
                    ? ["Restore"]
                    : []
                  : ["Duplicate", "Quick edit"]
                ).map((task) => (
                  <button key={task} onClick={() => action(p, task)}>
                    {task}
                  </button>
                ))}
              </div>,
            ])}
          />
        </>
      )}
    </>
  );
}
