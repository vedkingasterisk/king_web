import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { after, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

// Transform the same TypeScript, JSX and imports as the site without a listener.
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { SERVICE_PAGES, SERVICES_INDEX, serviceHref, getServicePage } =
  await vite.ssrLoadModule("/src/data/serviceRoutes.ts");
const { serviceMedia } = await vite.ssrLoadModule("/src/data/serviceMedia.ts");
const { default: ServicesPage } = await vite.ssrLoadModule("/src/components/ServicesPage.tsx");
const videos = {
  "custom-vicidial": "9RpUZuk6NSI",
  "crm-dialer": "vviawCWKmGg",
  "pbx-solution": "A0V4qdoQcDc",
  "multi-language-dialer": "uaRRpnXRhl8&t=15s",
  "avatar-dialer": "obSopgZJoU4",
};
const screens = {
  "call-center-dialer": 8, "custom-vicidial": 6, "crm-dialer": 8,
  "multi-language-dialer": 8, "voice-broadcasting-software": 6, "cluster-dialer-setup": 7,
};
const controls = {
  "call-center-dialer": "Simulate incoming call", "auto-dialer": "Start list",
  "power-dialer": "End current call", "preview-dialer": "Skip record",
  "predictive-dialer": "Simulate answer", "progressive-dialer": "Make agent 1 available",
  "custom-vicidial": "Explore campaign management", "crm-dialer": "Answer call",
  "asterisk-development": "SIP trunk", "pbx-solution": "Forwarding",
  "multi-language-dialer": "Sample agent language", "avatar-dialer": "Transcript only",
  "ivr-solution": "Reset keypad", "voice-broadcasting-software": "Start broadcast",
  "cluster-dialer-setup": "Interruption",
};

for (const page of [SERVICES_INDEX, ...SERVICE_PAGES]) {
  const {slug} = page;
  test(`Services content, controls and assets at ${serviceHref(slug)}`, async () => {
    const html = renderToStaticMarkup(createElement(ServicesPage, { page }));
    const media = serviceMedia[slug || "index"];
    assert.equal(getServicePage(serviceHref(slug) + "index.html"), page);
    const built = await readFile("dist" + serviceHref(slug) + "index.html", "utf8");
    assert.deepEqual([...built.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1]),
      ["https://kingasterisk.com" + serviceHref(slug)]);
    assert.match(html, /href="\/#submit-request"/);
    assert.match(html, /href="\/contact\/"/);
    assert.doesNotMatch(html, /<iframe|<form|href="tel:/);
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), id);
    for (const file of [media.hero, ...[...media.illustrations, ...media.gallery ?? []].flatMap(s => [s.image, s.original].filter(Boolean))]) {
      await access("dist" + file);
    }
    if (!slug) {
      assert.equal(SERVICE_PAGES.length, 15);
      for (const service of SERVICE_PAGES) assert.ok(html.includes(serviceHref(service.slug)));
      return;
    }
    assert.ok(html.includes(controls[slug]));
    assert.match(html, /id="workflow"/);
    assert.match(html, /id="capabilities"/);
    assert.equal(media.gallery?.length, screens[slug]);
    for (const screen of media.gallery ?? []) assert.ok(html.includes(screen.image));
    if (media.live) {
      assert.match(html, /href="\/#live-demo"/);
      assert.match(html, /https:\/\/demo.kingasterisk.com\//);
    }
    if (videos[slug]) {
      assert.equal(html.match(/youtube.com\/watch/g)?.length, 1);
      assert.ok(html.replaceAll("&amp;", "&").includes("watch?v=" + videos[slug]));
    }
    if (slug === "custom-vicidial" || slug === "call-center-dialer") {
      assert.equal(html.match(/<summary/g)?.length, slug === "custom-vicidial" ? 6 : 4);
    }
  });
}

test("Every original gallery preview is retained in order", async () => {
  for (const slug of ["call-center-dialer", "custom-vicidial", "crm-dialer"]) {
    const gallery = serviceMedia[slug].gallery;
    for (const [i, screen] of gallery.entries()) {
      assert.equal(screen.image, `/images/kingasterisk/service-${slug}-screen-${i + 1}.webp`);
      const data = await readFile("dist" + screen.image);
      assert.equal(data.toString("ascii", 8, 12), "WEBP");
    }
  }
});

const { serviceContent } = await vite.ssrLoadModule("/src/data/serviceContent.ts");
const openings = {
  "call-center-dialer": "panorama", "auto-dialer": "queue-board", "power-dialer": "handset",
  "preview-dialer": "dossier", "predictive-dialer": "plot", "progressive-dialer": "assignments",
  "custom-vicidial": "intro-stage", "crm-dialer": "customer-desk", "asterisk-development": "Repairs desk",
  "pbx-solution": "Incoming call · Choose a route", "multi-language-dialer": "language-map", "avatar-dialer": "response-library",
  "ivr-solution": "phone-menu", "voice-broadcasting-software": "dispatch-map", "cluster-dialer-setup": "Fictional cluster",
};

test("Each route has a single named opening, real artwork and ordered section links", () => {
  for (const page of [SERVICES_INDEX, ...SERVICE_PAGES]) {
    const html = renderToStaticMarkup(createElement(ServicesPage, {page}));
    const slug = page.slug;
    assert.equal(html.match(/<h1\b/g)?.length, 1);
    assert.ok(html.includes(`>${page.label}</h1>`));
    assert.ok(html.includes(`data-service="${slug || "index"}"`));
    assert.ok(html.includes(`src="${serviceMedia[slug || "index"].hero}"`));
    const text = html.replaceAll("&amp;", "&").replaceAll("&#x27;", "'").replaceAll("&quot;", '"');
    const hero = text.split('<section id="top"')[1].split("</section>")[0];
    assert.ok(hero.includes(`>${page.label}</h1>`));
    if (!slug) {
      assert.ok(hero.includes(`src="${serviceMedia.index.hero}"`));
      assert.ok(hero.includes('href="#service-list"'));
      assert.ok(html.indexOf('aria-label="Filter services"') > html.indexOf('id="service-list"'));
      continue;
    }
    assert.ok(hero.includes('editorial-hero-grid'));
    assert.ok(hero.includes(serviceContent[slug].headline));
    assert.ok(hero.includes(serviceContent[slug].intro));
    if (page.group === "Telephony") {
      assert.ok(hero.includes('aria-label="Expand demo"'));
      assert.ok(hero.includes(openings[slug]));
    } else {
      const media = serviceMedia[slug];
      const image = slug === "custom-vicidial" ? media.gallery[0].image : media.hero;
      assert.ok(hero.includes(`src="${image}"`));
    }
    const opening = html.split("service-body")[0];
    assert.ok(opening.includes(openings[slug]), slug);
    const menu = html.match(/id="jump-list"[^>]*>(.*?)<\/div>/s)[1];
    const targets = Array.from(menu.matchAll(/href="#([^"]+)"/g), m => m[1]);
    const ids = Array.from(html.matchAll(/ id="(workflow|architecture|ivr-keypad|capabilities|screens|questions|video)"/g),m=>m[1]);
    assert.deepEqual(targets,ids,slug);
    assert.equal(new Set(ids).size,ids.length);
    const {headline,intro,flow,topics,faq} = serviceContent[slug];
    for (const copy of [headline,intro,...flow.flat(),...topics.flatMap(t=>[t.title,...t.items.flat()]),...(faq ?? []).flat()]) {
      assert.ok(text.includes(copy), slug + " missing " + copy);
    }
  }
});
