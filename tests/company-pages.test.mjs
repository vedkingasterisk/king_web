import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import { test } from "node:test";

const read = (path, encoding) => readFile(new URL(path, import.meta.url), encoding);
const companyPages = {
  "about-us": "About Us",
  "our-team": "Our Team",
  "clients-reviews": "Client Reviews",
  "pricing": "Pricing",
  "career": "Career",
  "our-culture": "Our Culture",
  faq: "FAQ",
  brochure: "Brochure",
};

const services = {
  services: "Services",
  "services/call-center-dialer": "Contact Center Software",
  "services/auto-dialer": "Auto Dialer",
  "services/power-dialer": "Power Dialer",
  "services/preview-dialer": "Preview Dialer",
  "services/predictive-dialer": "Predictive Dialer",
  "services/progressive-dialer": "Progressive Dialer",
  "services/custom-vicidial": "VICIdial Solutions",
  "services/crm-dialer": "CRM Dialer",
  "services/asterisk-development": "Asterisk Development",
  "services/pbx-solution": "PBX Solution",
  "services/multi-language-dialer": "Multi-Language Dialer Solution",
  "services/avatar-dialer": "Avatar Dialer",
  "services/ivr-solution": "IVR Solution",
  "services/voice-broadcasting-software": "Voice Broadcasting",
  "services/cluster-dialer-setup": "Cluster Dialer Setup",
};

const solutions = {
  solutions: "Solutions",
  "solutions/route-grid": "Route Grid",
  "solutions/voip-billing-software": "VoIP Billing Software",
  "solutions/ai-integration": "AI Integration",
  "solutions/browser-based-mobile-dialer": "Browser Based Mobile Dialer",
  "solutions/voip-development": "VoIP Development",
  "solutions/crm-development": "CRM Integration",
  "solutions/custom-product-development": "Custom Product Development",
};

const publicPages = {
  portfolios: "Portfolio",
  blog: "Blog",
  contact: "Contact Us",
};

for (const [slug, title] of Object.entries({ ...companyPages, ...services, ...solutions, ...publicPages })) {
  test(`the ${slug} production route has its own HTML and title`, async () => {
    const html = await read(`../dist/${slug}/index.html`, "utf8");
    assert.ok(html.includes(`<title>${title} | KingAsterisk Technologies</title>`));
    assert.match(html, /<meta\s+name="description"\s+content="[^"]+"/);
    assert.match(html, /<script type="module"[^>]+src="\/assets\/[^"]+\.js"/);
    assert.doesNotMatch(html, /rel="preload" as="image"/);
  });
}

test("all 65 additional blog archive pages have numbered production HTML", async () => {
  const entries = await readdir(new URL("../dist/blog/page/", import.meta.url), { withFileTypes: true });
  assert.deepEqual(entries.filter((entry) => entry.isDirectory()).map((entry) => Number(entry.name)).sort((a, b) => a - b),
    Array.from({ length: 65 }, (_, index) => index + 2));
  for (let page = 2; page <= 66; page++) {
    const html = await read(`../dist/blog/page/${page}/index.html`, "utf8");
    assert.ok(html.includes(`<title>Blog Page ${page} | KingAsterisk Technologies</title>`));
  }
});

test("every referenced KingAsterisk WebP is available in the production build", async () => {
  const files = await readdir(new URL("../dist/assets/", import.meta.url));
  const html = await read("../dist/index.html", "utf8");
  const bundles = await Promise.all(files.filter((name) => name.endsWith(".js")).map((name) => read(`../dist/assets/${name}`, "utf8")));
  const images = new Set([html, ...bundles].flatMap((content) => [...content.matchAll(/\/images\/kingasterisk\/[a-z0-9-]+\.webp/g)].map(([path]) => path)));
  assert.ok(images.size > 100);
  for (const path of images) {
    const bytes = await read(`../dist${path}`);
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP", path);
    assert.ok(bytes.length > 100, path);
  }
});

test("the brochure is a PDF and source maps are excluded", async () => {
  const pdf = await read("../dist/documents/kingasterisk-brochure.pdf");
  assert.equal(pdf.subarray(0, 5).toString("ascii"), "%PDF-");
  const files = await readdir(new URL("../dist/assets/", import.meta.url));
  assert.equal(files.some((name) => name.endsWith(".map")), false);
  await assert.rejects(access(new URL("../dist/src/main.tsx", import.meta.url)), { code: "ENOENT" });
});
