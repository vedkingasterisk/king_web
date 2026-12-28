import {
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Headphones,
  Layers3,
  Network,
  Plus,
  Quote,
  Search,
} from "lucide-react";
import {
  aboutPhotos,
  careerPhotos,
  clientReviews,
  companyPhoto,
  cultureEvents,
  faqGroups,
  teamGroups,
} from "../data/companyContent";
import { COMPANY_PAGES, type CompanyPageInfo } from "../data/companyRoutes";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  story,
  products,
  jobs,
  careerIntro,
  partner,
  anniversary,
} from "../data/companyDetails";
import "../company.css";
import { CultureGallery } from "./CultureGallery";
import { EnterView } from "./EnterView";
import { CompanyAtmosphere } from "./CompanyAtmosphere";

const container = "mx-auto w-full max-w-[1400px] px-4 sm:px-8 lg:px-12";
const sectionTitle =
  "font-display text-3xl font-bold leading-tight tracking-tight text-midnight sm:text-4xl";
const card = "page-surface border p-5 sm:p-7";
const primaryLink =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-royal px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-midnight";
const secondaryLink =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-royal/25 px-5 py-3 text-sm font-semibold text-royal transition-colors hover:bg-ice";
const contact = "/#submit-request";
const brochure = "/documents/kingasterisk-brochure.pdf";
const featuredReview =
  clientReviews.find(({ name }) => name.startsWith("Michael R.")) ??
  clientReviews[0];
const orderedReviews = [
  featuredReview,
  ...clientReviews.filter((review) => review !== featuredReview),
];
const REVIEW_PAGE_SIZE = 16;
const clientLogos = [
  { name: "YehloSoft", image: "/images/kingasterisk/review-yehlosoft-l.webp" },
  { name: "Talk Smart", image: "/images/kingasterisk/review-talk-smart.webp" },
];

function Section({ title, children, layout = false }: { title: string; children: ReactNode; layout?: boolean }) {
  return (
    <motion.section layout={layout ? "position" : false}>
      <div>
        <h2 className={sectionTitle}>{title}</h2>
      </div>
      <div className="mt-7 sm:mt-9">{children}</div>
    </motion.section>
  );
}

function SearchField({
  guideId,
  label,
  value,
  onChange,
}: {
  guideId: "reviews" | "faq";
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid max-w-md gap-2 text-sm font-semibold text-midnight">
      {label}
      <span className="relative">
        <Search
          className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-slate-500"
          aria-hidden="true"
        />
        <input
          data-guide-id={guideId}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-11 w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-base font-normal text-slate-dark"
        />
      </span>
    </label>
  );
}

function Counter({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <dt className="text-sm font-medium">{label}</dt>
      <dd className="mt-1 text-3xl font-bold text-royal tabular-nums">
        <span data-count={value}>{value.toLocaleString("en-US")}</span>+
      </dd>
    </div>
  );
}

