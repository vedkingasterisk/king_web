import {articleBody, snapshot} from "./snapshot";
import { lazy, Suspense, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";

import { Navbar } from "./components/Navbar";
import { KingAsteriskPreloader } from "./components/KingAsteriskPreloader";
import { KingAsteriskParticleBackground } from "./components/KingAsteriskParticleBackground";
import { Footer } from "./components/Footer";
import { FloatingActions } from "./components/FloatingActions";
import { useInternalNavigation } from "./useInternalNavigation";

const CompanyPage = lazy(() => import("./components/CompanyPage"));
const HomePage = lazy(() => import("./components/HomePage"));
const ServicesPage = lazy(() => import("./components/ServicesPage"));
const SolutionsPage = lazy(() => import("./components/SolutionsPage"));
const PublicPage = lazy(() => import("./components/PublicPage"));
const BlogPage = lazy(() => import("./components/BlogPage"));
const PageMotion = lazy(() => import("./motion/PageMotion"));

const GuideProvider = lazy(() => import("./guide/GuideProvider"));

export function App() {
  const { companyPage, servicePage, solutionPage, publicPage, internal, path } = useInternalNavigation();
  const slug = companyPage?.slug || publicPage?.slug || servicePage?.slug || solutionPage?.slug ||
    (servicePage ? "services" : "solutions");

  const [ready, setReady] = useState(false);
  useEffect(() => {
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(() => setReady(true), { timeout: 1200 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(id);
  }, []);
  const home = path === "/" || path === "/index.html";
  const family = snapshot.article ? "article" : home ? "home" : companyPage ? "company" :
    servicePage ? "services" : solutionPage ? "solutions" : publicPage?.slug ?? "public";
  const showGuide = ready && window.self === window.top && !snapshot.private &&
    !new URLSearchParams(location.search).has("sectionPreview") &&
    (home || internal || snapshot.article) && snapshot.sections.websiteGuide?.enabled !== false &&
    !/^\/(?:admin|seo|login|staff|preview|embed|error|404)(?:\/|$)/i.test(path);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#041426] text-[#14263B]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-[#FF850B] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>

        <Navbar path={path} />
        <KingAsteriskPreloader />
        {!internal && !articleBody && <KingAsteriskParticleBackground />}

        <main id="main-content">
          <Suspense key={path} fallback={
            <div className="min-h-screen bg-pearl" role="status">
              <span className="sr-only">Loading {companyPage?.label ?? servicePage?.label ?? solutionPage?.label ?? publicPage?.label ?? "homepage"}</span>
            </div>
          }>
            {articleBody ? <div dangerouslySetInnerHTML={{__html:articleBody}} /> : companyPage ? <CompanyPage page={companyPage} />
              : servicePage ? <ServicesPage page={servicePage} />
              : solutionPage ? <SolutionsPage page={solutionPage} />
              : publicPage?.slug === "blog" ? <BlogPage page={publicPage.page} />
              : publicPage ? <PublicPage page={publicPage} />
              : <HomePage />}
            {(internal || articleBody) && <PageMotion slug={articleBody ? "article" : slug} />}
          </Suspense>
        </main>

        <Footer />
        <FloatingActions />
      </div>
      {showGuide && <Suspense fallback={null}>
        <GuideProvider path={path} family={family} slug={slug} />
      </Suspense>}
    </MotionConfig>
  );
}

export default App;
