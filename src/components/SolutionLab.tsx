import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import {
  ArrowRight, Check, CirclePause, Clock3, Headphones, Layers3, Mic, MicOff, Monitor, Network, PhoneCall, PhoneIncoming, PhoneOff, Radio, Smartphone, UserRound,
} from "lucide-react";
import type { SolutionSlug } from "../data/solutionRoutes";

const control = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-current/20 px-3 py-2 text-sm font-semibold text-[var(--page-ink)] transition-colors hover:bg-white/80 disabled:opacity-40";
const darkControl = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/15 disabled:opacity-40";
const panelTitle = "font-display text-2xl font-bold tracking-tight text-midnight sm:text-3xl";

export function BrowserCall() {
  const [status, setStatus] = useState<"ready" | "ringing" | "connected" | "held" | "ended">("ready");
  const [muted, setMuted] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const wave = useRef<HTMLDivElement>(null);
  const waveVisible = useInView(wave);
  const active = status === "connected" || status === "held";
  const statusText = {
    ready: "Ready to call",
    ringing: "Incoming sample call",
    connected: muted ? "Sample call connected · Microphone muted" : "Sample call connected",
    held: "Sample call on hold",
    ended: "Sample call ended",
  }[status];
  return (
    <div className="min-w-0">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="demo-label">Browser dialer simulation</p>
        <div role="group" aria-label="Device view" className="flex gap-2">
          <button type="button" className="demo-control" aria-pressed={!desktop} onClick={() => setDesktop(false)}><Smartphone className="size-4" aria-hidden="true" />Mobile</button>
          <button type="button" className="demo-control" aria-pressed={desktop} onClick={() => setDesktop(true)}><Monitor className="size-4" aria-hidden="true" />Desktop</button>
        </div>
      </div>
      <div className="dialer-device page-dark mx-auto min-w-0 p-5 text-white sm:p-7" data-device={desktop ? "desktop" : "mobile"}>
        <div className="dialer-browser-bar" aria-hidden="true"><span /> Browser workspace</div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10"><UserRound className="size-5" aria-hidden="true" /></span>
          <div>
            <p className="font-semibold">Sample caller</p>
            <p className="text-sm text-ice">Browser workspace</p>
          </div>
        </div>
        <p role="status" className="mt-4 min-h-7 font-semibold text-white">{statusText}</p>
        <div ref={wave} data-speaking={status === "connected" && !muted} data-visible={waveVisible} className="dialer-wave" aria-hidden="true">{Array.from({ length: 13 }, (_, index) => <span key={index} style={{ animationDelay: `${index * -73}ms`, height: `${8 + (index * 13) % 23}px` }} />)}</div>
        <div className="mt-4 flex flex-wrap gap-2">
          {active ? (
            <>
              <button type="button" aria-pressed={muted} className={darkControl} onClick={() => setMuted((value) => !value)}>
                {muted ? <MicOff className="size-4" aria-hidden="true" /> : <Mic className="size-4" aria-hidden="true" />}{muted ? "Unmute" : "Mute"}
              </button>
              <button type="button" aria-pressed={status === "held"} className={darkControl} onClick={() => setStatus(status === "held" ? "connected" : "held")}>
                <CirclePause className="size-4" aria-hidden="true" />{status === "held" ? "Resume call" : "Hold call"}
              </button>
              <button type="button" className={darkControl} onClick={() => { setStatus("ended"); setMuted(false); }}><PhoneOff className="size-4" aria-hidden="true" />End call</button>
            </>
          ) : status === "ringing" ? (
            <>
              <button type="button" className={darkControl} onClick={() => setStatus("connected")}><PhoneIncoming className="size-4" aria-hidden="true" />Answer call</button>
              <button type="button" className={darkControl} onClick={() => setStatus("ended")}><PhoneOff className="size-4" aria-hidden="true" />Decline call</button>
            </>
          ) : (
            <>
              <button type="button" className={darkControl} onClick={() => setStatus("connected")}><PhoneCall className="size-4" aria-hidden="true" />Start sample call</button>
              <button type="button" className={darkControl} onClick={() => setStatus("ringing")}><PhoneIncoming className="size-4" aria-hidden="true" />Simulate incoming call</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function CallRouting() {
  const routes = [
    { name: "Business hours", rule: "Support is open", destination: "Support queue", next: "Ring an available agent" },
    { name: "After hours", rule: "Office is closed", destination: "After-hours greeting", next: "Send to voicemail" },
    { name: "Agents busy", rule: "No agent is available", destination: "Overflow queue", next: "Offer a callback" },
  ];
  const [selected, setSelected] = useState(0);
  const route = routes[selected];
  return (
    <div className="page-surface rounded-3xl border p-5 sm:p-8">
      <h3 className={panelTitle}>Explore a call route</h3>
      <p className="mt-3 text-slate-700">Choose a scenario to see how the same business number can send callers to different destinations.</p>
      <div role="group" aria-label="Call routing scenarios" className="mt-5 flex flex-wrap gap-2">
        {routes.map(({ name }, index) => (
          <button key={name} type="button" className={`${control} aria-pressed:bg-[var(--page-ink)] aria-pressed:text-white`} aria-pressed={index === selected} onClick={() => setSelected(index)}>{name}</button>
        ))}
      </div>
      <ol key={route.name} aria-label="Sample call path" className="solution-state-change mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
        {[
          { label: "Incoming call", value: "Business number", icon: PhoneIncoming },
          { label: "Routing rule", value: route.rule, icon: Network },
          { label: route.destination, value: route.next, icon: Headphones },
        ].map(({ label, value, icon: Icon }) => (
          <li key={label} className="page-accent rounded-xl p-4">
            <Icon className="mb-2 size-5" aria-hidden="true" />
            <p className="font-semibold">{label}</p>
            <p className="mt-1 text-sm">{value}</p>
          </li>
        ))}
      </ol>
      <p role="status" className="sr-only">{route.destination}. {route.next}.</p>
    </div>
  );
}

function CrmWorkflow() {
  const [stage, setStage] = useState<"waiting" | "record" | "logged" | "follow-up">("waiting");
  const stageText = { waiting: "Waiting for a sample call", record: "Incoming call matched to a customer record", logged: "Sample call saved to activity history", "follow-up": "Follow-up task assigned to the account team" }[stage];
  return (
    <div className="page-surface page-surface-alt grid items-center gap-6 rounded-3xl border p-5 sm:p-8 md:grid-cols-[1fr_1.05fr]">
      <div>
        <h3 className={panelTitle}>See a call turn into a follow-up</h3>
        <p className="mt-3 max-w-prose leading-relaxed text-slate-700">Log a sample call and create a task without leaving the customer’s record.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {stage === "waiting" ? (
            <button type="button" className={control} onClick={() => setStage("record")}><PhoneIncoming className="size-4" aria-hidden="true" />Simulate incoming call</button>
          ) : stage === "record" ? (
            <button type="button" className={control} onClick={() => setStage("logged")}><PhoneCall className="size-4" aria-hidden="true" />Log sample call</button>
          ) : stage === "logged" ? (
            <button type="button" className={control} onClick={() => setStage("follow-up")}><Clock3 className="size-4" aria-hidden="true" />Create follow-up</button>
          ) : (
            <button type="button" className={control} onClick={() => setStage("waiting")}>Reset sample</button>
          )}
        </div>
      </div>
      <div className="page-dark min-w-0 rounded-2xl p-5 text-white sm:p-6">
        <p className="flex items-center gap-2 text-sm font-semibold text-ice"><UserRound className="size-4" aria-hidden="true" /> Sample customer</p>
        <p className="mt-2 font-display text-2xl font-bold">{stage === "waiting" ? "No record open" : "Demo account"}</p>
        <ul className="mt-4 grid gap-2 text-sm">
          <li className="rounded-lg bg-white/10 px-3 py-2.5">{stage === "waiting" ? "Caller ID matcher ready" : "Sample customer record matched"}</li>
          {(stage === "logged" || stage === "follow-up") && <li className="solution-state-change flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2.5"><Check className="size-4 text-sky-brand" aria-hidden="true" /> Call activity saved</li>}
          {stage === "follow-up" && <li className="solution-state-change flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2.5"><Check className="size-4 text-sky-brand" aria-hidden="true" /> Follow-up task created</li>}
        </ul>
        <p role="status" className="sr-only">{stageText}</p>
      </div>
    </div>
  );
}

const projects = [
  { name: "Contact Center Software", icon: Headphones, text: "Build an agent workspace around the contact channels, campaigns, and supervisor reports your operation uses.", checkpoints: ["Agent and admin roles", "Campaign workflows", "Operational reporting"], href: "/services/call-center-dialer/" },
  { name: "Voice Messaging Solutions", icon: Radio, text: "Create voice messaging for alerts and notifications, with controls for audiences, recording, and responses.", checkpoints: ["Approved contact lists", "Message scheduling", "Delivery and response logging"], href: "/services/voice-broadcasting-software/" },
  { name: "PBX", icon: Layers3, text: "Design business call handling around extensions, forwarding, voicemail, queues, and conferencing.", checkpoints: ["Extension and queue plan", "Business-hours routing", "Voicemail and conferencing"], href: "/services/pbx-solution/" },
];

function ProductOptions() {
  const [selected, setSelected] = useState(0);
  const { name, icon: Icon, text, checkpoints, href } = projects[selected];
  return (
    <div className="page-surface page-surface-warm rounded-3xl border p-5 sm:p-8">
      <h3 className={panelTitle}>Choose a product to explore</h3>
      <div role="group" aria-label="Custom product types" className="mt-5 flex flex-wrap gap-2">
        {projects.map(({ name: option }, index) => (
          <button key={option} type="button" aria-pressed={index === selected} onClick={() => setSelected(index)} className={`${control} aria-pressed:bg-[var(--page-ink)] aria-pressed:text-white`}>{option}</button>
        ))}
      </div>
      <div key={name} className="solution-state-change page-dark mt-5 grid gap-5 rounded-2xl p-5 text-white sm:grid-cols-[1.25fr_1fr] sm:p-7">
        <div>
          <Icon className="mb-3 size-6 text-sky-brand" aria-hidden="true" />
          <h4 className="font-display text-xl font-bold">{name}</h4>
          <p className="mt-2 leading-relaxed text-ice">{text}</p>
          <a href={href} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white underline underline-offset-4">Explore this service <ArrowRight className="size-4" aria-hidden="true" /></a>
        </div>
        <ul aria-label="Project checkpoints" className="grid content-center gap-2 text-sm">
          {checkpoints.map((item) => <li key={item} className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2.5"><Check className="size-4 shrink-0 text-sky-brand" aria-hidden="true" />{item}</li>)}
        </ul>
      </div>
      <p role="status" className="sr-only">Showing {name}.</p>
    </div>
  );
}

export function SolutionLab({ slug }: { slug: SolutionSlug }) {
  switch (slug) {
    case "browser-based-mobile-dialer": return <BrowserCall />;
    case "voip-development": return <CallRouting />;
    case "crm-development": return <CrmWorkflow />;
    case "custom-product-development": return <ProductOptions />;
  }
}