function About() {
  const timeline = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = timeline.current;
    if (!list) return;
    const steps = Array.from(list.querySelectorAll("li"));
    const observer = new IntersectionObserver(entries => {
      const current = entries.find(entry => entry.isIntersecting);
      if (!current) return;
      const index = steps.indexOf(current.target.closest("li")!);
      steps.forEach((step, i) => step.classList.toggle("current", i === index));
      list.style.setProperty("--progress", String(index / (steps.length - 1)));
    }, {rootMargin: `-${innerHeight * .38}px 0px -${innerHeight * .45}px`});
    steps.forEach(step => observer.observe(step.querySelector("summary") ?? step));
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <section id="about-overview" className="space-y-6">
        <h2 className={sectionTitle}>{story.intro[0]}</h2>
        <p>{story.intro[2]}</p>
        <ul data-guide-id="expertise" className="grid gap-4 border-y border-slate-200 py-6 sm:grid-cols-2 lg:grid-cols-4">
          {story.strengths.map((s, i) => {
            const Icon = [Network, Layers3, Check, Headphones][i];
            return (
              <li className="flex items-center gap-3 font-semibold" key={s}>
                <Icon className="text-orange-500" />
                {s}
              </li>
            );
          })}
        </ul>
      </section>
      <section className="grid items-start gap-10 md:grid-cols-2">
        <div className="md:sticky md:top-32">
          <h2 className={sectionTitle}>Our History</h2>
          <p className="my-5">{story.history}</p>
          <img
            src={aboutPhotos[1]}
            className="mx-auto max-h-80"
            loading="lazy"
            alt="KingAsterisk contact center expertise"
          />
        </div>
        <ol ref={timeline} className="journey">
          {story.milestones.map(([title, text], i) => (
            <li key={title}>
              <details open={i === 0}>
                <summary data-guide-id="timeline">{title}</summary>
                <p>{text}</p>
              </details>
            </li>
          ))}
        </ol>
      </section>
      {story.sections.map(({ title, text, href, label }, i) => (
        <EnterView
          key={title}
          as="section"
          className="grid items-center gap-9 border-t border-slate-200 pt-10 md:grid-cols-2 lg:gap-20"
        >
          <div className={i === 2 ? "md:order-last" : ""}>
            <h2 className={sectionTitle}>{title}</h2>
            <p className="mt-5">{text}</p>
            <a href={href} className={secondaryLink + " mt-6"}>
              {label}
              <ArrowRight size={16} />
            </a>
          </div>
          {i === 1 ? (
            <div className="ambient-host relative grid grid-cols-2 gap-x-6 gap-y-24 py-12">
              <svg
                className="absolute inset-0 h-full w-full"
                viewBox="0 0 400 200"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path
                  d="M100 40 Q100 100 200 100 T300 160 M300 40 Q300 100 200 100 T100 160"
                  fill="none"
                  stroke="#65b7ea"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                  className="route"
                />
              </svg>
              <Network className="absolute top-1/2 left-1/2 size-14 -translate-1/2 rounded-full bg-royal p-3 text-white" />
              {story.social.map(([name, url]) => (
                <a
                  key={name}
                  href={url}
                  className={secondaryLink + " relative bg-white"}
                >
                  {name}
                </a>
              ))}
            </div>
          ) : (
            <div>
              <img
                loading="lazy"
                alt={title}
                className="mx-auto max-h-96"
                src={aboutPhotos[i === 0 ? 2 : 4]}
              />
              {i === 0 && (
                <ol className="deployment flex flex-wrap justify-between gap-2 pt-5 text-sm font-bold">
                  {[
                    "Concept",
                    "Design",
                    "Development",
                    "Integration",
                    "Deployment",
                  ].map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </EnterView>
      ))}
    </>
  );
}

function Team() {
  const [department, setDepartment] = useState("");
  const visible = department
    ? teamGroups.filter(({ title }) => title === department)
    : teamGroups;

  return (
    <>
      <div className="staff-tabs" role="group" aria-label="Departments">
        {["", ...teamGroups.map(group => group.title)].map(title => (
          <button data-guide-id="department" key={title} aria-pressed={department === title} onClick={() => {
            setDepartment(title);
            document.querySelector(".departments")?.scrollIntoView();
          }}>
            {title || "All departments"}
            {department === title && <motion.span data-indicator="" layoutId="department-line" transition={{duration: .32}} />}
          </button>
        ))}
      </div>
      <label
        className={`${card} lg:hidden lg:sticky lg:top-24 z-10 bg-white flex flex-wrap items-center justify-between gap-3 font-semibold text-midnight`}
      >
        Browse by department
        <select data-guide-id="department"
          value={department}
          onChange={(event) => {
            setDepartment(event.target.value);
            document.querySelector(".departments")?.scrollIntoView();
          }}
          className="min-h-11 w-full rounded-xl border border-royal/20 bg-pearl px-3 text-sm text-royal sm:w-auto sm:min-w-64"
        >
          <option value="">All departments</option>
          {teamGroups.map(({ title }) => (
            <option key={title} value={title}>
              {title}
            </option>
          ))}
        </select>
      </label>
      <div className="departments">
        {visible.map(({ title, members }) => (
          <Section layout
            key={title}
            title={title}
          >
            {!members.length && (
              <p>There are no profiles listed for this department.</p>
            )}
            <ul
              className={`grid grid-cols-1 items-start gap-5 min-[420px]:grid-cols-2 ${title === "Executive Team" ? "max-w-5xl sm:grid-cols-[1.2fr_1fr]" : "md:grid-cols-3 lg:grid-cols-5"}`}
            >
              {members.map((person, index) => (
                <li
                  key={person.name}
                  className={`group overflow-hidden border-b border-slate-200 ${title === "Executive Team" && index === 1 ? "sm:mt-12" : ""}`}
                >
                  <div className="overflow-hidden bg-ice">
                    <img
                      src={person.image}
                      alt={person.name}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/5] w-full object-cover object-[center_35%] transition-transform duration-500 motion-safe:group-hover:scale-[1.035]"
                    />
                  </div>
                  <div className="py-4">
                    <h3 className="font-display text-xl font-bold text-midnight">
                      {person === teamGroups[0].members[0] ? (
                        <a
                          className="hover:underline"
                          href="https://kingasterisk.com/staff/kashyap-patel/"
                        >
                          {person.name} ↗
                        </a>
                      ) : (
                        person.name
                      )}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">{person.role}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        ))}
      </div>
    </>
  );
}

const countryOf = (name: string) =>
  name
    .split(" · ")[1]
    .trim()
    .replace(/^U\.S\.A?$|^United-States$/, "United States")
    .replace("United-Kingdom", "United Kingdom")
    .replace(/^./, (s) => s.toUpperCase());
function Reviews() {
  const [country, setCountry] = useState("");
  const [projectFilter, setProject] = useState("");
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(REVIEW_PAGE_SIZE);
  const [story, setStory] = useState(0);
  const term = search.trim().toLowerCase();
  const filtered = orderedReviews.filter(
    ({ name, project, quote }) =>
      (!country || countryOf(name) === country) &&
      (!projectFilter || project === projectFilter) &&
      [name, project, quote].some((value) =>
        value.toLowerCase().includes(term),
      ),
  );

  function updateSearch(value: string) {
    setSearch(value);
    setVisibleCount(REVIEW_PAGE_SIZE);
  }

  return (
    <Section title="What Our Clients Say">
      <div className="mb-9 border-y border-slate-200 py-6 sm:py-9">
        <figure
          key={story}
          className="solution-state-change"
          aria-live="polite"
        >
          <Quote className="size-7 text-royal" aria-hidden="true" />
          <blockquote className="mt-3 max-w-4xl font-display text-xl leading-relaxed font-semibold text-midnight sm:text-3xl">
            {orderedReviews[story].quote}
          </blockquote>
          <figcaption className="mt-6 flex items-center gap-4 text-sm text-slate-700">
            {orderedReviews[story].avatar && <img src={orderedReviews[story].avatar} alt="" className="size-14 rounded-lg object-contain" />}
            {orderedReviews[story].name} · {orderedReviews[story].project}
          </figcaption>
        </figure>
        <div className="mt-6 h-0.5 bg-ice">
          <motion.div className="h-full origin-left bg-[#FF850B]" animate={{scaleX:(story+1)/orderedReviews.length}} />
        </div>
        <div
          className="mt-4 flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Featured client reviews"
        >
          <button
            type="button"
            className="demo-control"
            onClick={() =>
              setStory(
                (story + orderedReviews.length - 1) % orderedReviews.length,
              )
            }
            aria-label="Previous featured review"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <span
            role="status"
            className="px-2 text-sm tabular-nums text-slate-600"
          >
            {story + 1} / {orderedReviews.length}
          </span>
          <button
            type="button"
            className="demo-control"
            onClick={() => setStory((story + 1) % orderedReviews.length)}
            aria-label="Next featured review"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="page-surface page-surface-alt flex flex-wrap items-end justify-between gap-4 rounded-3xl border p-5 sm:p-7">
        <div className="grid gap-3">
          <SearchField
            guideId="reviews"
            label="Search reviews"
            value={search}
            onChange={updateSearch}
          />
          <p role="status" className="text-sm text-slate-600">
            {filtered.length > visibleCount
              ? `Showing ${visibleCount} of `
              : ""}
            {filtered.length} {filtered.length === 1 ? "review" : "reviews"}
          </p>
        </div>
        <div
          role="group"
          aria-label="Filter reviews by client"
          className="flex flex-wrap gap-2"
        >
          {clientLogos.map(({ name, image }) => (
            <button
              key={name}
              type="button"
              aria-label={`Show reviews from ${name}`}
              aria-pressed={term === name.toLowerCase()}
              onClick={() =>
                updateSearch(term === name.toLowerCase() ? "" : name)
              }
              className="grid min-h-16 w-24 place-items-center rounded-xl border border-royal/15 bg-white p-2 hover:border-royal aria-pressed:border-royal aria-pressed:ring-1 aria-pressed:ring-royal"
            >
              <img
                src={image}
                alt={name}
                width={72}
                height={46}
                loading="lazy"
                className="h-11 w-[72px] object-contain"
              />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {["Country", "Project"].map((label, i) => (
          <label key={label} className="min-w-0 text-sm font-semibold">
            {label}
            <select data-guide-id="filter"
              className="mt-2 block w-full rounded-xl border border-slate-300 bg-white p-3"
              value={i ? projectFilter : country}
              onChange={(e) => {
                (i ? setProject : setCountry)(e.target.value);
                setVisibleCount(REVIEW_PAGE_SIZE);
              }}
            >
              <option value="">All {i ? "projects" : "countries"}</option>
              {[
                ...new Set(
                  clientReviews.map((r) => (i ? r.project : countryOf(r.name))),
                ),
              ]
                .sort()
                .map((v) => (
                  <option key={v}>{v}</option>
                ))}
            </select>
          </label>
        ))}
      </div>
      {filtered.length === 0 && (
        <p className="mt-5 text-slate-700">No reviews match your search.</p>
      )}
      <div className="mt-7 gap-5 lg:columns-2">
        {filtered
          .slice(0, visibleCount)
          .map(({ name, project, quote, avatar }, index) => {
            const featured = index === 0 && !term;
            const highlighted = index === 1 && !term;
            const [client, location] = name.split(" · ");
            const logo = clientLogos.find((entry) => entry.image === avatar);
            return (
              <EnterView
                as="figure"
                key={`${name}-${project}-${index}`}
                delay={(index % 2) * 0.07}
                className={`mb-5 break-inside-avoid flex flex-col gap-5 rounded-3xl border p-6 shadow-[0_16px_40px_-30px_rgba(4,20,38,.35)] sm:p-8 ${featured ? "page-dark border-royal/20 text-white lg:p-10" : highlighted ? "page-surface page-surface-warm lg:p-10" : index % 2 ? "page-surface page-surface-alt" : "page-surface"}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <Quote
                    className={`size-8 shrink-0 ${featured ? "text-sky-brand" : "text-royal/55"}`}
                    aria-hidden="true"
                  />
                  <p
                    className={`max-w-[75%] rounded-xl px-3 py-1.5 text-sm font-semibold ${featured ? "bg-white/10 text-ice" : "bg-royal/7 text-royal"}`}
                  >
                    {project}
                  </p>
                </div>
                <blockquote
                  className={`mb-2 grow max-w-prose font-display font-semibold leading-relaxed ${featured || highlighted ? "text-xl sm:text-2xl" : "text-lg text-slate-dark sm:text-xl"}`}
                >
                  {quote}
                </blockquote>
                <figcaption
                  className={`flex items-center gap-4 border-t pt-5 ${featured ? "border-white/15" : "border-royal/10"}`}
                >
                  {logo ? (
                    <img
                      src={logo.image}
                      alt={logo.name}
                      width={70}
                      height={54}
                      loading="lazy"
                      decoding="async"
                      className="h-[54px] w-[70px] shrink-0 rounded-xl border border-royal/10 bg-white p-1.5 object-contain"
                    />
                  ) : avatar ? (
                    <img
                      src={avatar}
                      alt=""
                      width={52}
                      height={52}
                      loading="lazy"
                      decoding="async"
                      className="size-[52px] shrink-0 rounded-full bg-ice object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="grid size-[52px] shrink-0 place-items-center rounded-full bg-royal/10 font-semibold text-royal"
                    >
                      {client
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((word) => word.charAt(0))
                        .join("")}
                    </span>
                  )}
                  <div>
                    <p
                      className={`font-semibold ${featured ? "text-white" : "text-midnight"}`}
                    >
                      {client}
                    </p>
                    {location && (
                      <p
                        className={`text-sm ${featured ? "text-ice" : "text-slate-600"}`}
                      >
                        {location}
                      </p>
                    )}
                  </div>
                </figcaption>
              </EnterView>
            );
          })}
      </div>
      {filtered.length > visibleCount && (
        <button
          type="button"
          onClick={() => setVisibleCount((count) => count + REVIEW_PAGE_SIZE)}
          className={`${secondaryLink} mt-7`}
        >
          Show more reviews{" "}
          <ChevronDown className="size-4" aria-hidden="true" />
        </button>
      )}
    </Section>
  );
}

function Pricing() {
  const [active, setActive] = useState(0);
  const product = products[active];
  const reduced = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  useLayoutEffect(() => {
    const node = panel.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setHeight(node.offsetHeight));
    observer.observe(node);
    return () => observer.disconnect();
  }, [active]);
  return (
    <section className="ambient-host relative">
      <div
        role="group"
        aria-label="Select product"
        className="relative mx-auto grid max-w-5xl grid-cols-2 rounded-2xl border border-slate-200 bg-white p-1 md:grid-cols-4"
      >
        {products.map(({ name }, i) => (
          <button data-guide-id="product"
            key={name}
            className="relative isolate min-h-14 rounded-xl px-2 py-4 text-sm font-semibold aria-pressed:text-white"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
          >
            {i === active && (
              <motion.span
                layoutId="active-product"
                transition={{ duration: 0.28 }}
                className="absolute inset-0 -z-10 rounded-xl bg-royal"
              />
            )}
            {name}
          </button>
        ))}
      </div>
      <h2 className="sr-only" aria-live="polite">
        {product.name}
      </h2>
      <motion.div animate={{height: height ?? "auto"}} transition={{duration:reduced ? 0 : .38}} style={{overflow:"clip",position:"relative"}}>
      <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        ref={panel}
        initial={{opacity:0}}
        animate={{opacity:1}}
        exit={{opacity:0}}
        transition={{duration:reduced ? 0 : .3,ease:[.22,1,.36,1]}}
        className="plans grid items-stretch gap-5 md:grid-cols-3"
        key={active}
      >
        {product.plans.map(({ title, price, period, features, href }, index) => (
          <EnterView
            delay={index * .075}
            key={title}
            className={card + " flex flex-col bg-white only:md:col-start-2"}
          >
            <h3 data-guide-id="features" className="text-sm font-bold tracking-wider text-royal">
              {title}
            </h3>
            <p className="my-5 flex flex-wrap items-baseline gap-2">
              <strong className="text-4xl font-bold tracking-tight">
                ${price}
              </strong>
              <span className="text-sm">{period}</span>
            </p>
            <ul className="mb-7 grow border-t border-slate-200 pt-5 text-sm">
              {features.map((f) => (
                <li key={f} className="flex gap-2 py-1.5">
                  <Check className="size-5 shrink-0 text-orange-500" />
                  {f}
                </li>
              ))}
            </ul>
            <a
              href={href}
              target="_blank"
              rel="noopener"
              className={primaryLink}
            >
              Buy Now <ArrowUpRight size={16} />
            </a>
          </EnterView>
        ))}
      </motion.div>
      </AnimatePresence>
      </motion.div>
    </section>
  );
}

function Career() {
  const [role, setRole] = useState(jobs[0].title);
  const [status, setStatus] = useState("");
  const [resume, setResume] = useState("");
  const [busy, setBusy] = useState(false);
  const endpoint = (import.meta as ImportMeta & { env: Record<string, string> })
    .env.VITE_APPLICATION_ENDPOINT || "/api/v1/applications";
  async function apply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = new FormData(form);
    if (!endpoint) {
      setStatus(
        "Attach your résumé in your email app before sending. If it did not open, email king@kingasterisk.com.",
      );
      window.location.href =
        "mailto:king@kingasterisk.com?subject=" +
        encodeURIComponent("Application for " + role) +
        "&body=" +
        encodeURIComponent(
          ["your-name", "your-email", "phone", "message"]
            .map((k) => fields.get(k))
            .join("\n"),
        );
      return;
    }
    setBusy(true);
    setStatus("Submitting…");
    try {
      const local = endpoint === "/api/v1/applications";
      const res = await fetch(endpoint, { method: "POST", headers: local ? {"X-King":"1"} : {}, body: fields });
      if (!res.ok || (await res.json()).status !== (local ? "received" : "mail_sent")) throw Error();
      setStatus(local ? "Application received." : "Application sent.");
      form.reset();
      setResume("");
    } catch {
      setStatus(
        "Submission could not be confirmed. Please contact king@kingasterisk.com.",
      );
    } finally {
      setBusy(false);
    }
  }
  const input =
    "mt-1 block min-h-11 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 font-normal";
  return (
    <>
      <section className="grid items-start gap-10 md:grid-cols-[1fr_1.5fr]">
        <div className="md:sticky md:top-36">
          <h2 className={sectionTitle}>{careerIntro[2]}</h2>
          <p className="my-4">{careerIntro[3]}</p>
          <a href="/contact/" className={secondaryLink}>
            View Open Details!
          </a>
        </div>
        <div>
          <h3 className="mb-6 text-xl font-bold">{careerIntro[4]}</h3>
          {jobs.map(({ title, body }) => (
            <details key={title} className="border-b border-slate-200 py-5">
              <summary data-guide-id="job" className="flex justify-between text-xl">
                {title}
                <Plus />
              </summary>
              {body.map((p, i) =>
                title === jobs[0].title && [0, 4, 10, 15, 21].includes(i) ? (
                  <h4 key={p} className="mt-6 font-bold text-royal">
                    {p}
                  </h4>
                ) : (
                  <p key={p} className="mt-3">
                    {p}
                  </p>
                ),
              )}
              <a data-guide-id="apply"
                href="#apply"
                onClick={(event) => {
                  event.preventDefault();
                  setRole(title);
                  document.getElementById("apply")?.scrollIntoView({
                    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
                  });
                  document.querySelector<HTMLSelectElement>("#apply select")?.focus({preventScroll:true});
                  setStatus("");
                }}
                className={primaryLink + " mt-6"}
              >
                Apply for {title}
              </a>
            </details>
          ))}
          <nav
            aria-label="Job pages"
            className="mt-6 flex justify-center gap-5"
          >
            <button disabled aria-label="Previous page">
              ‹
            </button>
            <span aria-current="page">1</span>
            <button disabled aria-label="Next page">
              ›
            </button>
          </nav>
        </div>
      </section>
      <section className="grid items-start gap-10 lg:grid-cols-2">
        <div>
          <h2 className={sectionTitle}>Why Join Us?</h2>
          <ul className="mt-7 grid gap-6 sm:grid-cols-2">
            {[
              "Impactful Work",
              "Growth Opportunities",
              "Collaborative Culture",
              "Competitive Benefits",
              "Work-Life Balance",
              "Culture of Recognition",
            ].map((s, i) => (
              <li key={s} className="font-semibold">
                <img
                  src={careerPhotos[i + 1]}
                  alt=""
                  width="56"
                  height="56"
                  className="mb-3"
                />
                {s}
              </li>
            ))}
          </ul>
        </div>
        <form
          id="apply"
          className={card + " grid min-w-0 gap-5 bg-pearl font-semibold"}
          onSubmit={apply}
        >
          <h2 data-guide-id="application" className={sectionTitle}>Apply for this position</h2>
          <label>
            Role
            <select
              className={input}
              name="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              {jobs.map((j) => (
                <option key={j.title}>{j.title}</option>
              ))}
            </select>
          </label>
          <label>
            Your Name
            <input
              className={input}
              required
              maxLength={400}
              name="your-name"
              autoComplete="name"
            />
          </label>
          <label>
            Email
            <input
              className={input}
              required
              maxLength={400}
              type="email"
              name="your-email"
              autoComplete="email"
            />
          </label>
          <label>
            Phone (10 digits)
            <input
              className={input}
              required
              pattern="[0-9]{10}"
              maxLength={10}
              type="tel"
              name="phone"
              autoComplete="tel"
            />
          </label>
          <label>
            Message
            <textarea
              className={input}
              required
              maxLength={2000}
              name="message"
              rows={4}
            />
          </label>
          <label>
            Résumé (optional PDF or TXT)
            <input
              type="file"
              className={input}
              accept=".pdf,.txt"
              name="your-file"
              onChange={(e) => {
                setResume(e.target.files?.[0]?.name ?? "");
                e.target.setCustomValidity(
                  e.target.value && !/\.(pdf|txt)$/i.test(e.target.value)
                    ? "Choose a PDF or TXT file."
                    : "",
                );
              }}
            />
            <span role="status" className="text-sm text-royal">{resume && "Selected file · " + resume}</span>
          </label>
          {!endpoint && (
            <p className="text-sm font-normal">
              Online submission is unavailable. Attach the file manually to your
              email draft or{" "}
              <a
                className="underline"
                href="https://kingasterisk.com/career/#wpcf7-f5049-p5050-o1"
              >
                apply on the original site
              </a>
              .
            </p>
          )}
          <input hidden name="website" tabIndex={-1} autoComplete="off" />
          <button disabled={busy} className={primaryLink}>
            {endpoint ? "Submit" : "Open email draft"}
          </button>
          <p role="status">{status}</p>
        </form>
      </section>
    </>
  );
}

const questionId = (q: string) =>
  "faq-" +
  q
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
function Faq() {
  const list = useRef<HTMLDivElement>(null);
  function expand(open: boolean) {
    list.current?.querySelectorAll("details").forEach((d) => (d.open = open));
  }
  useLayoutEffect(() => {
    function reveal() {
      const el = document.getElementById(location.hash.slice(1));
      if (el instanceof HTMLDetailsElement) {
        el.open = true;
        el.scrollIntoView({ behavior: "instant" });
      }
    }
    // Let the lazy route replace its fallback before scrolling to a deep link.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(reveal);
    });
    window.addEventListener("hashchange", reveal);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", reveal);
    };
  }, []);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const term = search.trim().toLowerCase();
  const groups = faqGroups
    .filter(({ title }) => !category || title === category)
    .map((group) => ({
      ...group,
      questions: group.questions.filter(({ question, answer }) =>
        `${group.title} ${question} ${answer}`.toLowerCase().includes(term),
      ),
    }))
    .filter((group) => group.questions.length);
  const total = groups.reduce((sum, group) => sum + group.questions.length, 0);

  function highlight(text: string) {
    if (!term) return text;
    const parts: ReactNode[] = [];
    const lower = text.toLowerCase();
    let start = 0;
    for (
      let match = lower.indexOf(term);
      match >= 0;
      match = lower.indexOf(term, start)
    ) {
      parts.push(
        text.slice(start, match),
        <mark key={match}>{text.slice(match, match + term.length)}</mark>,
      );
      start = match + term.length;
    }
    parts.push(text.slice(start));
    return parts;
  }

  return (
    <div ref={list} className="knowledge mx-auto grid w-full max-w-6xl gap-8">
      <div className="z-20 bg-white py-3 lg:sticky lg:top-24">
        <SearchField
          guideId="faq"
          label="Search questions"
          value={search}
          onChange={setSearch}
        />
        <div
          role="group"
          aria-label="Filter questions by topic"
          className="mt-4 flex flex-wrap gap-x-1 border-b border-slate-200"
        >
          {["", ...faqGroups.map(({ title }) => title)].map((topic) => (
            <button
              key={topic}
              type="button"
              aria-pressed={category === topic}
              onClick={() => setCategory(topic)}
              className="transition-colors min-h-11 border-b-2 border-transparent px-3 text-left text-sm font-semibold text-slate-700 hover:bg-ice aria-pressed:border-royal aria-pressed:text-royal"
            >
              {category === topic && <motion.span data-indicator="" layoutId="topic-line" transition={{duration:.32}} />}
              {topic || "All topics"}
            </button>
          ))}
        </div>
        <p role="status" className="mt-3 text-sm text-slate-600">
          {total
            ? `${total} ${total === 1 ? "question" : "questions"}`
            : "No questions match your search."}
        </p>
      </div>
      <div className="flex gap-3">
        <button onClick={() => expand(true)} className={secondaryLink}>
          Expand all
        </button>
        <button onClick={() => expand(false)} className={secondaryLink}>
          Collapse all
        </button>
      </div>
      <div className="answers">
      {!total && (
        <div>
          <p className="text-slate-700">
            Try a broader term or search all topics.
          </p>
          <button
            type="button"
            className={`${secondaryLink} mt-4`}
            onClick={() => {
              setSearch("");
              setCategory("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      {groups.map(({ title, questions, image }) => (
        <section
          key={title}
          className="grid gap-3 md:grid-cols-[.7fr_2fr] md:gap-8"
        >
          <div>
            <h2 className="font-display text-xl font-bold text-midnight">
              {title}
            </h2>
            <img
              loading="lazy"
              src={image}
              alt={title}
              className="mt-3 h-32 object-contain"
            />
          </div>
          <div className="border-t border-slate-200">
            {questions.map(({ question, answer }) => (
              <details
                id={questionId(question)}
                  open={typeof location !== "undefined" && location.hash === "#" + questionId(question)}
                key={question}
                className="editorial-faq-item group border-b border-slate-200"
              >
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-4 font-semibold text-midnight hover:text-royal [&::-webkit-details-marker]:hidden">
                  <span>{highlight(question)}</span>
                  <Plus
                    className="size-5 shrink-0 text-royal group-open:[&>path:last-child]:opacity-0"
                    aria-hidden="true"
                  />
                </summary>
                <p className="max-w-prose pb-5 leading-relaxed text-slate-700">
                  {highlight(answer)}
                </p>
                <a
                  className="mb-4 inline-block text-sm font-bold text-royal underline"
                  href="/contact/"
                >
                  Contact Us
                </a>
              </details>
            ))}
          </div>
        </section>
      ))}
      <section className="border-t border-slate-200 py-6">
        <h2 className="font-display text-2xl font-bold text-midnight">
          Still have a question?
        </h2>
        <a href="/contact/" className={`${secondaryLink} mt-4`}>
          Contact support <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </section>
    </div>
    </div>
  );
}

function Brochure() {
  const [preview, setPreview] = useState(true);
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      <EnterView
        as="section"
        className={`${card} flex flex-wrap items-center justify-between gap-5`}
      >
        <div className="flex items-center gap-4">
          <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-ice text-royal">
            <FileText className="size-7" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-midnight sm:text-2xl">
              Contact center solutions brochure
            </h2>
            <p className="mt-1 text-sm text-slate-600">PDF · 15 MB</p>
          </div>
        </div>
        <button data-guide-id="preview-pdf"
          type="button"
          className={secondaryLink}
          aria-expanded={preview}
          onClick={() => { setLoaded(false); setPreview(!preview); }}
        >
          {preview ? "Hide preview" : "Preview brochure"}{" "}
          <ChevronDown
            className={`size-4 ${preview ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
        {preview && (
          <div className="relative h-[60svh] w-full overflow-hidden rounded-2xl border border-royal/15 bg-pearl md:h-[min(72vh,900px)]">
            {!loaded && <p role="status" className="absolute inset-0 grid place-items-center">Loading PDF…</p>}
            <iframe
              title="KingAsterisk brochure PDF preview"
              src={brochure}
              onLoad={() => setLoaded(true)}
              className="relative size-full"
            />
          </div>
        )}
      </EnterView>
      <a
        className={secondaryLink}
        href={brochure}
      >
        Open original PDF if preview is unavailable
      </a>
    </>
  );
}

function Globe() {
  const ref = useRef<SVGSVGElement>(null);
  const visible = useInView(ref);
  return (
    <svg
      ref={ref}
      viewBox="0 0 520 320"
      aria-hidden="true"
      className="globe w-full"
      data-visible={visible}
    >
      <g stroke="#65b7ea" strokeWidth="1.5" fill="none">
        {[145, 105, 55].map((r) => (
          <ellipse key={r} cx="260" cy="160" rx={r} ry="145" />
        ))}
        {[0, 65, 110].map((r) => (
          <ellipse key={r} cx="260" cy="160" rx="145" ry={r || 1} />
        ))}
      </g>
      {[
        [153, 106, "United States"],
        [210, 227, "Brazil"],
        [249, 73, "United Kingdom"],
        [284, 240, "South Africa"],
        [371, 210, "Australia"],
      ].map(([x, y, name]) => (
        <g key={name}>
          <path
            className="route"
            d={"M337 147 Q260 10 " + x + " " + y}
            fill="none"
            stroke="#103e70"
            strokeDasharray="5 5"
          />
          <circle cx={x} cy={y} r="5" fill="#ff850b" />
          <text
            x={x}
            y={+y - 10}
            textAnchor="middle"
            fill="#103e70"
            fontWeight="600"
            fontSize="13"
          >
            {name}
          </text>
        </g>
      ))}
      <circle cx="337" cy="147" r="7" fill="#ff850b" />
      <text x="345" y="144" fill="#103e70">
        India
      </text>
    </svg>
  );
}
const pages = {
  "about-us": { Content: About, image: aboutPhotos[0] },
  "our-team": { Content: Team, image: undefined },
  "clients-reviews": { Content: Reviews, image: undefined },
  pricing: { Content: Pricing, image: undefined },
  career: { Content: Career, image: careerPhotos[0] },
  "our-culture": {
    Content: CultureGallery,
    image: cultureEvents[0]?.photos[0],
  },
  faq: { Content: Faq, image: undefined },
  brochure: { Content: Brochure, image: "/documents/brochure-cover.png" },
};

export default function CompanyPage({ page }: { page: CompanyPageInfo }) {
  const { Content, image } = pages[page.slug];
  const navigationRef = useRef<HTMLElement>(null);
  const isAbout = page.slug === "about-us";
  const career = page.slug === "career",
    culture = page.slug === "our-culture";
  const heroLayout =
    page.slug === "our-culture"
      ? "mx-auto w-full max-w-[1260px] px-4 sm:px-7 lg:px-10"
      : container;
  const aside =
    page.slug === "clients-reviews" ? (
      <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-white/5">
        <Globe />
        <div className="flex items-center gap-3 bg-midnight/90 px-4 py-3 text-white sm:px-6">
          <span className="shrink-0 font-display text-3xl font-bold text-white">
            {clientReviews.length}
          </span>
          <span className="text-sm">
            Reviews from contact center projects around the world
          </span>
        </div>
      </div>
    ) : page.slug === "our-team" ? (
      <div className="grid grid-cols-2 gap-3">
        {teamGroups[0].members.map((person) => (
          <img
            key={person.name}
            src={person.image}
            alt={person.name}
            width={200}
            height={220}
            decoding="async"
            className="aspect-[3/4] w-full rounded-2xl border border-white/20 object-cover object-[center_35%]"
          />
        ))}
      </div>
    ) : null;

  useEffect(() => {
    const navigation = navigationRef.current;
    const current = navigation?.querySelector<HTMLElement>(
      '[aria-current="page"]',
    );
    if (
      !navigation ||
      !current ||
      navigation.scrollWidth <= navigation.clientWidth
    )
      return;
    navigation.scrollLeft =
      current.offsetLeft - (navigation.clientWidth - current.offsetWidth) / 2;
  }, [page.slug]);

  return (
    <div data-company={page.slug} className="company subpage-theme editorial-page text-slate-dark">
      <section
        id="top"
        className="editorial-hero ambient-host pt-36 pb-9 sm:pt-36 sm:pb-14"
        data-layout={
          page.slug === "faq" || page.slug === "pricing" ? "support" : "company"
        }
      >
        <CompanyAtmosphere tone={isAbout || page.slug === "pricing" ? "glass" : career || culture || page.slug === "clients-reviews" ? "daylight" : "pearl"} />
        <div
          className={`${heroLayout} relative z-10 grid items-center gap-7 ${image || aside ? "md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" : ""}`}
        >
          <div>
            <nav
              aria-label="Breadcrumb"
              className="mb-5 flex flex-wrap items-center gap-2 text-sm text-white/70"
            >
              <a className="hover:text-white" href="/">
                Home
              </a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{page.label}</span>
            </nav>
            <h1 className="font-display text-[clamp(2.5rem,6vw,5rem)] font-bold leading-none tracking-tight">
              {isAbout
                ? story.title
                : career
                  ? careerIntro[0]
                  : culture
                    ? "Life at KingAsterisk"
                    : page.slug === "faq"
                      ? "Got Questions? We’re Here to Help"
                      : page.label}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ice sm:text-lg">
              {isAbout
                ? story.intro[1]
                : career
                  ? careerIntro[1]
                  : culture
                    ? anniversary[0]
                    : page.description}
            </p>
            {isAbout && (
              <dl data-guide-id="statistics" className="mt-6 flex flex-wrap gap-8">
                <Counter value={2130} label="Completed projects" />
                <Counter value={75} label="Countries" />
              </dl>
            )}
            {isAbout && (
              <a
                href="#about-overview"
                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/8 px-5 py-3 text-sm font-semibold transition-colors hover:bg-white/15"
              >
                Explore our story{" "}
                <ChevronDown className="size-4" aria-hidden="true" />
              </a>
            )}
            {page.slug === "brochure" && (
              <div className="mt-6 flex flex-wrap gap-3">
                <a data-guide-id="download"
                  href={brochure}
                  download
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-midnight transition-colors hover:bg-slate-200"
                >
                  <Download className="size-4" aria-hidden="true" />
                  Download brochure (15 MB)
                </a>
                <a data-guide-id="pdf"
                  href={brochure}
                  target="_blank"
                  rel="noreferrer"
                  className={secondaryLink}
                >
                  Open PDF{" "}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
          {image ? (
            <div className="relative">
              <img
                src={image}
                alt={page.label}
                fetchPriority="high"
                decoding="async"
                className={`editorial-art aspect-[16/10] w-full ${page.slug === "our-culture" ? "object-contain rounded-2xl" : "object-contain"}`}
              />
              {(career || culture) && (
                <img
                  src={career ? careerPhotos[7] : cultureEvents[3].photos[0]}
                  className="absolute -bottom-5 -left-3 w-1/3 -rotate-3 rounded-xl border-4 border-white shadow-lg"
                  alt={career ? "KingAsterisk team" : cultureEvents[3].title}
                />
              )}
            </div>
          ) : (
            aside
          )}
        </div>
      </section>
      <div className="page-band border-b border-royal/10 px-4 py-2">
        <nav
          ref={navigationRef}
          aria-label="Company pages"
          className="page-surface relative mx-auto flex w-max max-w-full gap-1 overflow-x-auto rounded-2xl border p-1"
        >
          {COMPANY_PAGES.map(({ slug, label }) => (
            <a
              key={slug}
              href={`/${slug}/`}
              aria-current={slug === page.slug ? "page" : undefined}
              className="shrink-0 rounded-xl px-3.5 py-2 text-sm font-semibold text-[var(--page-ink)] transition-colors hover:bg-ice focus-visible:outline-offset-[-3px] aria-[current=page]:bg-[var(--page-ink)] aria-[current=page]:text-white sm:py-1.5"
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
      <div
        className={`${container} ambient-host grid min-w-0 gap-12 py-10 sm:gap-16 sm:py-16`}
      >
        <Content />
        {["faq", "career", "our-team"].includes(page.slug) && (
          <section className="grid items-center gap-8 rounded-3xl bg-ice p-6 sm:p-10 md:grid-cols-[2fr_1fr]">
            <div>
              <h2 className={sectionTitle}>Partner with us</h2>
              {partner.map((p) => (
                <p key={p} className="mt-4">
                  {p}
                </p>
              ))}
              <a href="/contact/" className={primaryLink + " mt-6"}>
                Get in Touch <ArrowRight size={16} />
              </a>
            </div>
            <img
              loading="lazy"
              alt="Partner with KingAsterisk"
              src={companyPhoto}
            />
          </section>
        )}
        <EnterView className="page-dark flex flex-wrap items-center justify-between gap-5 rounded-3xl px-6 py-8 text-white sm:px-10">
          <p className="font-display text-2xl font-bold sm:text-3xl">
            Talk to the KingAsterisk team
          </p>
          <a
            href={contact}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-royal hover:bg-ice"
          >
            Contact us <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </EnterView>
      </div>
    </div>
  );
}
