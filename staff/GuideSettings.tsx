import { useState } from "react";
import {
  ids,
  hints,
  languages,
  type GuideConfig,
  type TargetId,
  type Language,
} from "../src/guide/registry";

export function GuideSettings({ value, edit }: { value: GuideConfig; edit: (v: GuideConfig) => void }) {
  const [id, choose] = useState<TargetId>("demo");
  const [lang, language] = useState<Language>("en");
  const enabled = value.targets.includes(id);
  const label = value.copy[id]?.[lang] ?? hints[id][lang];
  return (
    <div className="stack">
      <label className="row">
        <input
          type="checkbox"
          checked={value.enabled}
          onChange={(e) => edit({ ...value, enabled: e.target.checked })}
        />
        Enable Sora on public pages
      </label>
      <div className="row">
        <label>
          Automatic tips per session
          <select value={value.limit} onChange={(e) => edit({ ...value, limit: Number(e.target.value) })}>
            <option value={0}>0 · On request only</option>
            <option>1</option>
            <option>2</option>
          </select>
        </label>
        <label>
          Seconds between tips
          <input
            type="number"
            min="60"
            max="3600"
            value={value.interval}
            onChange={(e) => edit({ ...value, interval: Number(e.target.value) })}
          />
        </label>
      </div>
      <label>
        Target · {value.targets.length} of {ids.length} allowed
        <select value={id} onChange={(e) => choose(e.target.value as TargetId)}>
          {ids.map((i) => (
            <option key={i} value={i}>
              {value.targets.includes(i) ? "✓ " : ""}
              {i} · {hints[i].en}
            </option>
          ))}
        </select>
      </label>
      <label className="row">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) =>
            edit({
              ...value,
              targets: e.target.checked ? [...value.targets, id] : value.targets.filter((t) => t !== id),
            })
          }
        />
        Allow this target
      </label>
      <div className="row">
        {languages.map((l, i) => (
          <button
            key={l}
            aria-pressed={l === lang}
            className={l === lang ? "primary" : ""}
            onClick={() => language(l)}
          >
            {["English", "Español", "Français", "हिन्दी"][i]}
          </button>
        ))}
      </div>
      <label>
        Hint · {label.length}/72
        <input
          lang={lang}
          maxLength={72}
          value={label}
          onChange={(e) =>
            edit({ ...value, copy: { ...value.copy, [id]: { ...value.copy[id], [lang]: e.target.value } } })
          }
        />
      </label>
      <div className="row">
        <button
          onClick={() => {
            const copy = { ...value.copy[id] };
            delete copy[lang];
            edit({ ...value, copy: { ...value.copy, [id]: copy } });
          }}
        >
          Use default text
        </button>
      </div>
      <strong>Draft preview</strong>
      <div className="row panel">
        {!value.enabled ? (
          "Guide disabled"
        ) : !enabled ? (
          "Target disabled"
        ) : (
          <>
            <img width="60" height="60" alt="" src="/images/sora/sora-point.svg" />
            <span
              lang={lang}
              style={{
                background: "#061d35",
                color: "white",
                borderRadius: 15,
                padding: "8px 13px",
                fontSize: 13,
                fontWeight: 600,
                maxWidth: 232,
                overflowWrap: "anywhere",
              }}
            >
              {label}
            </span>
          </>
        )}
      </div>
      <small>
        Only visible controls can receive automatic tips. Each page family gets at most one per session. The
        guide stays off staff previews.
      </small>
    </div>
  );
}
