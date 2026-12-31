import { Help } from "./Help";
import { useRef, useState, useEffect } from "react";
import { admin, api, Field, Loading, run } from "./shared";
export const thumb = (m: any) => "/api/v1/media/" + m.id + "/file/" + m.thumb;
export default function Media({ pick }: { pick?: (m: any) => void }) {
  const [q, search] = useState(""),
    [status, filter] = useState(pick ? "ready" : ""),
    [progress, set] = useState(""),
    [count, more] = useState(24),
    [revision, refresh] = useState(0),
    [data, setData] = useState<any>(),
    [error, fail] = useState(""),
    [loading, wait] = useState(false),
    [alt, describe] = useState(""),
    [active, edit] = useState<any>(),
    [file, retry] = useState<File>(),
    [busy, setBusy] = useState(false);
  const xhr = useRef<XMLHttpRequest | null>(null);
  const reload = () => refresh(n => n + 1);
  const key = JSON.stringify([q, status, revision]);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    async function load() {
      wait(true);
      fail("");
      let items = data?.key === key ? data.items : [];
      let cursor = items.length ? data.next : undefined;
      do {
        const params = new URLSearchParams({ view: "library", q, state: status });
        if (cursor) params.set("cursor", cursor);
        const result = await api("media?" + params, undefined, controller.signal);
        if (!active) return;
        items = items.concat(result.items);
        cursor = result.next;
        if (!cursor || items.length >= count) {
          setData({ ...result, key, items });
          break;
        }
      } while (active);
    }
    load().catch(e => { if (active) fail(e.message); })
      .finally(() => { if (active) wait(false); });
    return () => { active = false; controller.abort(); };
  }, [key, count]);
  useEffect(() => {
    if (!loading && data?.processing) {
      const id = setTimeout(reload, 2500);
      return () => clearTimeout(id);
    }
  }, [data, loading]);
  async function upload(f: File, previous?: any) {
    if (busy) return;
    setBusy(true);
    retry(f);
    const k = "upload:" + f.name + f.size + f.lastModified;
    try {
      const entry =
        JSON.parse(sessionStorage.getItem(k) || "null") ||
        (await api("media", {
          name: f.name,
          bytes: f.size,
          alt: previous?.alt || alt,
          supersedes: previous?.id,
        }));
      const path = "media/" + entry.id;
      const { urls, uploadId, part } = await api(path, {
        action: "sign",
        uploadId: entry.uploadId,
      });
      sessionStorage.setItem(k, JSON.stringify({ ...entry, uploadId }));
      for (const [i, url] of urls.entries())
        if (url)
          await new Promise<void>((resolve, reject) => {
            const request = (xhr.current = new XMLHttpRequest());
            request.open("PUT", url);
            if (url.startsWith("/api/v1/uploads/")) request.setRequestHeader("Content-Type","application/octet-stream");
            if (new URL(url, location.href).origin === location.origin)
              request.setRequestHeader("X-King", "1");
            request.upload.onprogress = (e) =>
              set(
                "Uploading " +
                  Math.round(((i * part + e.loaded) * 100) / f.size) +
                  "%",
              );
            request.onerror = () => reject(Error("Upload failed"));
            request.onabort = () =>
              reject(Error("Paused. Select the same file to resume."));
            request.onload = () =>
              request.status < 300
                ? resolve()
                : reject(Error("Upload refused"));
            request.send(f.slice(i * part, (i + 1) * part));
          });
      await api(path, { action: "complete", uploadId });
      sessionStorage.removeItem(k);
      set("Uploaded. Processing in the background.");
      retry(undefined);
      reload();
    } catch (e: any) {
      set(e.message);
    } finally {
      setBusy(false);
      xhr.current = null;
    }
  }
  if (!data) return <Loading error={error} />;
  const items = data.items;
  const action = (m: any, action: string) =>
    run(async () => {
      if (action === "trash" && !confirm("Move this asset to trash?")) return;
      await api("media/" + m.id, {
        action,
        alt: m.alt,
        caption: m.caption,
        focus: m.focus,
      });
      edit(null);
      reload();
    });
  return (
    <>
      <div
        className="panel row drop"
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files[0]) upload(e.dataTransfer.files[0]);
        }}
        onDragOver={(e) => e.preventDefault()}
      >
        <Field label="Alternative text" value={alt} on={describe} />
        <Help name="Upload" />
        <label>
          Drop or select an image or MP4
          <input
            type="file"
            disabled={busy}
            accept="image/png,image/webp,image/jpeg,image/avif,video/mp4"
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
          />
        </label>
        <span role="status">{progress}</span>
        {busy ? (
          <button onClick={() => xhr.current?.abort()}>Pause</button>
        ) : (
          file && (
            <>
              <button onClick={() => upload(file)}>Retry</button>
              <button
                onClick={() =>
                  run(async () => {
                    const key =
                      "upload:" + file.name + file.size + file.lastModified;
                    const stored = JSON.parse(
                      sessionStorage.getItem(key) || "null",
                    );
                    if (stored)
                      await api("media/" + stored.id, {
                        action: "cancel",
                        uploadId: stored.uploadId,
                      });
                    sessionStorage.removeItem(key);
                    set("Upload cancelled");
                    retry(undefined);
                    reload();
                  })
                }
              >
                Cancel upload
              </button>
            </>
          )
        )}
      </div>
      <div className="row">
        <Field label="Search library" value={q} on={v => { search(v); more(24); }} />
        <Field
          label="State"
          options={[
            "",
            "ready",
            "unused",
            "inventory",
            "processing",
            "failed",
            "trash",
          ]}
          value={status}
          on={v => { filter(v); more(24); }}
        />
        <span>
          {data.total} files ·{" "}
          {(
            Number(data.bytes) /
            1048576
          ).toFixed(1)}{" "}
          MB known
        </span>
      </div>
      {active && (
        <div className="panel stack">
          <strong>
            {active.name} · v{active.version} <Help name="Upload" />
          </strong>
          {active.state === "ready" && !active.source && (
            <label>
              Upload a replacement as a separate version. Existing posts retain
              their current file.
              <input
                disabled={busy}
                type="file"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    upload(e.target.files[0], active);
                    edit(null);
                  }
                }}
              />
            </label>
          )}
          <Field
            label="Alt text"
            value={active.alt}
            on={(alt) => edit({ ...active, alt })}
          />
          <Field
            label="Caption"
            value={active.caption}
            on={(caption) => edit({ ...active, caption })}
          />
          <Field
            label="Vertical focus %"
            type="range"
            value={active.focus}
            on={(v) => edit({ ...active, focus: +v })}
          />
          <div className="row">
            <button onClick={() => action(active, "metadata")}>
              Save metadata
            </button>
            <button onClick={() => edit(null)}>Cancel</button>
          </div>
        </div>
      )}
      <div className="cards">
        {items.map((m: any) => (
          <article className="panel stack" key={m.id}>
            {((m.state === "ready" && m.thumb) ||
              (m.source?.startsWith("/") && m.mime?.startsWith("image"))) && (
              <img
                loading="lazy"
                src={m.thumb ? thumb(m) : m.source}
                alt={m.alt}
              />
            )}
            <b>
              {m.name} · v{m.version}
            </b>
            <small>
              {m.state} · {m.uses} posts · {m.width || "—"} × {m.height || "—"}
            </small>
            <small>
              {m.collections} {m.alt || m.failure}
            </small>
            <div className="row">
              {pick && m.state === "ready" ? (
                <button onClick={() => pick(m)}>Choose</button>
              ) : (
                <>
                  <button
                    onClick={() => {
                      edit(m);
                      scrollTo(0, 0);
                    }}
                  >
                    Edit
                  </button>
                  {admin &&
                    !m.source &&
                    m.state === "ready" &&
                    !Number(m.uses) &&
                    !m.collections && (
                      <button
                        onClick={() =>
                          run(async () => {
                            if (
                              confirm(
                                "Rebuild derivatives from the private original?",
                              )
                            ) {
                              await api("admin/operations", {
                                action: "regenerate",
                                id: m.id,
                              });
                              reload();
                            }
                          })
                        }
                      >
                        Regenerate
                      </button>
                    )}
                  {!m.source &&
                    ["ready", "trash", "failed"].includes(m.state) && (
                      <button
                        disabled={!!Number(m.uses)}
                        onClick={() =>
                          action(
                            m,
                            m.state === "ready"
                              ? "trash"
                              : m.state === "trash"
                                ? "restore"
                                : "retry",
                          )
                        }
                      >
                        {m.state === "ready"
                          ? "Trash"
                          : m.state === "trash"
                            ? "Restore"
                            : "Retry"}
                      </button>
                    )}
                </>
              )}
            </div>
          </article>
        ))}
      </div>
      {!items.length && <p>No matching files.</p>}
      {error && <p role="alert">{error}</p>}
      {data.next && (
        <button disabled={loading} onClick={() => more(count + 24)}>Show more</button>
      )}
    </>
  );
}
