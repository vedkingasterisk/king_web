import { useEffect, useRef, useState } from "react";
import { approvedPath, assetPath, demoPortal, type Source } from "./links";
export type { Source } from "./links";
type Turn = { question: string; answer: string; sources: Source[] };
const storageKey = "ka.sora.chat.v1";
function validSource(s: Source) {
  return (
    !!s &&
    [s.url, s.title, s.heading, s.label, s.focus].every((x) => typeof x === "string" && x.length < 1100) &&
    (approvedPath(s.url) || assetPath(s.url) || s.url === demoPortal)
  );
}
function history(): Turn[] {
  try {
    const data = JSON.parse(sessionStorage.getItem(storageKey) ?? "[]");
    if (Array.isArray(data))
      return data
        .filter(
          (t) =>
            typeof t?.question === "string" &&
            typeof t.answer === "string" &&
            Array.isArray(t.sources) &&
            t.sources.every(validSource),
        )
        .slice(-20);
  } catch {
    /* The assistant also works with storage disabled. */
  }
  return [];
}
function save(items: Turn[]) {
  try {
    if (items.length) sessionStorage.setItem(storageKey, JSON.stringify(items));
    else sessionStorage.removeItem(storageKey);
  } catch {
    /* In-memory only. */
  }
}
export function useConversation() {
  const [turns, update] = useState(history);
  const [draft, write] = useState("");
  const [busy, wait] = useState(false);
  const [speaking, speak] = useState(false);
  const active = useRef<AbortController | null>(null);
  const timer = useRef(0);
  useEffect(
    () => () => {
      active.current?.abort();
      clearTimeout(timer.current);
    },
    [],
  );
  function clear() {
    active.current?.abort();
    active.current = null;
    clearTimeout(timer.current);
    speak(false);
    wait(false);
    write("");
    update([]);
    save([]);
  }
  async function ask(value: string) {
    const question = value.trim();
    if (active.current || !question || question.length > 500) return;
    const controller = new AbortController(),
      { signal } = controller;
    active.current = controller;
    const before = turns.slice(-19);
    let text = "",
      sources: Source[] = [];
    function put(final = false) {
      if (active.current !== controller) return;
      const next = before.concat({ question, answer: text, sources });
      update(next);
      if (final) save(next);
    }
    write("");
    wait(true);
    speak(false);
    clearTimeout(timer.current);
    put();
    const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const previous = before.at(-1)?.sources[0]?.url;
      const res = await fetch("/api/v1/sora", {
        method: "POST",
        credentials: "omit",
        signal,
        headers: { "Content-Type": "application/json", "X-King": "1" },
        body: JSON.stringify({
          message: question,
          path: approvedPath(location.pathname) ? location.pathname : "/",
          previous: previous && approvedPath(previous) ? previous : undefined,
        }),
      });
      if (!res.ok || !res.body) throw Error(String(res.status));
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let rest = "",
        complete = false;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (controller !== active.current) return;
        const lines = (rest + value).split("\n");
        rest = lines.pop()!;
        for (const line of lines) {
          const packet = JSON.parse(line);
          if (typeof packet.chunk === "string") {
            text += packet.chunk;
            speak(true);
            put();
          }
          if (Array.isArray(packet.sources) && packet.sources.every(validSource)) {
            sources = packet.sources;
            complete = true;
          }
        }
      }
      if (!complete || !text) throw Error("Incomplete");
    } catch (error) {
      text =
        error instanceof Error && error.message === "429"
          ? "Please wait a minute before sending another message."
          : "I couldn't find that information on the KingAsterisk website. Would you like me to connect you with our team?";
      sources = [];
    } finally {
      clearTimeout(timeout);
      if (active.current === controller) {
        put(true);
        active.current = null;
        wait(false);
        timer.current = window.setTimeout(() => speak(false), 1150);
      }
    }
  }
  return { turns, draft, write, busy, speaking, clear, ask };
}
