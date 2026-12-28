import { useEffect, useState } from "react";
import { ArrowRight, Check, Clock3, FileText, Headset, NotebookPen, UserRound } from "lucide-react";
import { serviceHref, type ServiceSlug } from "../data/serviceRoutes";

export const methods = [
  ["auto-dialer", "Auto", "Work through a list automatically"],
  ["power-dialer", "Power", "Move to the next priority lead after a call"],
  ["preview-dialer", "Preview", "Review the record before deciding to dial"],
  ["predictive-dialer", "Predictive", "Pace attempts around expected availability"],
  ["progressive-dialer", "Progressive", "Release one contact per ready agent"],
] as const satisfies readonly (readonly [ServiceSlug, string, string])[];

type Method = (typeof methods)[number][0];
export const leads = ["Mira", "Leon", "June"];

export function Advance({ action, onClick, guideId }: { guideId?: "list" | "next" | "assign" | "broadcast" | "queue" | "incoming"; action?: string; onClick: () => void }) {
  return <button data-guide-id={guideId} type="button" className="demo-control sample-next" onClick={onClick}>{action || "Restart"} <ArrowRight size={16} aria-hidden /></button>;
}

function Queue() {
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const end = leads.length * 3;
  const done = step === end;
  const active = Math.floor(step / 3);
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      setStep(step + 1);
      if (step + 1 === end) setRunning(false);
    }, 1300);
    return () => window.clearTimeout(timer);
  }, [running, step, end]);
  const actions = ["Start list", "Connect answer", "Complete call"];
  return <div className="queue-board">
    <div className="queue-header">
      <h3>Follow-up queue</h3>
      <span role="status">{active} of {leads.length} completed</span>
      <progress max={end} value={step} aria-label="Queue progress" />
    </div>
    <dl className="sample-readout" aria-live="polite">
      {leads.map((name, index) => {
        const note = ["Confirm a viewing", "Return a quote request", "Check delivery details"][index];
        const status = index < active ? "Completed" : active === index ? ["Ready", "Dialing", "Connected"][step % 3] : "Ready";
        return <div key={name} aria-current={index === active ? "step" : undefined}>
          <dt><span>0{index + 1}</span>{name}</dt>
          <dd>{status}</dd>
          <dd className="queue-note">{note}</dd>
          <dd>{index < active ? <Check aria-label="Complete" size={18} /> : index === active ? "Active" : index === active + 1 ? "Next" : "Waiting"}</dd>
          <dd className="queue-more"><details><summary>Details</summary>{note}</details></dd>
        </div>;
      })}
    </dl>
    <div className="sample-actions">
      {!running && <Advance guideId={step === 0 ? "list" : undefined} action={done ? undefined : actions[step % 3]} onClick={() => setStep(done ? 0 : step + 1)} />}
      {!done && <button type="button" className="demo-control" onClick={() => setRunning(!running)}>{running ? "Pause list" : "Run automatically"}</button>}
      <p>{done ? "List completed" : "Campaign follows list order"}</p>
    </div>
  </div>;
}

function Workstation() {
  const [current, setCurrent] = useState(0);
  const lead = leads[current];
  return <div className="station" aria-live="polite">
    <div className="handset">
      <span><Headset size={18} aria-hidden /> Sales desk · Agent 01</span>
      <div key={current} className="caller-initial">{lead?.[0] ?? <Check />}</div>
      <h3>{lead ? "Current lead · " + lead : "Queue cleared"}</h3>
      <p>{lead ? "On call · Priority " + (current + 1) : "All calls completed"}</p>
      <Advance guideId={leads[current + 1] ? "next" : undefined} action={lead && "End current call"} onClick={() => setCurrent(lead ? current + 1 : 0)} />
    </div>
    <div className="next-up"><Clock3 size={16} aria-hidden /> Next contact <strong>{leads[current + 1] ?? "None"}</strong></div>
  </div>;
}

