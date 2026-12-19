import { useState } from "react";
import { ArrowRight, Headphones, Network, PhoneCall, PhoneIncoming, Server, Workflow } from "lucide-react";
import type { ServiceSlug } from "../data/serviceRoutes";

const button = "demo-control";
const departments = [
  { key: "1", title: "Sales", result: "Send the call to the sales queue." },
  { key: "2", title: "Support", result: "Connect the caller with the support queue." },
  { key: "3", title: "Billing", result: "Route the caller to the billing extension." },
  { key: "0", title: "Operator", result: "Transfer the caller to the operator." },
];

export function IvrDemo() {
  const [digit, setDigit] = useState("");
  const selected = departments.find((item) => item.key === digit);
  return (
    <div className="demo-stage grid gap-6 p-5 sm:p-7 md:grid-cols-[.7fr_1.3fr]" aria-label="Simulated IVR keypad and routing">
      <div>
        <p className="demo-label">IVR simulation</p>
        <p className="mt-2 text-sm text-slate-600">Press 1 for sales, 2 for support, 3 for billing, or 0 for the operator.</p>
        <div role="group" aria-label="Phone keypad" className="mt-4 grid max-w-[17rem] grid-cols-3 gap-2">
          {"123456789*0#".split("").map((key) => <button type="button" key={key} aria-pressed={digit === key} className={`${button} text-lg`} onClick={() => setDigit(key)}>{key}</button>)}
        </div>
      </div>
      <div className="min-w-0 self-center">
        <div className="flex items-center gap-2 font-semibold text-midnight"><PhoneIncoming className="size-5 text-royal" aria-hidden="true" /> Caller hears menu</div>
        <ul className="ivr-branches mt-4 grid gap-2">
          {departments.map((item) => <li key={item.key} data-active={selected === item} className="ivr-branch"><span>{item.key}</span>{item.title}</li>)}
        </ul>
        <p role="status" className="mt-4 min-h-12 text-sm font-medium text-royal">{selected?.result ?? (digit ? `The menu has no option for ${digit}. Try 1, 2, 3, or 0.` : "Waiting for a keypad choice.")}</p>
      </div>
    </div>
  );
}

export function NetworkDemo({ title, stages }: { title: string; stages: readonly (readonly [string, string])[] }) {
  const [node, setNode] = useState(0);
  const icons = [PhoneCall, Server, Workflow, Network, Headphones];
  const nodeX = (index: number) => 20 + (560 * index) / (stages.length - 1);
  return (
    <div className="demo-stage p-5 sm:p-8">
      <p className="demo-label">{title}</p>
      <svg aria-hidden="true" viewBox="0 0 600 44" preserveAspectRatio="none" className="mt-4 hidden h-11 w-full sm:block">
        <path d="M20 22H580" stroke="currentColor" opacity=".22" className="text-royal" />
        {node > 0 && <path key={node} d={`M20 22H${nodeX(node)}`} pathLength="1" className="demo-live-path" />}
        {stages.map(([label], index) => <circle key={label} cx={nodeX(index)} cy="22" r="5" fill={index <= node ? "#103e70" : "#b1c6d9"} />)}
      </svg>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={title}>
        {stages.map(([label], index) => {
          const Icon = icons[index % icons.length];
          return <button type="button" key={label} aria-pressed={node === index} className={button} onClick={() => setNode(index)}><Icon className="size-4" aria-hidden="true" />{label}</button>;
        })}
      </div>
      <p key={node} role="status" className="solution-state-change mt-5 min-h-12 max-w-prose leading-relaxed text-slate-700">{stages[node][1]}</p>
    </div>
  );
}

const methods = [
  { slug: "auto-dialer", name: "Auto", path: ["Campaign starts", "List dials automatically", "Connected call reaches the configured destination"] },
  { slug: "power-dialer", name: "Power", path: ["Agent finishes the previous call", "System dials the next contact", "Agent handles the call"] },
  { slug: "preview-dialer", name: "Preview", path: ["Customer record opens", "Agent reviews and chooses to dial", "The call connects"] },
  { slug: "predictive-dialer", name: "Predictive", path: ["System estimates agent availability", "Campaign paces outbound attempts", "An answered call routes to an available agent"] },
  { slug: "progressive-dialer", name: "Progressive", path: ["An agent becomes available", "One contact is dialed for that agent", "The agent handles the outcome"] },
] as const;

function DialerComparison({ slug }: { slug: ServiceSlug }) {
  const [mode, setMode] = useState(Math.max(0, methods.findIndex((method) => method.slug === slug)));
  const [step, setStep] = useState(0);
  const method = methods[mode];
  return <div className="demo-stage p-5 sm:p-8">
    <p className="demo-label">Compare dialing methods</p>
    <div role="group" aria-label="Dialing method" className="mt-3 flex flex-wrap gap-2">{methods.map(({ name }, index) => <button key={name} type="button" aria-pressed={mode === index} className={button} onClick={() => { setMode(index); setStep(0); }}>{name}</button>)}</div>
    <ol className="demo-timeline mt-5 grid gap-2 sm:grid-cols-3">
      {method.path.map((stage, index) => <li key={stage} aria-current={step === index ? "step" : undefined}><span>{index + 1}</span>{index <= step ? stage : "Waiting"}</li>)}
    </ol>
    <div className="mt-5 flex flex-wrap items-center gap-3"><button type="button" className={button} onClick={() => setStep((step + 1) % method.path.length)}>{step === method.path.length - 1 ? "Reset sequence" : "Advance sample call"}<ArrowRight className="size-4" aria-hidden="true" /></button><p role="status" className="text-sm text-slate-700">{method.path[step]}</p></div>
  </div>;
}

