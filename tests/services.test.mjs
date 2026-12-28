import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { after, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

// Transform the same TypeScript, JSX and imports as the site without a listener.
const vite = await createServer({
  server: { middlewareMode: true, ws: false, hmr: false, watch: null },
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
  index: 0, "asterisk-development": 4, "ivr-solution": 0,
  "call-center-dialer": 8, "custom-vicidial": 8, "crm-dialer": 8,
  "multi-language-dialer": 13, "voice-broadcasting-software": 8, "cluster-dialer-setup": 7,
  "auto-dialer": 9, "power-dialer": 7, "preview-dialer": 7, "predictive-dialer": 7,
  "progressive-dialer": 6, "avatar-dialer": 8, "pbx-solution": 8,
};
const controls = {
  "call-center-dialer": "Simulate incoming call", "auto-dialer": "Start list",
  "power-dialer": "End current call", "preview-dialer": "Skip record",
  "predictive-dialer": "Simulate answer", "progressive-dialer": "Make agent 1 available",
  "custom-vicidial": "Follow scroll", "crm-dialer": "Answer call",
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
    assert.doesNotMatch(html, /id="examples"|View feature examples|More custom dashboards and reports|Contact center and phone system examples/);
    assert.equal(html.match(/id="screens"/g)?.length ?? 0, screens[slug || "index"] ? 1 : 0);
    assert.doesNotMatch(html, /Open full image|Try the embedded live demo/);
    assert.equal(media.gallery.length, screens[slug || "index"]);
    const choices = html.match(/class="screen-options">(.*?)<\/div>/s)?.[1] ?? "";
    assert.deepEqual(Array.from(choices.matchAll(/<img [^>]*src="([^"]+)"/g), m => m[1]), media.gallery.map(s => s.image));
    for (const file of [media.hero, media.illustration, ...media.gallery.flatMap(s => [s.image, s.original])].filter(Boolean)) {
      await access("dist" + file);
    }
    if (!slug) {
      assert.equal(SERVICE_PAGES.length, 15);
      for (const service of SERVICE_PAGES) assert.ok(html.includes(serviceHref(service.slug)));
      return;
    }
    assert.ok(html.includes(controls[slug]));
    if (media.illustration) assert.ok(html.includes(`src="${media.illustration}"`));
    assert.match(html, /id="workflow"/);
    assert.match(html, /id="capabilities"/);
    const next = SERVICE_PAGES[(SERVICE_PAGES.indexOf(page) + 1) % SERVICE_PAGES.length];
    const footer = html.match(/aria-label="Related services"[^>]*>(.*?)<\/nav>/s)[1];
    assert.deepEqual([...footer.matchAll(/href="([^"]+)"/g)].map(m => m[1]),[serviceHref(next.slug)]);
    if (media.live) {
      const actions = html.match(/class="follow-links">(.*?)<\/div>/s)[1];
      assert.equal(actions.match(/<a /g)?.length,1);
      assert.match(actions, /Live demo/);
      assert.match(html, /https:\/\/demo.kingasterisk.com\//);
    }
    if (slug === "multi-language-dialer") {
      assert.deepEqual(media.gallery.map(s=>s.lang).sort(),["de","el","en","es","fil","fr","hi","id","it","ja","ms","nl","ru"]);
    }
    if (slug === "call-center-dialer") {
      const options = html.match(/class="topic dialing-options">(.*?)<\/article>/s)[1];
      assert.equal(options.match(/data-guide-id="modes"/g).length,5);
    }
    if (videos[slug]) {
      const poster = "/images/youtube/" + media.video.id + ".jpg";
      assert.ok(html.includes(poster));
      await access("dist" + poster);
      assert.equal(html.match(/youtube.com\/watch/g)?.length, 1);
      assert.ok(html.replaceAll("&amp;", "&").includes("watch?v=" + videos[slug]));
    }
    if (slug === "custom-vicidial" || slug === "call-center-dialer") {
      assert.equal(html.match(/<summary/g)?.length, slug === "custom-vicidial" ? 5 : 3);
    }
  });
}

test("Dialer screenshots follow the login, dashboard, reporting and campaign workflow", async () => {
  for (const slug of ["call-center-dialer", "custom-vicidial", "auto-dialer", "progressive-dialer", "power-dialer"]) {
    const gallery = serviceMedia[slug].gallery;
    assert.equal(gallery[0].label, "Admin login");
    assert.equal(gallery[1].label, slug === "power-dialer" ? "Live dashboard" : "Admin dashboard");
    assert.equal(gallery[2].label, "Agent login");
    assert.equal(gallery[3].label, slug === "power-dialer" ? "Agent portal" : "Agent dashboard");
    assert.match(gallery[4].label, /^Real-time report/);
    assert.match(gallery[5].label, /^Campaign /);
    for (const screen of gallery) {
      assert.ok(screen.image.startsWith(`/images/services/${slug}/`));
      const data = await readFile("dist" + screen.image);
      assert.equal(data.toString("ascii", 8, 12), "WEBP");
    }
  }
});

test("CRM dialer retains its original previews in order", async () => {
  for (const [i, screen] of serviceMedia["crm-dialer"].gallery.entries()) {
    assert.equal(screen.image, `/images/kingasterisk/service-crm-dialer-screen-${i + 1}.webp`);
    const data = await readFile("dist" + screen.image);
    assert.equal(data.toString("ascii", 8, 12), "WEBP");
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
      const image = `/images/kingasterisk/service-${slug}.webp`;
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
