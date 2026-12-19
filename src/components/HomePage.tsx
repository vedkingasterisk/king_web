import { useEffect, useRef } from "react";
import { HeroSection } from "./HeroSection";
import { AboutSection } from "./AboutSection";
import { SolutionsBento } from "./SolutionsBento";
import { LiveDemoBanner } from "./LiveDemoBanner";
import { AsteriskSection } from "./AsteriskSection";
import { VicidialShowcase } from "./VicidialShowcase";
import { CrmIntegrationSection } from "./CrmIntegrationSection";
import { WebphoneSection } from "./WebphoneSection";
import { StatsSection } from "./StatsSection";
import { VideoSection } from "./VideoSection";
import { TechnologiesSection } from "./TechnologiesSection";
import { IndustriesSection } from "./IndustriesSection";
import { ServerPurchaseSection } from "./ServerPurchaseSection";
import { TestimonialsSection } from "./TestimonialsSection";
import { LatestUpdatesSection } from "./LatestUpdatesSection";
import { SubmitRequestSection } from "./SubmitRequestSection";

export default function HomePage() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const hash = window.location.hash.slice(1);
    if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: "instant" });
    const desktop = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    if (!root || !desktop.matches) return;

    let cancelled = false;
    let stop: (() => void) | undefined;
    const start = () => {
      void import("../utils/startScrollEffects")
        .then(({ startScrollEffects }) => {
          if (!cancelled && desktop.matches) stop = startScrollEffects(root);
        })
        .catch(() => {
          // Native scrolling remains available if the optional effects cannot load.
        });
    };

    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", start);
      stop?.();
    };
  }, []);

  return (
    <div ref={rootRef}>
      <HeroSection />
      <AboutSection />
      <SolutionsBento />
      <LiveDemoBanner />
      <AsteriskSection />
      <VicidialShowcase />
      <CrmIntegrationSection />
      <WebphoneSection />
      <StatsSection />
      <VideoSection />
      <TechnologiesSection />
      <IndustriesSection />
      <ServerPurchaseSection />
      <TestimonialsSection />
      <LatestUpdatesSection />
      <SubmitRequestSection />
    </div>
  );
}
