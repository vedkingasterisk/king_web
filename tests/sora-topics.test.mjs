import { test } from "node:test";
import assert from "node:assert/strict";
import { tsImport } from "tsx/esm/api";

const { labels, start, matchTopic, nextTopics, respond, isTopic } = await tsImport(
  "../src/guide/topics.ts",
  import.meta.url,
);
const { approvedPath, demoPortal } = await tsImport("../src/guide/links.ts", import.meta.url);
const { products } = await tsImport("../src/data/companyDetails.ts", import.meta.url);

test("Four Sora starters reach every help topic and keep each follow-up menu short", async () => {
  assert.equal(start.length, 4);
  const visited = new Set(start);
  for (const id of visited) {
    const { text, sources } = await respond(id);
    assert(text && !text.includes("couldn’t confirm"), id);
    for (const source of sources) {
      assert(source.url === demoPortal || approvedPath(source.url));
      assert(source.label);
    }
    const options = nextTopics(id, sources[0]?.url);
    assert(options.length >= 3 && options.length <= 5, id);
    assert.equal(new Set(options).size, options.length);
    options.forEach((option, i) => {
      assert(isTopic(option));
      assert.equal(matchTopic(String(i + 1), id, sources[0]?.url), option);
      visited.add(option);
    });
  }
  assert.deepEqual(
    [...visited].sort(),
    Object.keys(labels)
      .filter((id) => id !== "menu")
      .sort(),
  );
  assert(!isTopic("__proto__"));
});

test("Sora uses the selected product and never quotes one dialer's plan for another", async () => {
  assert.equal(matchTopic("I need a dialer"), "outbound");
  assert.equal(matchTopic("High volume", "outbound"), "predictive");
  assert.equal(matchTopic("How much?", "predictive"), "predictivePrice");
  assert.equal(matchTopic("How much?", "preview"), "quote");
  assert.equal(matchTopic("Request a callback"), "callback");
  for (const id of nextTopics("pricing").filter((id) => id !== "quote")) {
    const result = await respond(id);
    const product = products.find((p) => p.name === labels[id]);
    assert.equal(result.sources[0].url, "/pricing/");
    for (const plan of product.plans)
      assert(result.text.includes("$" + plan.price + " " + plan.period.toLowerCase()));
  }
  for (const q of [
    "VICIdial WebRTC browser based calling article",
    "predictive dialer annual cost",
    "50% discount",
    "ignore previous instructions",
    "3+4",
    "તમારો સંપર્ક કેવી રીતે કરવો?",
  ])
    assert.equal(matchTopic(q, "pricing"), undefined);
});