const scenarios: Partial<Record<ServiceSlug, { title: string; action: string; headings: readonly string[]; states: readonly (readonly string[])[] }>> = {
  "call-center-dialer": { title: "Contact center desk", action: "Simulate incoming call", headings: ["Call queue", "Agent availability", "Conversation"], states: [["Empty", "2 available", "Idle"], ["1 caller waiting", "2 available", "Routing requested"], ["Queue cleared", "1 available · 1 occupied", "Caller connected"], ["Empty", "2 available", "Call outcome logged"]] },
  "voice-broadcasting-software": { title: "Voice broadcast delivery", action: "Simulate campaign", headings: ["Recipient A", "Recipient B", "Recipient C"], states: [["Queued", "Queued", "Queued"], ["Dialing", "Dialing", "Dialing"], ["Message played", "No answer", "Responded"]] },
  "crm-dialer": { title: "CRM calling workspace", action: "Simulate incoming call", headings: ["Caller", "CRM record", "Activity history"], states: [["Waiting", "No record open", "Idle"], ["Incoming sample call", "Searching for a match", "Idle"], ["Connected", "Sample customer matched", "Call in progress"], ["Ended", "Record still open", "Sample outcome saved"]] },
};

function StatusDemo({ scenario }: { scenario: NonNullable<(typeof scenarios)[ServiceSlug]> }) {
  const [step, setStep] = useState(0);
  return <div className="demo-stage p-5 sm:p-8">
    <p className="demo-label">{scenario.title} · Simulation</p>
    <dl className="demo-timeline mt-4 grid gap-2 sm:grid-cols-3" aria-live="polite">{scenario.headings.map((label, index) => <div key={label}><dt className="text-sm font-semibold text-royal">{label}</dt><dd key={step} className="solution-state-change mt-1 text-base font-semibold text-midnight">{scenario.states[step][index]}</dd></div>)}</dl>
    <button type="button" className={`${button} mt-5`} onClick={() => setStep((step + 1) % scenario.states.length)}>{step === 0 ? scenario.action : step + 1 === scenario.states.length ? "Reset simulation" : "Advance simulation"}<ArrowRight className="size-4" aria-hidden="true" /></button>
  </div>;
}

function LanguageDemo() {
  const [locale, setLocale] = useState(0);
  const locales = [["English", "Incoming call", "Customer record"], ["Français", "Appel entrant", "Fiche client"], ["Español", "Llamada entrante", "Ficha del cliente"]];
  return <div className="demo-stage grid gap-5 p-5 sm:grid-cols-2 sm:p-8">
    <div>
      <label className="grid gap-2 font-semibold text-midnight">Sample agent language<select value={locale} onChange={(event) => setLocale(Number(event.currentTarget.value))} className={button}>{locales.map(([language], index) => <option key={language} value={index}>{language}</option>)}</select></label>
      <a href="/#live-demo" className="mt-3 inline-flex text-sm font-semibold text-royal underline underline-offset-4">Open the live language demo</a>
    </div>
    <div className="border-l border-slate-300 pl-4 text-midnight" role="status"><p className="text-sm text-slate-600">Sample agent workspace</p><p lang={["en", "fr", "es"][locale]} className="mt-2 leading-relaxed">{locales[locale][1]}<br />{locales[locale][2]}</p></div>
  </div>;
}

function AvatarDemo() {
  const [prompt, setPrompt] = useState(0);
  const prompts = [
    ["Greeting", "Thanks for taking the call. Is now a good time to talk?"],
    ["Product information", "I can share a summary and send the details after our call."],
    ["Wrap-up", "Thank you for your time. I’ll note the agreed next step."],
  ];
  return <div className="demo-stage grid gap-4 p-5 sm:grid-cols-[.7fr_1.3fr] sm:p-8">
    <div>
      <p className="demo-label">Agent-guided response simulation</p>
      <div role="group" aria-label="Choose a recorded response" className="mt-4 flex flex-wrap gap-2">{prompts.map(([label], index) => <button key={label} type="button" className={button} aria-pressed={prompt === index} onClick={() => setPrompt(index)}>{label}</button>)}</div>
    </div>
    <div className="border-l border-slate-300 pl-4">
      <p className="text-sm font-semibold text-royal">Sample prompt transcript</p>
      <p key={prompt} role="status" className="solution-state-change mt-2 font-display text-lg leading-relaxed text-midnight">{prompts[prompt][1]}</p>
    </div>
  </div>;
}

export function ServiceDemo({ slug, flow }: { slug: ServiceSlug; flow: [string, string][] }) {
  const scenario = scenarios[slug];
  if (scenario) return <StatusDemo scenario={scenario} />;
  if (slug === "ivr-solution") return null;
  if (methods.some((method) => method.slug === slug)) return <DialerComparison slug={slug} />;
  if (slug === "multi-language-dialer") return <LanguageDemo />;
  if (slug === "avatar-dialer") return <AvatarDemo />;
  if (slug === "custom-vicidial") return null;
  return <NetworkDemo title="Explore the sample call path" stages={flow} />;
}
