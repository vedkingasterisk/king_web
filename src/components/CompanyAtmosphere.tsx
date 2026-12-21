import { useEffect, useRef } from "react";

export function CompanyAtmosphere({ tone }: { tone: "glass" | "pearl" | "daylight" }) {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = layer.current;
    if (!node || tone === "pearl") return;
    const observer = new IntersectionObserver(([entry]) => {
      node.classList.toggle("lit", entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [tone]);
  return <div ref={layer} aria-hidden="true" className={`company-light ${tone}`} />;
}
