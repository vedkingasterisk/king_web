import { test, after } from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const vite = await createServer({
  server: { middlewareMode: true, ws: false, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const load = name => vite.ssrLoadModule("/src/data/" + name + ".ts");
const { projects, themes, filterProjects, comparisonOptions } = await load("projectIndex");
const { portfolioSections } = await load("portfolioContent");
const { archiveSlice } = await load("articleIndex");
const { blogArchive } = await load("blogArchive");
const { BLOG_PAGE_COUNT } = await load("blogArchiveInfo");
const { BLOG_PAGE_SIZE, blogHref, getPublicPage } = await load("publicRoutes");
const { default: BlogPage } = await vite.ssrLoadModule("/src/components/BlogPage.tsx");
const { contactDraft } = await load("contactDraft");
const { SITE_META } = await load("siteData");

test("Portfolio keeps distinct destinations even when two entries share artwork", async () => {
  assert.equal(projects.length, 23);
  assert.equal(portfolioSections.length, 8);
  assert.equal(new Set(projects.map(p => p.url)).size, projects.length);
  assert.deepEqual(filterProjects(""), projects);
  const french = projects.find(p => p.url.includes("/portfolio-website/"));
  assert.equal(themes[6].image, french.image);
  assert.notEqual(themes[6].screen, french.screen);
  for (const project of projects) {
    await access("dist" + project.image);
    await access("dist" + project.screen);
  }
});

test("All project tours open on the site and include their original local screens", async () => {
  const {projectTours} = await load("projectTours");
  const {PortfolioProject} = await vite.ssrLoadModule("/src/components/PortfolioProject.tsx");
  for (const project of projects) {
    assert.match(project.url, /^\/portfolio(s|-website)\/[a-z0-9-]+\/$/);
    const slug = project.url.split("/").at(-2);
    for (const url of [project.url, project.url.slice(0,-1), project.url+"index.html"]) {
      assert.equal(getPublicPage(url).project, project);
    }
    const page = await readFile("dist" + project.url + "index.html","utf8");
    assert.ok(page.includes(project.title));
    const markup = renderToStaticMarkup(createElement(PortfolioProject, {project}));
    const tour = projectTours[slug];
    assert.ok(tour.length > 1);
    assert.equal(markup.match(/<option /g).length,tour.length);
    assert.doesNotMatch(markup,/href="https?:/);
    for (const [i,[title,description]] of tour.entries()) {
      assert.ok(title && description);
      await access(`dist/images/portfolio/${slug}/${i+1}.webp`);
    }
  }
});

test("Every filter preserves the source order and only distinct dialer themes can be paired", () => {
  assert.equal(themes.length, 15);
  for (const section of portfolioSections) {
    assert.deepEqual(filterProjects(section.title), section.projects);
    if (section.projects !== themes) assert.ok(section.projects.every(p => !themes.includes(p)));
  }
  for (const current of themes) {
    const choices = comparisonOptions(current);
    assert.equal(choices.length, 14);
    assert.ok(choices.every(p => p.url !== current.url && themes.includes(p)));
  }
});

test("The archive renders each source link once in order across every generated page", async () => {
  assert.equal(blogArchive.length, 394);
  assert.equal(BLOG_PAGE_SIZE, 6);
  assert.equal(BLOG_PAGE_COUNT, Math.ceil(blogArchive.length / BLOG_PAGE_SIZE));
  assert.equal(archiveSlice(BLOG_PAGE_COUNT).posts.length, 4);
  const seen = [];
  for (let page = 1; page <= BLOG_PAGE_COUNT; page++) {
    const path = blogHref(page);
    const html = await readFile("dist" + path + "index.html", "utf8");
    assert.ok(html.includes(`<title>Blog${page === 1 ? "" : " Page " + page} | KingAsterisk Technologies</title>`));
    assert.equal(getPublicPage(path + "index.html").page ?? 1, page);
    const rendered = renderToStaticMarkup(createElement(BlogPage, { page }));
    const links = [...rendered.matchAll(/<article\b[^>]*><a href="([^"]+)"/g)].map(m => m[1].replaceAll("&amp;", "&"));
    assert.deepEqual(links, archiveSlice(page).posts.map(p => p.url));
    const pagination = rendered.split('aria-label="Blog pages"')[1];
    assert.equal((pagination.match(/aria-current="page"/g) || []).length, 1);
    assert.ok(pagination.includes(`aria-label="Page ${page}" aria-current="page">${page}</span>`));
    seen.push(...links);
  }
  assert.equal(new Set(seen).size, blogArchive.length);
  assert.deepEqual(seen, blogArchive.map(p => p.url));
  assert.equal(getPublicPage(blogHref(BLOG_PAGE_COUNT + 1)), undefined);
});

test("Archive search combines all title and excerpt terms, paginates and clears to the browse page", () => {
  const query = "  vIcIdIaL   agent ";
  const expected = blogArchive.filter(p => ["vicidial","agent"].every(term =>
    (p.title + " " + p.excerpt).toLowerCase().includes(term)));
  const results = archiveSlice(33, query);
  assert.ok(results.pages > 1);
  assert.deepEqual(results.posts, expected.slice(0, BLOG_PAGE_SIZE));
  assert.deepEqual(archiveSlice(33, query, 2).posts, expected.slice(BLOG_PAGE_SIZE, 2 * BLOG_PAGE_SIZE));
  assert.equal(archiveSlice(33, "ViciPhone WebRTC").posts[0].url, blogArchive[0].url);
  assert.equal(archiveSlice(33, "zzzzznoresults").total, 0);
  assert.equal(archiveSlice(33, "   ", 2).current, 33);
});

test("Both inquiry draft actions round-trip reserved characters and skip empty messages", () => {
  const inquiry = { name:"Test + A & B", email:"qa+test@example.com", phone:"+1 202 555 0102", message:"A & B? #4 = 50%\nગુજરાતી" };
  const { mailtoHref, whatsappHref } = contactDraft(inquiry);
  const mail = new URL(mailtoHref);
  const whatsapp = new URL(whatsappHref);
  const body = `Name: ${inquiry.name}\nEmail: ${inquiry.email}\nPhone: ${inquiry.phone}\nMessage: ${inquiry.message}`;
  assert.equal(mail.pathname, SITE_META.email);
  assert.equal(mail.searchParams.get("subject"), "Website Inquiry from " + inquiry.name);
  assert.equal(mail.searchParams.get("body"), body);
  assert.equal(whatsapp.origin + whatsapp.pathname, SITE_META.whatsapp.href);
  assert.equal(whatsapp.searchParams.get("text"), "Hello KingAsterisk,\n" + body);
  assert.ok(!contactDraft({...inquiry, message:""}).mailtoHref.includes("Message"));
});
