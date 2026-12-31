import { Help } from "./Help";
import { useState } from "react";
import {
  api,
  Field,
  Loading,
  note,
  page,
  params,
  run,
  setParam,
  Table,
  useData,
  date,
  csv,
} from "./shared";
import Media from "./Media";
import Pages from "./Pages";
import { roles } from "../server/contract";
const label: Record<string, string> = {
  overview: "Site overview",
  analytics: "Traffic analytics",
  pages: "Pages and sections",
  settings: "Site settings",
  inquiries: "Inquiry inbox",
  applications: "Career applications",
  staff: "Staff access",
  operations: "Operations",
  audit: "Activity log",
  media: "Media library",
};
const statuses = [
  "received",
  "assigned",
  "in progress",
  "resolved",
  "archived",
];
function useFilter(k: string, initial = "") {
  const [value, set] = useState(params.get(k) || initial);
  return [
    value,
    (v: string) => {
      set(v);
      setParam(k, v);
    },
  ] as const;
}
function useLedger(path: string) {
  const [q, search] = useFilter("q"), [index, change] = useFilter("pg", "1");
  const pg = String(Math.min(10000000, Math.max(1, parseInt(index) || 1)));
  const query = new URLSearchParams({q, pg, zone: Intl.DateTimeFormat().resolvedOptions().timeZone});
  const state = useData(path + (path.includes("?") ? "&" : "?") + query);
  return { ...state, q, search, index: pg, change };
}
function Ledger({
  headers,
  rows,
  name,
  allow = false,
  remote,
  exportRows,
}: {
  headers: string[];
  rows: any[][];
  name: string;
  allow?: boolean;
  remote?: ReturnType<typeof useLedger>;
  exportRows?: () => Promise<any[][]>;
}) {
  const [localQ, localSearch] = useFilter("q"),
    [localIndex, localChange] = useFilter("pg", "1");
  const { q, search, index, change } = remote ?? {
    q: localQ, search: localSearch, index: localIndex, change: localChange,
  };
  const matches = remote ? rows : rows.filter((row) =>
    row
      .filter((v) => typeof v !== "object")
      .join(" ")
      .toLowerCase()
      .includes(q.toLowerCase()),
  );
  const total = remote?.data?.total ?? matches.length;
  const max = Math.max(1, Math.ceil(total / 20)),
    i = Math.min(max, Math.max(1, parseInt(index) || 1));
  return (
    <>
      <div className="row">
        <Field
          label={"Search " + name}
          value={q}
          on={(v) => {
            search(v);
            change("1");
          }}
        />
        <span className="grow">{total} records</span>
        {allow && (
          <button
            disabled={!matches.length}
            onClick={() => run(async () => {
              if (!confirm("Download the filtered records?")) return;
              const values = exportRows ? await exportRows() : matches;
              csv(name, [headers, ...values.map(row =>
                row.map(v => typeof v === "object" ? "" : v))]);
            })}
          >
            Export CSV
          </button>
        )}
      </div>
      {remote?.error && <p role="alert">{remote.error}</p>}
      <Table headers={headers} rows={remote ? matches : matches.slice((i - 1) * 20, i * 20)} />
      <div className="row">
        <button disabled={i === 1} onClick={() => change(String(i - 1))}>
          Previous
        </button>{" "}
        {i} / {max}{" "}
        <button disabled={i === max} onClick={() => change(String(i + 1))}>
          Next
        </button>
      </div>
    </>
  );
}
function Traffic() {
  const [range, period] = useFilter("days", "7"),
    [start, setStart] = useFilter("start"),
    [end, setEnd] = useFilter("end"),
    [path, filter] = useFilter("path"),
    [q, search] = useFilter("q");
  const {
    data: d,
    error,
    reload,
  } = useData(
    "admin/analytics?" +
      new URLSearchParams({
        ...(range === "Custom" && start && end
          ? { start, end }
          : { days: range === "Custom" ? "7" : range }),
        path,
      }),
  );
  const fields: Record<string, string> = {
    views: "Pageviews",
    sessions: "Sessions",
    visitors: "Estimated visitors",
    demos: "Demo clicks",
    whatsapp: "WhatsApp clicks",
    brochures: "Brochure clicks",
    inquiries: "Direct inquiries",
    applications: "Applications",
  };
  const filtered = (items: any[]) =>
    items.filter((r) => r.label?.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="row">
        <Field
          label="Period in days"
          value={range}
          on={period}
          options={["1", "7", "30", "90", "Custom"]}
        />
        {range === "Custom" && (
          <>
            <Field label="From" type="date" value={start} on={setStart} />
            <Field label="Through" type="date" value={end} on={setEnd} />
          </>
        )}
        <Field label="Find page or source" value={q} on={search} />
        <button onClick={reload}>Refresh</button>
        {path && <button onClick={() => filter("")}>Clear {path}</button>}
      </div>
      {error || !d ? (
        <Loading error={error} />
      ) : (
        <>
          <small>
            {d.zone} ·{" "}
            {new Date(d.first).toLocaleDateString("en-GB", {
              timeZone: d.zone,
            })}{" "}
            through{" "}
            {new Date(+new Date(d.last) - 1).toLocaleDateString("en-GB", {
              timeZone: d.zone,
            })}{" "}
            · Updated {date(d.now)} · {d.active} active sessions in the last
            five minutes
          </small>
          {!d.current.views && (
            <h3>
              No data yet <Help name="No data yet" />
            </h3>
          )}
          <div className="cards">
            {Object.entries(fields).map(([k, v]) => (
              <div className="panel metric" key={k}>
                <small>
                  {v} <Help name={v} />
                </small>
                <strong>{d.current[k]}</strong>
                <small>{d.prior[k]} previous period</small>
              </div>
            ))}
          </div>
          <section className="panel stack">
            <h2>
              {d.current.sessions
                ? ((100 * d.current.inquiries) / d.current.sessions).toFixed(
                    1,
                  ) + "%"
                : "—"}{" "}
              inquiry conversion{" "}
              <Help
                name="Inquiry conversion"
                detail="Inquiries divided by observed sessions estimates response rate. Compare the same period and page because visitors can opt out of measurement."
              />
            </h2>
            <span>
              {d.current.inquiries} received inquiries / {d.current.sessions}{" "}
              observed sessions
            </span>
            <small>
              Browser estimates exclude staff, previews and opt-outs. Storage
              resets and shared devices affect counts. A session expires after
              30 minutes of inactivity. Delivery and link clicks are counted
              separately.
            </small>
            {d.daily.length > 0 && (
              <>
                <h3>
                  Daily pageviews <Help name="Daily pageviews" />
                </h3>
                <div className="chart">
                  {d.daily.map((r: any) => (
                    <div
                      key={r.label}
                      title={r.label + " · " + r.views}
                      style={{
                        height:
                          (100 * r.views) /
                            Math.max(...d.daily.map((x: any) => x.views)) +
                          "%",
                      }}
                    />
                  ))}
                </div>
                <details>
                  <summary>Read daily counts</summary>
                  <Table
                    headers={["Date", "Pageviews"]}
                    rows={d.daily.map((r: any) => [r.label, r.views])}
                  />
                </details>
              </>
            )}
            <button
              onClick={() =>
                csv("analytics", [
                  ["Metric", "Current", "Previous"],
                  ...Object.keys(fields).map((k) => [
                    fields[k],
                    d.current[k],
                    d.prior[k],
                  ]),
                  ["Date", "Views"],
                  ...d.daily.map((r: any) => [r.label, r.views]),
                ])
              }
            >
              Export analytics CSV
            </button>
          </section>
          <div className="split">
            {Object.entries({
              pages: "Top pages",
              articles: "Most read posts",
              landing: "Site landing pages",
              sources: "Traffic sources",
              devices: "Device groups",
            }).map(([k, title]) => (
              <section key={k}>
                <h3>
                  {title} <Help name={title} />
                </h3>
                <Table
                  headers={["Name", k === "landing" ? "Sessions" : "Views"]}
                  rows={filtered(d[k]).map((r: any) => [
                    r.label.startsWith("/") ? (
                      <button onClick={() => filter(r.label)}>{r.label}</button>
                    ) : (
                      r.label
                    ),
                    r.views,
                  ])}
                />
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}
function Inbox({ owner }: { owner: boolean }) {
  const [record, select] = useState<any>(),
    [status, filter] = useFilter("status"),
    [day, setDay] = useFilter("day");
  const path = "admin/inbox?kind=" + (page === "inquiries" ? "inquiry" : "application");
  const ledger = useLedger(path + "&" + new URLSearchParams({status, day}));
  const { data, error, reload } = ledger;
  if (!data) return <Loading error={error} />;
  const managers = data.team.filter(
    (s: any) => s.active && ["owner", "admin"].includes(s.role),
  );
  const row = (r: any) => [
    date(r.created),
    r.details.name,
    r.details.email,
    r.source,
    r.details.role || "—",
    r.status,
    managers.find((m: any) => m.id === r.assigned)?.email || "—",
    r.delivery,
    <button
      onClick={() => {
        select(r);
        scrollTo(0, 0);
      }}
    >
      Review
    </button>,
  ];
  const save = (remove = false) =>
    run(async () => {
      if (
        remove &&
        !confirm("Permanently remove this record and its attachment?")
      )
        return;
      await api("admin/inbox", { ...record, remove });
      select(null);
      reload();
      note(remove ? "Deleted" : "Saved");
    });
  return (
    <>
      <div className="row">
        <Field
          label="Status"
          options={["", ...statuses]}
          value={status}
          on={filter}
        />
        <Field label="Date (UTC)" type="date" value={day} on={setDay} />
      </div>
      {record && (
        <section className="panel stack">
          <div className="row">
            <h2 className="grow">{record.details.name}</h2>
            <button onClick={() => select(null)}>Close</button>
          </div>
          <p>
            {record.details.role} · {record.details.email} ·{" "}
            {record.details.phone}
          </p>
          <p>{record.details.message}</p>
          {record.mime && (
            <a href={"/api/v1/admin/attachment/" + record.id}>
              Download private résumé
            </a>
          )}
          <div className="row">
            <Field
              label="Status"
              detail="Choose the next stage for this request and save it for your team. Archiving can make a submission eligible for retention cleanup."
              options={statuses}
              value={record.status}
              on={(status) => select({ ...record, status })}
            />
            <div className="field">
              <div className="field-title">
                <label htmlFor="assignee">Assign to</label>
                <Help name="Assign to" />
              </div>
              <select
                id="assignee"
                value={record.assigned || ""}
                onChange={(e) =>
                  select({ ...record, assigned: e.target.value || null })
                }
              >
                <option value="">Unassigned</option>
                {managers.map((s: any) => (
                  <option value={s.id} key={s.id}>
                    {s.email}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <Field
            label="Internal notes"
            type="textarea"
            value={record.notes}
            on={(notes) => select({ ...record, notes })}
          />
          <div className="row">
            <button className="primary" onClick={() => save()}>
              Save record
            </button>
            <button onClick={() => save(true)}>Delete</button>
            {record.delivery === "failed" && (
              <button
                onClick={() =>
                  run(async () => {
                    await api("admin/operations", {
                      action: "retry",
                      id: record.job,
                    });
                    select(null);
                    reload();
                  })
                }
              >
                Retry notification
              </button>
            )}
          </div>
        </section>
      )}
      <Ledger
        name={page}
        allow={owner}
        headers={[
          "Received",
          "Name",
          "Email",
          "Source",
          "Role",
          "Status",
          "Assigned",
          "Mail",
          "Open",
        ]}
        remote={ledger}
        rows={data.items.map(row)}
        exportRows={async () => {
          // Only request all records for an explicit, owner-confirmed CSV export.
          const all = await api(path);
          return all.items.filter((r: any) =>
            (!status || r.status === status) && (!day || r.created.startsWith(day)))
            .map(row).filter((values: any[]) => values.filter(v => typeof v !== "object")
              .join(" ").toLowerCase().includes(ledger.q.toLowerCase()));
        }}
      />
    </>
  );
}
function Staff({ owner }: { owner: boolean }) {
  const { data, error, reload } = useData("admin/staff");
  const [email, set] = useState(""),
    [role, choose] = useState("editor");
  const options = roles.options.filter((r) => owner || r !== "owner");
  if (!data) return <Loading error={error} />;
  const task = (s: any, action: string, role?: string) =>
    run(async () => {
      if (!confirm(action + " " + s.email + "? Current sessions will close."))
        return;
      await api("admin/staff", { id: s.id, action, role });
      reload();
      note("Access updated");
    });
  return (
    <>
      <div className="panel row">
        <Help name="Controls" />
        <Field label="Invite email" value={email} on={set} type="email" />
        <Field label="Role" value={role} on={choose} options={options} />
        <button
          className="primary"
          onClick={() =>
            run(async () => {
              await api("admin/invite", { role, email });
              set("");
              reload();
              note("Setup email queued");
            })
          }
        >
          Invite
        </button>
      </div>
      <Ledger
        name="staff"
        headers={["Email", "Access", "MFA", "Sessions", "Role", "Controls"]}
        rows={data.map((s: any) => [
          s.email,
          s.active ? "Active" : "Disabled",
          s.mfa ? "Enabled" : "Off",
          s.sessions,
          !owner && s.role === "owner" ? (
            s.role
          ) : (
            <select
              aria-label={"Role for " + s.email}
              value={s.role}
              onChange={(e) => task(s, "role", e.target.value)}
            >
              {options.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          ),
          !owner && s.role === "owner" ? (
            "Owner only"
          ) : (
            <div className="row">
              {[
                s.active ? "disable" : "enable",
                "reset",
                "revoke",
                ...(owner ? ["mfa"] : []),
              ].map((k) => (
                <button key={k} onClick={() => task(s, k)}>
                  {k === "mfa"
                    ? "Reset MFA"
                    : k === "reset"
                      ? "Reset password"
                      : k === "revoke"
                        ? "Revoke sessions"
                        : k}
                </button>
              ))}
            </div>
          ),
        ])}
      />
    </>
  );
}
function Operations() {
  const { data: d, error, reload } = useData("admin/operations");
  const [path, source] = useState(""),
    [destination, target] = useState("/");
  const action = (action: string, id?: string) =>
    run(async () => {
      if (!confirm("Confirm " + action + "?")) return;
      await api("admin/operations", { action, id, path, destination });
      reload();
      note("Request accepted");
    });
  if (!d) return <Loading error={error} />;
  return (
    <>
      <div className="row">
        <button onClick={reload}>Refresh status</button>
        <button onClick={() => action("refresh")}>Refresh cache</button>
        <small>Last aggregation {date(d.sync.last)}</small>
      </div>
      <div className="cards">
        {Object.entries(d.integrations).map(([k, v]) => (
          <div className="panel" key={k}>
            <small>{k}</small>
            <b>{v ? "Configured" : "Not configured"}</b>
          </div>
        ))}
      </div>
      <div className="split">
        <section>
          <h3>
            Outbox <Help name="Outbox" />
          </h3>
          <Table
            headers={["Type", "State", "Jobs"]}
            rows={d.backlog.map((r: any) => [r.kind, r.state, r.count])}
          />
        </section>
        <section>
          <h3>
            Storage inventory <Help name="Storage inventory" />
          </h3>
          <Table
            headers={["State", "Files", "Known MB"]}
            rows={d.assets.map((r: any) => [
              r.state,
              r.count,
              (+r.bytes / 1048576).toFixed(1),
            ])}
          />
        </section>
      </div>
      <h3>
        Upcoming publications <Help name="Upcoming publications" />
      </h3>
      <Table
        headers={["Time", "Article", "Revision"]}
        rows={d.schedules.map((r: any) => [date(r.due), r.title, r.scheduled])}
      />
      <h3>
        Job history <Help name="Job history" />
      </h3>
      <Ledger
        name="jobs"
        headers={[
          "ID",
          "Type",
          "Status",
          "Attempts",
          "Updated",
          "Error",
          "Action",
        ]}
        rows={d.jobs.map((r: any) => [
          r.id,
          r.kind,
          r.state,
          r.attempts,
          date(r.updated),
          r.error,
          r.state === "failed" && (
            <button onClick={() => action("retry", r.id)}>Retry</button>
          ),
        ])}
      />
      <h3>
        Legacy article review <Help name="Legacy article review" />
      </h3>
      <Table
        headers={["Status", "Articles"]}
        rows={d.legacy.map((r: any) => [r.state, r.count])}
      />
      <h3>
        Redirects <Help name="Redirects" />
      </h3>
      <div className="row">
        <Field label="Old path" value={path} on={source} />
        <Field label="Existing page path" value={destination} on={target} />
        <button onClick={() => action("redirect")}>
          Add permanent redirect
        </button>
      </div>
      <Table
        headers={["From", "To"]}
        rows={d.redirects.map((r: any) => [r.path, r.destination])}
      />
      <h3>
        Missing page reports <Help name="Missing page reports" />
      </h3>
      <Table
        headers={["Path", "Count"]}
        rows={d.errors.map((r: any) => [r.path, r.total])}
      />
    </>
  );
}
function Audit() {
  const ledger = useLedger("admin/audit");
  const { data, error } = ledger;
  return data ? (
    <Ledger
      name="activity"
      remote={ledger}
      headers={["Time", "Actor", "Action", "Target"]}
      rows={data.items.map((r: any) => [
        date(r.created),
        r.email,
        r.action,
        r.target,
      ])}
    />
  ) : (
    <Loading error={error} />
  );
}
export default function Admin({ user }: { user: any }) {
  const owner = user.role === "owner";
  return (
    <>
      <h1>
        {label[page] || "Unknown module"} <Help name={label[page]} />
      </h1>
      {["overview", "analytics"].includes(page) ? (
        <Traffic />
      ) : ["inquiries", "applications"].includes(page) ? (
        <Inbox owner={owner} />
      ) : page === "staff" ? (
        <Staff owner={owner} />
      ) : page === "operations" ? (
        <Operations />
      ) : page === "audit" ? (
        <Audit />
      ) : page === "media" ? (
        <Media />
      ) : ["settings", "pages"].includes(page) ? (
        <Pages />
      ) : (
        <a href="/admin/">Return to overview</a>
      )}
    </>
  );
}
