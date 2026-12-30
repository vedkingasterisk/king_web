import test from "node:test";
import assert from "node:assert/strict";
import { tsImport } from "tsx/esm/api";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
const load = (path) => tsImport("../" + path + ".ts", import.meta.url);
const { defaults, ids, hints, registry, languages, entries } = await load("src/guide/registry");
const { box, overlaps, dock, restingDock, pinnedDock, clampPosition, place, enoughVisible, flight } =
  await load("src/guide/geometry");
const { canIntroduce, readSession, hiddenPreference, rememberHidden } = await load("src/guide/policy");
const { scrollHintsEnabled } = await load("src/guide/sections");
const { guideEvent, guideSettings } = await load("server/guide");

test("Guide actions have approved IDs, four languages and a dock fallback", () => {
  const tips = Object.values(registry).flatMap((r) => Object.values(r).flat());
  assert.deepEqual(new Set(tips.map((t) => t.id)), new Set(ids));
  for (const t of tips) {
    assert.equal(t.fallback, "dock");
    for (const l of languages) assert(hints[t.id][l].trim().length > 0);
  }
  assert.equal(hints.prepare.en, "Choose email or WhatsApp next.");
  assert(entries("article", "").every((t) => t.eligibility === "requested"));
});
test("Published settings and anonymous counts accept only the guide contract", () => {
  assert(guideSettings.safeParse(defaults).success);
  for (const patch of [
    { limit: 3 },
    { interval: 59 },
    { selector: "button" },
    { targets: ["arbitrary"] },
    { targets: ["demo", "demo"] },
    { copy: { demo: { es: "<b>test</b>" } } },
    { copy: { fake: { en: "wrong" } } },
    { copy: { demo: { en: "https://not.allowed" } } },
  ])
    assert(!guideSettings.safeParse({ ...defaults, ...patch }).success, JSON.stringify(patch));
  const event = { family: "home", target: "demo", kind: "shown" };
  assert(guideEvent.safeParse(event).success);
  for (const patch of [
    { family: "admin" },
    { target: "search" },
    { visitor: "x" },
    { path: "/private" },
    { kind: "freeform" },
  ])
    assert(!guideEvent.safeParse({ ...event, ...patch }).success);
});
test("Section visits are independent of introductions and respect guide preferences", () => {
  const {sectionHints, ...existing} = defaults;
  assert.equal(sectionHints, true);
  assert(scrollHintsEnabled(existing, false));
  assert(!scrollHintsEnabled(defaults, true));
  for (const patch of [{limit:0}, {enabled:false}, {targets:[]}, {sectionHints:false}]) {
    const settings = {...defaults, ...patch};
    assert(guideSettings.safeParse(settings).success);
    assert(!scrollHintsEnabled(settings, false));
  }
  assert(!guideSettings.safeParse({...defaults, sectionHints:"yes"}).success);
});
test("One introduction per family, two overall, spaced by a minute, never on reduced motion or completed targets", () => {
  const s = { families: ["home"], completed: ["archive"], last: 1000 };
  const allowed = (family, id, time = 61000, reduce = false, c = defaults) =>
    canIntroduce(c, s, family, id, reduce, time);
  assert(allowed("blog", "search"));
  assert(!allowed("blog", "search", 60999));
  assert(!allowed("blog", "search", 61000, true));
  assert(!allowed("blog", "search", 61000, false, { ...defaults, limit: 1 }));
  assert(!allowed("home", "demo"));
  assert(!allowed("blog", "archive"));
  s.families.push("company");
  assert(!allowed("blog", "search"));
});
test("Hidden preference survives visits and storage failures disable introductions", () => {
  const data = new Map();
  globalThis.localStorage = {
    setItem: (k, v) => data.set(k, v),
    getItem: (k) => data.get(k),
    removeItem: (k) => data.delete(k),
  };
  try {
    rememberHidden(true);
    assert(hiddenPreference());
    rememberHidden(false);
    assert(!hiddenPreference());
  } finally {
    delete globalThis.localStorage;
  }
  assert.doesNotThrow(() => rememberHidden(true));
  const storage = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    get() {
      throw Error("blocked");
    },
  });
  try {
    assert(!canIntroduce(defaults, readSession(), "home", "demo", false));
  } finally {
    if (storage) Object.defineProperty(globalThis, "sessionStorage", storage);
    else delete globalThis.sessionStorage;
  }
});
test("Manual placement keeps the grab point, respects edges and clears floating actions", () => {
  const bounds = { width: 390, height: 844, top: 110, left: 8, right: 8, bottom: 20, size: 60 };
  assert.deepEqual(clampPosition(bounds, -100, 0), box(8, 110, 60));
  assert.deepEqual(clampPosition(bounds, 400, 850), box(322, 764, 60));
  const floating = box(315, 738, 60, 80);
  const at = box(125, 310, 60);
  assert.deepEqual(pinnedDock(bounds, at, [floating]), at);
  assert(!overlaps(pinnedDock(bounds, box(322, 764, 60), [floating]), floating));
  const scene = { ...bounds, width: 1440, obstacles: [] };
  assert.equal(place(scene, at, box(610, 520, 153, 44), box(0, 0, 120, 38), true).at, at);
});
test("Visibility excludes clipped controls and sticky header occlusion", () => {
  assert(enoughVisible(box(12, 125, 140, 52), 360, 780, 110));
  for (const r of [box(10, 75, 120, 44), box(-65, 130, 110, 44), box(10, 770, 120, 44), box(0, 300, 0, 0)])
    assert(!enoughVisible(r, 360, 780, 110));
});
test("Visits clear the target, respect reduced motion and stay below the header", () => {
  const t = box(430, 320, 160, 48),
    bubble = box(0, 0, 150, 38);
  const scene = { width: 1200, height: 800, top: 112, left: 16, bottom: 20, size: 72, obstacles: [t] };
  const home = dock(scene);
  const clear = place(scene, home, t, bubble);
  assert(clear.glide && clear.marker && clear.label);
  for (const r of [clear.at, clear.label, clear.marker]) assert(!overlaps(t, r));
  const wall = box(200, 0, 40, 800);
  assert(!place({ ...scene, obstacles: [t, wall] }, home, t, bubble).glide);
  const phone = { ...scene, width: 360, size: 60 };
  const side = dock(phone);
  const phoneTarget = box(100, 330, 140, 40);
  const visit = place(phone, side, phoneTarget, bubble);
  assert.notDeepEqual(visit.at, side);
  assert(!overlaps(visit.at, phoneTarget));
  assert.equal(place(phone, side, phoneTarget, bubble, true).at, side);
  const arc = flight(box(18, 140, 60), box(280, 140, 60), 112);
  assert(arc.some(b => b.top < 140));
  assert(arc.every(b => b.top >= 112));
  const cards = [box(0, 0, 360, 600), box(0, 646, 360, 200)];
  const compact = restingDock({ ...phone, obstacles: cards }, cards);
  assert.equal(compact.width, 60);
  assert.equal(compact.height, 44);
  assert(cards.every((card) => !overlaps(compact, card, 0)));
  const dense = { ...phone, obstacles: [box(0, 0, 360, 800)] };
  assert.deepEqual(restingDock(dense, cards), compact);
  assert.equal(dock(dense), null);
  const action = box(10, 705, 100, 80);
  assert(!overlaps(restingDock(dense, [action]), action));
  assert.deepEqual(restingDock(dense, dense.obstacles), box(16, 720, 60));
});
test("Real route markup includes each service and solution control and both review aliases", async (t) => {
  globalThis.location = new URL("http://localhost/");
  t.after(() => delete globalThis.location);
  const vite = await createServer({
    server: { middlewareMode: true, ws: false, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const services = await vite.ssrLoadModule("/src/data/serviceRoutes.ts");
  const solutions = await vite.ssrLoadModule("/src/data/solutionRoutes.ts");
  const company = await vite.ssrLoadModule("/src/data/companyRoutes.ts");
  assert.equal(company.getCompanyPage("/client-reviews/"), company.getCompanyPage("/clients-reviews/"));
  const render = async (name, pages, map, family) => {
    const { default: Page } = await vite.ssrLoadModule("/src/components/" + name + ".tsx");
    assert.equal(pages.length, Object.keys(map).length);
    for (const page of pages) {
      const html = renderToStaticMarkup(createElement(Page, { page }));
      const hooks = [...html.matchAll(/data-guide-id="([^"]+)"/g)].map((m) => m[1]);
      assert(hooks.includes(map[page.slug]), page.slug + " " + hooks);
      for (const id of hooks)
        assert(
          entries(family, page.slug).some((t) => t.id === id),
          id + " " + page.slug,
        );
    }
  };
  await render(
    "ServicesPage",
    [services.SERVICES_INDEX, ...services.SERVICE_PAGES],
    {
      "": "category",
      "call-center-dialer": "queue",
      "auto-dialer": "list",
      "power-dialer": "next",
      "preview-dialer": "review",
      "predictive-dialer": "availability",
      "progressive-dialer": "assign",
      "custom-vicidial": "screen",
      "crm-dialer": "incoming",
      "asterisk-development": "plan",
      "pbx-solution": "extension",
      "multi-language-dialer": "sample-language",
      "avatar-dialer": "transcript",
      "ivr-solution": "keypad",
      "voice-broadcasting-software": "broadcast",
      "cluster-dialer-setup": "scenario",
    },
    "services",
  );
  await render(
    "SolutionsPage",
    [solutions.SOLUTIONS_INDEX, ...solutions.SOLUTION_PAGES],
    {
      "": "task",
      "browser-based-mobile-dialer": "device",
      "voip-development": "stage",
      "crm-development": "match",
      "custom-product-development": "brief",
      "route-grid": "policy",
      "voip-billing-software": "rule",
      "ai-integration": "source",
    },
    "solutions",
  );
  await render(
    "CompanyPage",
    company.COMPANY_PAGES,
    {
      "about-us": "timeline",
      "our-team": "department",
      "clients-reviews": "reviews",
      pricing: "product",
      career: "job",
      "our-culture": "year",
      faq: "faq",
      brochure: "pdf",
    },
    "company",
  );
});
