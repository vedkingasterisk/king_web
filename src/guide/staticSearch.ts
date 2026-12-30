import { answer, buildIndex } from "../../server/sora/search";
import type { Entry } from "../../server/sora/types";

let index: ReturnType<typeof buildIndex> | undefined;
export async function staticAnswer(
  question: string,
  path: string,
  previous: string | undefined,
  signal: AbortSignal,
) {
  if (!index) {
    const response = await fetch("/assets/sora-public.json", {
      signal,
      credentials: "omit",
      cache: "no-cache",
    });
    if (!response.ok) throw Error("Public search unavailable");
    const entries: Entry[] = await response.json();
    index = buildIndex(entries);
  }
  return answer(index, question, path, previous);
}
