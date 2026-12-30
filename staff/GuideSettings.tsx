import { Help } from "./Help";
import { useState } from "react";
import {
  ids,
  hints,
  languages,
  type GuideConfig,
  type TargetId,
  type Language,
} from "../src/guide/registry";

export function GuideSettings({
  value,
  edit,
}: {
  value: GuideConfig;
  edit: (v: GuideConfig) => void;
}) {
  const [id, choose] = useState<TargetId>("demo");
  const [lang, language] = useState<Language>("en");
  const enabled = value.targets.includes(id);
  const label = value.copy[id]?.[lang] ?? hints[id][lang];
  return (
    <div className="stack">
      <div className="field check">
        <div className="field-title">
          <label htmlFor="guide-0">Enable Sora on public pages</label>
          <Help name="Enable Sora" />
        </div>
        <input
          id="guide-0"
          type="checkbox"
          checked={value.enabled}
          onChange={(e) => edit({ ...value, enabled: e.target.checked })}
        />
      </div>
      <div className="row">
        <div className="field">
          <div className="field-title">
            <label htmlFor="guide-1">Page introductions per session</label>
            <Help name="Automatic tips per session" />
          </div>
          <select
            id="guide-1"
            value={value.limit}
            onChange={(e) => edit({ ...value, limit: Number(e.target.value) })}
          >
            <option value={0}>0 · On request only</option>
            <option>1</option>
            <option>2</option>
          </select>
        </div>
        <div className="field">
          <div className="field-title">
            <label htmlFor="guide-2">Seconds between introductions</label>
            <Help name="Seconds between tips" />
          </div>
          <input
            id="guide-2"
            type="number"
            min="60"
            max="3600"
            value={value.interval}
            onChange={(e) =>
              edit({ ...value, interval: Number(e.target.value) })
            }
          />
        </div>
      </div>
      <div className="field check">
        <div className="field-title">
          <label htmlFor="guide-scroll">Point out controls after scrolling</label>
          <Help name="Section hints" />
        </div>
        <input
          id="guide-scroll"
          type="checkbox"
          disabled={value.limit === 0}
          checked={value.limit > 0 && value.sectionHints !== false}
          onChange={(e) => edit({ ...value, sectionHints: e.target.checked })}
        />
      </div>
      <div className="field">
        <div className="field-title">
          <label htmlFor="guide-3">
            Target · {value.targets.length} of {ids.length} allowed
          </label>
          <Help name="Target" />
        </div>
        <select
          id="guide-3"
          value={id}
          onChange={(e) => choose(e.target.value as TargetId)}
        >
          {ids.map((i) => (
            <option key={i} value={i}>
              {value.targets.includes(i) ? "✓ " : ""}
              {i} · {hints[i].en}
            </option>
          ))}
        </select>
      </div>
      <div className="field check">
        <div className="field-title">
          <label htmlFor="guide-4">Allow this target</label>
          <Help name="Allow this target" />
        </div>
        <input
          id="guide-4"
          type="checkbox"
          checked={enabled}
          onChange={(e) =>
            edit({
              ...value,
              targets: e.target.checked
                ? [...value.targets, id]
                : value.targets.filter((t) => t !== id),
            })
          }
        />
      </div>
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
      <div className="field">
        <div className="field-title">
          <label htmlFor="guide-5">Hint · {label.length}/72</label>
          <Help name="Hint" />
        </div>
        <input
          id="guide-5"
          lang={lang}
          maxLength={72}
          value={label}
          onChange={(e) =>
            edit({
              ...value,
              copy: {
                ...value.copy,
                [id]: { ...value.copy[id], [lang]: e.target.value },
              },
            })
          }
        />
      </div>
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
            <img
              width="60"
              height="60"
              alt=""
              src="/images/sora/sora-point.svg"
            />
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
        Each page type gets at most one introduction per session. Scroll hints
        are separate and only highlight visible items. Sora stays off staff previews.
      </small>
    </div>
  );
}