function Dossier() {
  const [tab, setTab] = useState(0);
  const [state, setState] = useState<"start" | "review" | "skip" | "call">("start");
  const done = state === "skip" || state === "call";
  const result = {start:"Waiting for your decision.",review:"Reviewed · Ready for your decision.",skip:"Skipped · No call placed",call:"Connected · Mira requests a viewing."};
  return <div className="dossier" data-pane={tab}>
    <div className="record-id"><UserRound size={26} aria-hidden /><h3>Mira · Property inquiry</h3><span>024</span></div>
    <div className="record-tabs" role="group" aria-label="Record view">
      {["History", "Script"].map((name, i) => <button key={name} type="button" className="demo-control" aria-pressed={tab === i} aria-controls={i ? "script" : "history"} onClick={() => setTab(i)}>{name}</button>)}
    </div>
    <div className="record-pages">
      <div id="history">
        <h4><Clock3 size={17} aria-hidden />Mira · History</h4>
        <ol className="timeline"><li>Viewed a studio on Friday</li><li>Today · Follow-up due</li></ol>
      </div>
      <div id="script">
        <h4><FileText size={17} aria-hidden />Suggested opening</h4>
        <blockquote>Would you like to see the two-bedroom flat on Hill Road?</blockquote>
      </div>
    </div>
    <div className="record-notes"><NotebookPen size={18} aria-hidden /><strong>Notes</strong> Needs a second bedroom</div>
    <p role="status">{result[state]}</p>
    <div className="sample-actions">
      {!done && <button data-guide-id="review" type="button" className="demo-control" aria-pressed={state === "review"} onClick={() => {setState("review"); setTab(1);}}>Review</button>}
      <Advance action={!done ? "Simulate call" : undefined} onClick={() => {setState(done ? "start" : "call"); setTab(0);}} />
      {!done && <button type="button" className="demo-control" onClick={() => setState("skip")}>Skip record</button>}
    </div>
  </div>;
}

function PacingReport() {
  const [agents, setAgents] = useState(2);
  const [answered, setAnswered] = useState(false);
  const pace = (n: number) => n + Math.ceil(n / 2);
  const attempts = pace(agents);
  return <div className="pacing">
    <div className="chart">
      <div className="legend"><span>Available agents · {agents}</span><span>Planned attempts · {attempts}</span></div>
      <div className="plot" role="img" aria-label={`At ${agents} available agents the sample plans ${attempts} attempts. Each pair compares available agents with planned attempts.`}>
        {[0,1,2,3,4].map(n => <div key={n} data-current={n === agents}>
          {[n,pace(n)].map((value,i) => <span key={i} style={{height:value * 14 + "%"}}><b>{value}</b></span>)}
        </div>)}
      </div>
      <p>Staffing scenarios · 0 to 4 agents</p>
    </div>
    <div className="interpretation">
      <label>Available agents · {agents}<input data-guide-id="availability" type="range" min="0" max="4" value={agents} onChange={e => { setAgents(+e.target.value); setAnswered(false); }} /></label>
      <p aria-live="polite">{attempts} planned attempts with {agents} available. Illustrative figures only. Actual pacing also depends on answer rates and abandonment limits.</p>
      <div className="sample-actions">
        <Advance action={agents && !answered ? "Simulate answer" : undefined} onClick={() => {
          if (agents && !answered) setAnswered(true);
          else {setAgents(2); setAnswered(false);}
        }} />
        <p role="status">{!agents ? "Campaign paused" : answered ? "Mira answered → Agent 1 connected" : "Waiting for a live answer"}</p>
      </div>
    </div>
  </div>;
}

function AssignmentBoard() {
  const [step, setStep] = useState(0);
  const done = step === leads.length;
  return <div className="assignments">
    <ol aria-live="polite">
      {leads.map((lead,i) => <li key={lead} aria-current={i === step - 1 ? "step" : undefined} data-sent={i < step}>
        <div><Headset aria-hidden size={20} />Agent {i + 1}<small>{i < step ? "On call" : "Waiting"}</small></div>
        <span aria-hidden="true"><ArrowRight size={18} /></span>
        <div><UserRound aria-hidden size={20} />{lead}<small>{i < step ? "Assigned to agent " + (i + 1) : "In queue"}</small></div>
      </li>)}
    </ol>
    <div className="sample-actions">
      <Advance guideId={done ? undefined : "assign"} action={done ? undefined : "Make agent " + (step + 1) + " available"} onClick={() => setStep(done ? 0 : step + 1)} />
      <p>Each assignment waits for readiness. Predictive pacing anticipates it.</p>
    </div>
  </div>;
}

const workspaces: Record<Method, () => React.JSX.Element> = {
  "auto-dialer": Queue, "power-dialer": Workstation, "preview-dialer": Dossier,
  "predictive-dialer": PacingReport, "progressive-dialer": AssignmentBoard,
};

export function DialerComparison({ slug }: { slug: ServiceSlug }) {
  const [method, setMethod] = useState(methods.find(([id]) => id === slug) ?? methods[0]);
  const [id, , summary] = method;
  const Workspace = workspaces[id];
  return <div className="dial-lab" data-mode={id}>
    <div className="demo-label">Fictional leads · {summary}</div>
    <Workspace />
    <div className="comparison">
      <div role="group" aria-label="Dialing method">
        <span>Compare dialing methods</span>
        {methods.map(item => <button data-guide-id="modes" key={item[0]} type="button" aria-pressed={item === method} onClick={() => setMethod(item)}>{item[1]}</button>)}
      </div>
      <nav className="method-links" aria-label="Dialer guides">
        {methods.map(([key, text]) => <a key={key} aria-current={key === slug ? "page" : undefined} href={serviceHref(key)}>{text} Dialer</a>)}
      </nav>
    </div>
  </div>;
}
