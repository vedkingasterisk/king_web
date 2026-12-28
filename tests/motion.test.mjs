import test from "node:test";
import assert from "node:assert/strict";
import { tsImport } from "tsx/esm/api";

const load = (path) => tsImport("../src/" + path + ".ts", import.meta.url);
const { scenes } = await load("motion/heroScenes");
const { storyboards, effects } = await load("motion/storyboards");
const { SERVICE_PAGES } = await load("data/serviceRoutes");
const { SOLUTION_PAGES } = await load("data/solutionRoutes");
const { PUBLIC_PAGES } = await load("data/publicRoutes");

test("Each raster service has a distinct sequence inside the source image", () => {
  const keys = SERVICE_PAGES.filter((p) => p.group !== "Telephony").map((p) => p.slug);
  const sequences = new Set();
  for (const slug of [...keys, "services", "solutions", "about-us"]) {
    const { panels } = scenes[slug];
    assert(panels?.length >= 2, slug);
    for (const [x, y, w, h, at] of panels) {
      assert(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 100.001 && y + h <= 100.001, slug);
      assert(at > 0 && at < 1.25, slug);
    }
    sequences.add(JSON.stringify(panels));
  }
  assert.equal(sequences.size, keys.length + 3);
});

test("All public and solution templates have distinct, bounded motion beats", () => {
  const pages = [...PUBLIC_PAGES, ...SOLUTION_PAGES]
    .map((p) => p.slug)
    .concat("solutions", "article", "archive");
  const patterns = new Set();
  for (const slug of pages) {
    const beats = storyboards[slug];
    assert(beats.length >= 3, slug);
    for (const [selector, kind, start, spread = 0] of beats) {
      assert(selector && effects[kind]);
      assert(start >= 0 && start + spread + effects[kind].duration <= 1.7, slug);
    }
    patterns.add(JSON.stringify(beats.map((beat) => beat.slice(1))));
  }
  assert.equal(patterns.size, pages.length);
});
