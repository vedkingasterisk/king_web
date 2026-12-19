import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { createHash } from "node:crypto";

const read = (file) => readFile(new URL("../" + file, import.meta.url));
const manifest = JSON.parse(await read("company-manifest.json"));
const source = (i, tag) =>
  manifest[i].items.filter((row) => row.tag === tag).map((row) => row.original);
const data = {};
for (const name of ["companyContent", "companyDetails"]) {
  const file = String(await read("src/data/" + name + ".ts"));
  for (const [, key, json] of file.matchAll(
    /export const (\w+) = ([\s\S]*?);(?=\r?\n|$)/g,
  ))
    data[key] = JSON.parse(json);
}

test("Company content agrees with source inventory", async () => {
  const people = data.teamGroups.flatMap((group) => group.members);
  assert.deepEqual(
    people.map(({ name, role }) => [name, role]),
    manifest[1].items
      .filter((row) => row.name)
      .map(({ name, role }) => [name, role]),
  );
  assert.equal(people.length, 16);
  assert.equal(data.clientReviews.length, 60);
  assert.deepEqual(
    data.clientReviews.flatMap((r) => [r.project, r.quote]),
    source(2, "P").filter((_, i) => i % 3 !== 0),
  );
  assert.deepEqual(
    data.products.map((p) => p.plans.length),
    [3, 3, 1, 1],
  );
  const plans = data.products.flatMap((p) => p.plans);
  assert.deepEqual(
    plans.map((p) => "$ " + p.price + " " + p.period),
    source(3, "LI").filter((x) => x.startsWith("$")),
  );
  assert.deepEqual(
    plans.flatMap((p) => p.features),
    source(3, "LI")
      .slice(4)
      .filter((_, i) => i % 14 >= 3),
  );
  for (const p of plans)
    assert.equal(p.href, "https://kingasterisk.com/pricing-plan/");
  assert.deepEqual(
    data.jobs.map((j) => j.title),
    source(4, "H4"),
  );
  assert.equal(data.cultureEvents.length, 17);
  assert.deepEqual(
    data.cultureEvents.flatMap((a) =>
      a.photos.map((src) => data.originals[src]),
    ),
    source(5, "IMG"),
  );
  const faq = data.faqGroups.flatMap((g) => g.questions);
  assert.deepEqual(
    faq.map((q) => q.question),
    source(6, "H4"),
  );
  for (const q of faq)
    assert.ok(source(6, "P").includes(q.answer.replace(/\s+/g, " ")));
  for (const src of new Set(
    JSON.stringify(data).match(/\/images\/kingasterisk\/[\w-]+\.\w+/g),
  ))
    await access(new URL("../dist" + src, import.meta.url));
});
test("Original reviews URL and identical PDF are available", async () => {
  const html = String(await read("dist/client-reviews/index.html"));
  assert.ok(
    html.includes(
      'rel="canonical" href="https://kingasterisk.com/client-reviews/"',
    ),
  );
  assert.equal(
    createHash("sha256")
      .update(await read("dist/documents/kingasterisk-brochure.pdf"))
      .digest("hex"),
    "1b10652e5bbaa26cd5a81b08941d6b5da04bb667c48e31f49185aa5585aa2fb5",
  );
});
