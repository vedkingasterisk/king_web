import { Help } from "./Help";
import { useId, useEffect, useState, type ReactNode } from "react";
export const admin = location.pathname.startsWith("/admin");
export const page = location.pathname.split("/")[2] || "overview";
export const params = new URLSearchParams(location.search);
export function setParam(key: string, value: string) {
  if (value) params.set(key, value);
  else params.delete(key);
  history.replaceState(
    null,
    "",
    location.pathname + (params.size ? "?" + params : ""),
  );
}
export async function api(path: string, body?: any, signal?: AbortSignal) {
  const response = await fetch("/api/v1/" + path, {
    signal,
    method: body ? "POST" : "GET",
    headers: body ? { "content-type": "application/json", "x-king": "1" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  if (!response.ok) throw Error(data.error || data.message || "Request failed");
  return data;
}
export function useData(path: string) {
  const [data, set] = useState<any>(),
    [error, fail] = useState(""),
    [revision, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    fail("");
    const request = new AbortController();
    api(path, undefined, request.signal).then(
      (v) => {
        if (active) set(v);
      },
      (e) => {
        if (active) fail(e.message);
      },
    );
    return () => {
      active = false;
      request.abort();
    };
  }, [path, revision]);
  return { data, reload: () => refresh((n) => n + 1), error };
}
export function note(message: string) {
  window.dispatchEvent(new CustomEvent("notice", { detail: message }));
}
export function run(task: () => Promise<any>) {
  return task().catch((e) => note(e.message));
}
export function Field({
  label,
  value,
  on,
  options,
  type = "text",
  children,
  disabled = false,
  detail,
}: {
  label: string;
  value: any;
  on: (v: any) => void;
  options?: readonly string[];
  type?: string;
  children?: ReactNode;
  disabled?: boolean;
  detail?: string;
}) {
  const id = useId();
  const props = {
    id,
    "aria-label": label,
    disabled,
    value: value ?? "",
    onChange: (e: any) => on(e.target.value),
  };
  return (
    <div className={type === "checkbox" ? "field check" : "field"}>
      <div className="field-title">
        <label htmlFor={id}>{label}</label>
        <Help name={label} detail={detail} />
      </div>
      {options ? (
        <select {...props}>
          {options.map((o) => (
            <option key={o} value={o}>
              {o || "All"}
            </option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea rows={3} {...props} />
      ) : type === "checkbox" ? (
        <input
          id={id}
          type="checkbox"
          checked={!!value}
          disabled={disabled}
          onChange={(e) => on(e.target.checked)}
        />
      ) : (
        <input {...props} type={type} />
      )}
      {children}
    </div>
  );
}
export function Loading({ error }: { error: string }) {
  return (
    <p role={error ? "alert" : "status"}>
      {error || "Loading…"}{" "}
      {error && <button onClick={() => location.reload()}>Retry</button>}
    </p>
  );
}
export const date = (value: any) =>
  value
    ? new Date(value).toLocaleString("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";
export function Table({
  headers,
  rows,
}: {
  headers: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, i) => (
            <tr key={i}>
              {cells.map((c, k) => (
                <td key={k}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="empty">No matching records yet.</p>}
    </div>
  );
}
export function csv(name: string, values: any[][]) {
  const file = new Blob(
    [
      values
        .map((row) =>
          row
            .map((v) => {
              let s = String(v ?? "");
              if (/^[\s=+@-]/.test(s)) s = "'" + s;
              return '"' + s.replaceAll('"', '""') + '"';
            })
            .join(","),
        )
        .join("\r\n"),
    ],
    { type: "text/csv" },
  );
  const a = document.createElement("a");
  a.download = name + ".csv";
  a.href = URL.createObjectURL(file);
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 500);
}
export function Notice() {
  const [message, set] = useState("");
  useEffect(() => {
    const show = (e: Event) => set((e as CustomEvent).detail);
    window.addEventListener("notice", show);
    return () => window.removeEventListener("notice", show);
  }, []);
  return message ? (
    <div className="notice" role="alert">
      {message} <button onClick={() => set("")}>Dismiss</button>
    </div>
  ) : null;
}
