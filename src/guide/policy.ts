import type { Family, GuideConfig, TargetId } from "./registry";

export const preferenceKey = "ka.sora.hidden.v1";
const sessionKey = "ka.sora.session.v1";
type Session = {
  families: Family[];
  completed: TargetId[];
  last: number;
  position?: { left: number; top: number };
};
export function hiddenPreference() {
  try {
    return localStorage.getItem(preferenceKey) === "1";
  } catch {
    return false;
  }
}
export function rememberHidden(hide: boolean) {
  try {
    if (hide) localStorage.setItem(preferenceKey, "1");
    else localStorage.removeItem(preferenceKey);
  } catch {
    /* Keep in memory. */
  }
}
export function readSession(): Session {
  const empty: Session = { families: [], completed: [], last: 0 };
  try {
    const s = JSON.parse(sessionStorage.getItem(sessionKey) || "null");
    if (Array.isArray(s?.families) && Array.isArray(s.completed) && Number.isFinite(s.last)) {
      if (!Number.isFinite(s.position?.left) || !Number.isFinite(s.position?.top)) delete s.position;
      return s;
    }
    sessionStorage.setItem(sessionKey, JSON.stringify(empty));
    return empty;
  } catch {
    // Fail closed if the cap cannot be shared across full document navigations.
    return { ...empty, last: Infinity };
  }
}
export function saveSession(s: Session) {
  try {
    sessionStorage.setItem(sessionKey, JSON.stringify(s));
  } catch {
    s.last = Infinity;
  }
}
export function canIntroduce(
  config: GuideConfig,
  s: Session,
  family: Family,
  id: TargetId,
  reduced: boolean,
  now = Date.now(),
) {
  return (
    config.enabled &&
    !reduced &&
    family !== "article" &&
    !s.completed.includes(id) &&
    !s.families.includes(family) &&
    s.families.length < Math.min(2, config.limit) &&
    now - s.last >= Math.max(60, config.interval) * 1000
  );
}
