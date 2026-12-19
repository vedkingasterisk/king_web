import { ArrowDown } from "lucide-react";

export const publicWrap = "mx-auto w-full max-w-[1320px] px-4 sm:px-8 lg:px-12";
export const publicHeading = "font-display text-[clamp(1.8rem,3.4vw,3.2rem)] font-bold leading-tight tracking-tight text-midnight";
export const publicButton = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-brand px-5 py-2.5 text-sm font-bold text-midnight transition-colors hover:bg-amber-brand";
export const publicOutline = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-royal/25 bg-white/60 px-4 py-2.5 text-sm font-bold text-royal transition-colors hover:bg-ice";

export function PublicPageHero({
  title, description, image, destination, action, layout,
}: {
  title: string;
  description: string;
  image?: string;
  destination: string;
  action: string;
  layout: "product" | "integration" | "support";
}) {
  return (
    <section className="editorial-hero pt-32 pb-12 sm:pt-36 sm:pb-16" data-layout={layout}>
      <div className={`${publicWrap} editorial-hero-grid`}>
        <div className="public-hero-copy">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-ice">
            <a href="/" className="hover:text-white">Home</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{title}</span>
          </nav>
          <h1 className="mt-5 font-display text-[clamp(2.8rem,7vw,5.5rem)] font-bold leading-none tracking-[-.06em]">{title}</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-ice sm:text-xl">{description}</p>
          <a href={destination} className={`${publicButton} mt-6`}>{action}<ArrowDown className="size-4" aria-hidden="true" /></a>
        </div>
        {image && <img src={image} alt="" fetchPriority="high" decoding="async" className={`editorial-art aspect-[16/9] w-full ${layout === "support" ? "object-cover object-top" : "object-contain"}`} />}
      </div>
    </section>
  );
}
