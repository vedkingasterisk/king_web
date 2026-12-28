import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import {
  ArrowRight, Check, CirclePause, Headphones, Layers3, Mic, MicOff, Monitor, Network, PhoneCall, PhoneIncoming, PhoneOff, Radio, Smartphone, UserRound,
} from "lucide-react";
import { CopyText } from "./SolutionParts";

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
    <div className="device-demo">
      <div className="device-switch">
        <p className="eyebrow">Browser dialer simulation</p>
        <div role="group" aria-label="Device view" className="flex flex-wrap gap-2">
          <button data-guide-id="device" type="button" className="demo-control" aria-pressed={!desktop} onClick={() => setDesktop(false)}><Smartphone className="size-4" aria-hidden="true" />Mobile</button>
          <button data-guide-id="device" type="button" className="demo-control" aria-pressed={desktop} onClick={() => setDesktop(true)}><Monitor className="size-4" aria-hidden="true" />Desktop</button>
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

export function CallRouting() {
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

const projects = [
  { name: "Contact Center Software", icon: Headphones, text: "Build an agent workspace around the contact channels, campaigns, and supervisor reports your operation uses.", checkpoints: ["Agent and admin roles", "Campaign workflows", "Operational reporting"], href: "/services/call-center-dialer/" },
  { name: "Voice Messaging Solutions", icon: Radio, text: "Create voice messaging for alerts and notifications, with controls for audiences, recording, and responses.", checkpoints: ["Approved contact lists", "Message scheduling", "Delivery and response logging"], href: "/services/voice-broadcasting-software/" },
  { name: "PBX", icon: Layers3, text: "Design business call handling around extensions, forwarding, voicemail, queues, and conferencing.", checkpoints: ["Extension and queue plan", "Business-hours routing", "Voicemail and conferencing"], href: "/services/pbx-solution/" },
];


const handoff = [
  ["Waiting for a sample call","Simulate incoming call","Caller ID matcher ready"],
  ["Incoming call","Log sample call","Caller ID matched to account 024"],
  ["Call completed","Create follow-up","Call activity saved"],
  ["Follow-up requested","Reset sample","Follow-up task created"],
];

export function CrmWorkflow() {
  const [step,setStep]=useState(0);
  const fields=[
    ["Account",step>0?"Demo account · 024":"No record open"],
    ["History",step>1?"Incoming call logged":"No activity"],
    ["Next action",step>2?"Call back · Account team":"Unassigned"],
  ];
  return <section className="handoff" id="try" data-solution-entry aria-labelledby="try-title">
    <h2 id="try-title" className="eyebrow">Sample customer · ID 024</h2>
    <div className="events">
      <h3>Call events</h3>
      <ol>{handoff.map(([title],i)=><li key={title} aria-current={step===i?"step":undefined} data-done={step>i}>
        <span>0{i+1}</span>{title}
      </li>)}</ol>
      <button data-guide-id={step === 0 ? "match" : undefined} className="action" onClick={()=>setStep((step+1)%handoff.length)}>{handoff[step][1]} <ArrowRight size={16}/></button>
    </div>
    <div className="record">
      <h3>CRM record</h3>
      <dl>{fields.map(([name,value],i)=><div key={name} data-changed={i+1===step}>
        <dt>{name}{step>i && <small>Updated at step 0{i+2}</small>}</dt><dd>{value}</dd>
      </div>)}</dl>
      <p role="status">{handoff[step][2]}</p>
    </div>
  </section>;
}

const priorities=["Integration","Reporting","Scalability","Access controls"];
export function ProductOptions() {
  const [selected,select]=useState(0);
  const [chosen,setChosen]=useState<string[]>([]);
  const {name,icon:Icon,text,checkpoints,href}=projects[selected];
  const brief=[name,text,...checkpoints.map(point=>"• "+point),"Priorities — "+(chosen.join(", ")||"To be discussed")].join("\n");
  return <section id="try" className="builder" data-solution-entry>
    <div>
      <h2 id="try-title">What should we build for your team?</h2>
      <div className="choice" role="group" aria-label="Custom product types">
        {projects.map(({name,icon:Symbol},i)=><button data-guide-id="brief" key={name} aria-pressed={selected===i} onClick={()=>select(i)}>
          <Symbol size={20}/>{name}{selected===i && <Check size={17}/>}
        </button>)}
      </div>
      <fieldset><legend>Choose your priorities</legend>
        {priorities.map(priority=><label key={priority}><input type="checkbox" checked={chosen.includes(priority)}
          onChange={e=>setChosen(e.target.checked?[...chosen,priority]:chosen.filter(p=>p!==priority))}/>{priority}</label>)}
      </fieldset>
      <button className="text-link" onClick={()=>{select(0);setChosen([]);}}>Reset brief</button>
    </div>
    <article className="document">
      <span className="eyebrow">Local draft · Nothing submitted</span>
      <h3 role="status"><Icon size={22}/>{name}</h3>
      <CopyText key={brief} value={brief} label="Brief"/>
      <a className="text-link" href={href}>Explore this service <ArrowRight size={16}/></a>
    </article>
  </section>;
}
