import { Help } from "./Help";
import { useState, useEffect } from "react";
import {
  api,
  Field,
  Loading,
  note,
  page,
  params,
  run,
  setParam,
  useData,
  date,
} from "./shared";
import { GuideSettings } from "./GuideSettings";
const protectedKey =
  /^(companyPhoto|shortBrand|homeUrl|id|slug|index|previewType|icon|iconName|video|image|logoUrl|src|screen|screenshotUrl|original|videoUrl|hero|illustration|directoryImage|heroScreen|variant|type|key|color|gradient|className|brandColor|rating)$/i;
const destinations: Record<string, string> = {
  SERVICES_INDEX: "/services/",
  SERVICE_PAGES: "/services/",
  SOLUTIONS_INDEX: "/solutions/",
  SOLUTION_PAGES: "/solutions/",
  COMPANY_PAGES: "/about-us/",
  PUBLIC_PAGES: "/contact/",
  projectTours: "/portfolios/custom-dialer-theme-1/",
  anniversary: "/about-us/",
  partner: "/about-us/",
  jobs: "/career/",
  careerIntro: "/career/",
  teamGroups: "/our-team/",
  clientReviews: "/client-reviews/",
  products: "/pricing/",
  faqGroups: "/faq/",
  cultureEvents: "/our-culture/",
  portfolioSections: "/portfolios/",
  story: "/about-us/",
  serviceContent: "/services/call-center-dialer/",
  serviceMedia: "/services/call-center-dialer/",
  solutionMedia: "/solutions/browser-based-mobile-dialer/",
  solutionContent: "/solutions/voip-development/",
};
function title(s: string) {
  if (s === "websiteGuide") return "Website Guide";
  return s.startsWith("seo:")
    ? "SEO · " + s.slice(4)
    : s
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replaceAll("_", " ")
        .toLowerCase();
}
function explain(collection: string, field?: string) {
  const label = title(collection);
  if (collection.startsWith("seo:")) {
    const target = collection.slice(4);
    if (field === "noindex")
      return (
        "Enable this to ask search engines to omit " +
        target +
        " from results and remove it from the sitemap."
      );
    if (field === "description")
      return (
        "Summarize the content at " +
        target +
        " in a sentence for the page metadata and possible search snippet."
      );
    if (field === "title")
      return (
        "Name the page and its primary subject for the browser tab and search result at " +
        target +
        "."
      );
    return (
      "Set the search appearance of " +
      target +
      ". Save and inspect the preview title and metadata before publishing."
    );
  }
  if (collection === "socialProfiles")
    return "Use the official HTTPS profile for each network. Leave a URL blank to omit it from the footer.";
  if (collection === "languages")
    return "Select the languages offered in the header. English remains available. Check each translation in the language switcher.";
  if (collection === "websiteGuide" || (collection === "settings" && field))
    return undefined;
  const place = /NAV$/.test(collection)
    ? "the site navigation"
    : collection.startsWith("FOOTER")
      ? "the site footer"
      : collection === "settings"
        ? "reporting, retention and metadata defaults"
        : collection === "SITE_META"
          ? "shared site identity and contact details"
          : destinations[collection]
            ? "pages such as " + destinations[collection]
            : "the homepage";
  if (!field)
    return (
      "This collection controls " +
      label +
      " on " +
      place +
      ". Expand an item, save the draft and check its preview before publishing."
    );
  const action = /href|url|link/i.test(field)
    ? "Use an approved destination and test the link"
    : /title|label|headline/i.test(field)
      ? "Keep the visible wording short and check line breaks"
      : /description|body|text/i.test(field)
        ? "Write clear supporting copy and check its length"
        : "Review this value with its surrounding item";
  return (
    action +
    " in " +
    label +
    ". Save a draft to preview its effect on " +
    place +
    "."
  );
}
function Fields({
  value,
  on,
  name,
  level = 0,
  collection = name,
}: {
  value: any;
  on: (v: any) => void;
  name: string;
  level?: number;
  collection?: string;
}) {
  if (value === null) return null;
  if (typeof value !== "object") {
    if (
      protectedKey.test(name) ||
      (typeof value === "string" &&
        /^\/(?:images|videos|documents)\//.test(value)) ||
      (typeof value === "number" && !["retentionDays", "start"].includes(name))
    )
      return (
        <small>
          {title(name)} · {String(value)}
        </small>
      );
    return (
      <Field
        label={title(name)}
        detail={explain(collection, name)}
        type={
          typeof value === "boolean"
            ? "checkbox"
            : typeof value === "number"
              ? "number"
              : value.length > 80
                ? "textarea"
                : "text"
        }
        value={value}
        on={(v) => on(typeof value === "number" ? Number(v) : v)}
      />
    );
  }
  const list = Array.isArray(value);
  const order =
    level === 0 &&
    [
      "HERO_SLIDES",
      "LATEST_UPDATES",
      "TECHNOLOGIES",
      "INDUSTRIES",
      "TESTIMONIALS",
    ].includes(name);
  const move = (i: number, j: number) => {
    const copy = [...value];
    const [item] = copy.splice(i, 1);
    if (j >= 0) copy.splice(j, 0, item);
    on(copy);
  };
  return (
    <div className="stack">
      {Object.entries(value).map(([key, v]: [string, any]) => {
        const child = (
          <Fields
            level={level + 1}
            collection={collection}
            value={v}
            name={key}
            on={(next) =>
              on(
                list
                  ? value.map((item: any, i: number) =>
                      +key === i ? next : item,
                    )
                  : { ...value, [key]: next },
              )
            }
          />
        );
        return v && typeof v === "object" ? (
          <details key={key} className="branch">
            <summary>
              {list
                ? Number(key) +
                  1 +
                  ". " +
                  (v.title ||
                    v.name ||
                    v.label ||
                    v.headline ||
                    v.project ||
                    v.shortLabel ||
                    (typeof v[0] === "string" && v[0]) ||
                    "Item")
                : title(key)}
              <Help
                name={
                  list
                    ? title(collection) + " item " + (Number(key) + 1)
                    : title(key)
                }
                detail={explain(collection, key)}
              />
            </summary>
            {order && (
              <div className="row">
                <button disabled={!+key} onClick={() => move(+key, +key - 1)}>
                  Move up
                </button>
                <button
                  disabled={+key === value.length - 1}
                  onClick={() => move(+key, +key + 1)}
                >
                  Move down
                </button>
                {value.length > 1 && (
                  <button
                    onClick={() => {
                      if (
                        confirm(
                          "Hide this item in the draft? Restore a previous revision to recover it.",
                        )
                      )
                        move(+key, -1);
                    }}
                  >
                    Hide
                  </button>
                )}
              </div>
            )}
            {child}
          </details>
        ) : (
          <div key={key}>{child}</div>
        );
      })}
    </div>
  );
}
function Form({ name, refresh }: { name: string; refresh: () => void }) {
  const { data, error, reload } = useData(
    "admin/section?name=" + encodeURIComponent(name),
  );
  const [draft, edit] = useState<any>(),
    [busy, wait] = useState(false),
    [path, preview] = useState(
      name.startsWith("seo:") ? name.slice(4) : destinations[name] || "/",
    );
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (draft !== undefined) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [draft]);
  if (!data) return <Loading error={error} />;
  const { section: s, history } = data;
  const act = (action: string, from?: number) =>
    run(async () => {
      if (action !== "save" && !confirm(action + " " + title(name) + "?"))
        return;
      wait(true);
      try {
        await api("admin/section", {
          name,
          version: s.version,
          action,
          data: draft ?? s.data,
          from,
        });
        edit(undefined);
        refresh();
        reload();
        note(action === "publish" ? "Published" : "Draft saved");
      } finally {
        wait(false);
      }
    });
  return (
    <div className="panel stack">
      <h2>
        {title(name)} <Help name={title(name)} detail={explain(name)} />
      </h2>
      <small>
        Live v{s.live} · Draft v{s.version} ·{" "}
        {draft === undefined ? "Saved" : "Unsaved changes"}
      </small>
      <div className="row section-actions">
        <button
          disabled={busy || draft === undefined}
          onClick={() => act("save")}
        >
          Save draft
        </button>
        <button
          className="primary"
          disabled={busy || draft !== undefined || s.live === s.version}
          onClick={() => act("publish")}
        >
          Publish
        </button>
        <details>
          <summary>
            History <Help name="History" />
          </summary>
          {history.map((h: any) => (
            <button
              key={h.version}
              disabled={busy || draft !== undefined}
              onClick={() => act("restore", h.version)}
            >
              Restore v{h.version} · {date(h.created)}
            </button>
          ))}
        </details>
      </div>
      {name === "websiteGuide" ? (
        <GuideSettings value={draft ?? s.data} edit={edit} />
      ) : (
        <div className="row">
          <Field label="Preview page path" value={path} on={preview} />
          {/^\/(?:[a-z0-9-]+\/)*$/.test(path) && draft === undefined && (
            <a
              href={path + "?sectionPreview=" + encodeURIComponent(name)}
              target="_blank"
              rel="noreferrer"
            >
              Preview saved draft ↗
            </a>
          )}
        </div>
      )}
      {name === "socialProfiles" && (
        <p>
          Enter official HTTPS profile URLs. Leave an entry blank to hide it
          from the footer.
        </p>
      )}
      {name === "languages" && (
        <p>
          English is always available. Choose the other languages to show in the
          header.
        </p>
      )}
      {name !== "websiteGuide" && (
        <Fields value={draft ?? s.data} name={name} on={edit} />
      )}
    </div>
  );
}
export default function Pages() {
  const { data, error, reload } = useData("admin/sections");
  const [q, search] = useState(params.get("q") || "");
  if (!data) return <Loading error={error} />;
  const settings = page === "settings";
  const items = data
    .filter(
      (s: any) =>
        !["companyPhoto", "aboutPhotos", "careerPhotos", "originals"].includes(
          s.name,
        ),
    )
    .filter(
      (s: any) =>
        [
          "SITE_META",
          "socialProfiles",
          "languages",
          "settings",
          "websiteGuide",
          "FOOTER_LEGAL_LINKS",
          "homepageTranslations",
          "SERVICES_NAV",
          "SOLUTIONS_NAV",
          "COMPANY_NAV",
        ].includes(s.name) === settings,
    );
  const selected =
    items.find((s: any) => s.name === params.get("section")) ||
    items.find(
      (s: any) => s.name === (settings ? "settings" : "HERO_SLIDES"),
    ) ||
    items[0];
  return (
    <div className="sections">
      <section className="panel stack">
        <Field
          label="Filter collections"
          value={q}
          on={(v) => {
            search(v);
            setParam("q", v);
          }}
        />
        <nav>
          {items
            .filter((s: any) =>
              title(s.name).toLowerCase().includes(q.toLowerCase()),
            )
            .map((s: any) => (
              <a
                key={s.name}
                aria-current={s === selected ? "page" : undefined}
                href={
                  "?section=" +
                  encodeURIComponent(s.name) +
                  "&q=" +
                  encodeURIComponent(q)
                }
              >
                {title(s.name)} {s.version !== s.live && "•"}
              </a>
            ))}
        </nav>
      </section>
      <Form name={selected.name} refresh={reload} />
    </div>
  );
}
