import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { COMPANY_PAGES, getCompanyPage } from "./src/data/companyRoutes";
import { SERVICES_INDEX, SERVICE_PAGES, getServicePage, serviceHref } from "./src/data/serviceRoutes";
import { SOLUTIONS_INDEX, SOLUTION_PAGES, getSolutionPage, solutionHref } from "./src/data/solutionRoutes";
import { PROJECT_PAGES, PUBLIC_PAGES, blogHref, getPublicPage } from "./src/data/publicRoutes";
import { BLOG_PAGE_COUNT } from "./src/data/blogArchiveInfo";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "site-pages",
      enforce: "post",
      transformIndexHtml(html, context) {
        const pathname = (context.originalUrl ?? context.path).split("?")[0];
        const page = getCompanyPage(pathname) ?? getServicePage(pathname) ?? getSolutionPage(pathname) ?? getPublicPage(pathname);
        return page ? pageHtml(html, page) : html;
      },
      generateBundle(_options, bundle) {
        const index = bundle["index.html"];
        if (!index || index.type !== "asset" || typeof index.source !== "string") return;
        for (const page of [...COMPANY_PAGES, ...PUBLIC_PAGES]) {
          this.emitFile({
            type: "asset",
            fileName: `${page.slug}/index.html`,
            source: pageHtml(index.source, page),
          });
        }
        this.emitFile({type:"asset",fileName:"client-reviews/index.html",source:pageHtml(index.source,COMPANY_PAGES[2])});
        for (const page of PROJECT_PAGES) {
          this.emitFile({
            type: "asset",
            fileName: page.project.url.slice(1) + "index.html",
            source: pageHtml(index.source, page),
          });
        }
        for (const page of [SERVICES_INDEX, ...SERVICE_PAGES]) {
          this.emitFile({
            type: "asset",
            fileName: `${serviceHref(page.slug).slice(1)}index.html`,
            source: pageHtml(index.source, page),
          });
        }
        for (const page of [SOLUTIONS_INDEX, ...SOLUTION_PAGES]) {
          this.emitFile({
            type: "asset",
            fileName: `${solutionHref(page.slug).slice(1)}index.html`,
            source: pageHtml(index.source, page),
          });
        }
        for (let page = 2; page <= BLOG_PAGE_COUNT; page++) {
          this.emitFile({
            type: "asset",
            fileName: `${blogHref(page).slice(1)}index.html`,
            source: pageHtml(index.source, { ...PUBLIC_PAGES[1], page }),
          });
        }
        const homepage = Object.values(bundle).find((item) =>
          item.type === "chunk" && item.facadeModuleId?.endsWith("/src/components/HomePage.tsx"),
        );
        if (homepage?.type === "chunk") {
          // Avoid another network round trip for the home screen's static imports.
          // Do not follow dynamic imports such as motion effects or chat.
          const html = index.source;
          const imports = [homepage.fileName, ...homepage.imports]
            .filter(file => file.endsWith(".js") && !html.includes(`"/${file}"`))
            .map(file => `  <link rel="modulepreload" crossorigin href="/${file}">`)
            .join("\n");
          index.source = html.replace("</head>", imports + "\n  </head>");
        }
      },
    },
  ],
  server: {proxy: Object.fromEntries(['/assets/','/api/','/preview/','/admin/','/seo/','/blog/','/sitemap.xml','/feed.xml','/robots.txt'].map(prefix=>[prefix,{target:'http://127.0.0.1:4178'}]))},
  build: {
    rollupOptions: {input: {index: path.resolve(__dirname,'index.html'),staff:path.resolve(__dirname,'staff.html')}},
    sourcemap: false,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});

function pageHtml(html: string, page: { label: string; description: string; page?: number }) {
  const title = page.page && page.page > 1 ? `${page.label} Page ${page.page}` : page.label;
  if (page.page || "project" in page || PUBLIC_PAGES.some(item => item === page)) {
    html = html.replace("</head>", '<link rel="icon" href="/images/kingasterisk/king-logo-with-out-bg.webp"></head>');
  }
  const service = page === SERVICES_INDEX ? SERVICES_INDEX : SERVICE_PAGES.find(item => item === page);
  const solution = page === SOLUTIONS_INDEX ? SOLUTIONS_INDEX : SOLUTION_PAGES.find(item => item === page);
  if (solution) {
    html = html.replace("</head>", `<link rel="icon" href="/images/kingasterisk/king-logo-with-out-bg.webp">
    <link rel="canonical" href="https://kingasterisk.com${solutionHref(solution.slug)}"></head>`);
  }
  if (service) {
    html = html.replace("</head>", `<link rel="icon" href="/images/kingasterisk/king-logo-with-out-bg.webp">
    <link rel="canonical" href="https://kingasterisk.com${serviceHref(service.slug)}"></head>`);
  }
  const company=COMPANY_PAGES.find(item=>item===page);
  if(company){
    const url="https://kingasterisk.com/"+(company.slug==="clients-reviews"?"client-reviews":company.slug)+"/";
    const crumbs={"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"Home",item:"https://kingasterisk.com/"},{"@type":"ListItem",position:2,name:title,item:url}]};
    html=html.replace("</head>",`<link rel="icon" href="/images/kingasterisk/king-logo-with-out-bg.webp"><link rel="canonical" href="${url}">
    <meta property="og:title" content="${title} | KingAsterisk Technologies">
    <meta property="og:description" content="${page.description}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="https://kingasterisk.com/images/kingasterisk/about-1.webp">
    <script type="application/ld+json">${JSON.stringify(crumbs)}</script></head>`);
  }
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${title} | KingAsterisk Technologies</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*"/, `$1${page.description}"`)
    .replace(/^\s*<link rel="preload" as="image"[^>]*>\s*$/gm, "");
}
