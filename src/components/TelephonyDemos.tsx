import { useState } from "react";
import { Building2, Database, HardDrive, Headphones, Languages, Mail, Megaphone, Monitor, Network, PhoneCall, PhoneIncoming, Server, Workflow } from "lucide-react";
import { Screens } from "./ServiceScreens";
import { serviceMedia } from "../data/serviceMedia";
import type { ServiceSlug } from "../data/serviceRoutes";
import { DialerComparison, leads, Advance } from "./DialerWorkspaces";

const button = "demo-control";
const departments = [
  { key: "1", title: "Sales", result: "Send the call to the sales queue." },
  { key: "2", title: "Support", result: "Connect the caller with the support queue." },
  { key: "3", title: "Billing", result: "Route the caller to the billing extension." },
  { key: "0", title: "Operator", result: "Transfer the caller to the operator." },
];

export function IvrDemo({ compact = false }: { compact?: boolean } = {}) {
  const [digit, setDigit] = useState("");
  const selected = departments.find((item) => item.key === digit);
  const result = <>
    <p role="status" className="mt-4 min-h-12 text-sm font-medium text-royal">{selected?.result ?? (digit ? `The menu has no option for ${digit}. Try 1, 2, 3, or 0.` : "Waiting for a keypad choice.")}</p>
    <button type="button" className={button} onClick={() => setDigit("")}>Reset keypad</button>
  </>;
  return (
    <div className="demo-stage phone-menu" onKeyDown={event => {
      if (!event.metaKey && !event.altKey && !event.ctrlKey && /^[0-9*#]$/.test(event.key)) {
        event.preventDefault();
        setDigit(event.key);
      }
    }} aria-label="Simulated IVR keypad and routing">
      <div className={compact ? undefined : "ivr-keys"}>
        <p className="demo-label">Fictional call · IVR</p>
        <p className="mt-2 text-sm text-slate-600">Press 1 for sales, 2 for support, 3 for billing, or 0 for the operator.</p>
        <div role="group" aria-label="Phone keypad" className="mt-4 grid max-w-[17rem] grid-cols-3 gap-2">
          {"123456789*0#".split("").map((key) => <button data-guide-id="keypad" type="button" key={key} aria-pressed={digit === key} className={`${button} text-lg`} onClick={() => setDigit(key)}>{key}</button>)}
        </div>
      </div>
      <div className={compact ? "min-w-0 self-center" : "ivr-menu"}>
        <div className="flex items-center gap-2 font-semibold text-midnight"><PhoneIncoming className="size-5 text-royal" aria-hidden="true" /> Caller hears menu</div>
        <ul className="ivr-branches mt-4 grid gap-2">
          {departments.map((item) => <li key={item.key} data-active={selected === item} className="ivr-branch"><span>{item.key}</span>{item.title}</li>)}
        </ul>
        {compact && result}
      </div>
      {!compact && <div className="ivr-result">
        <div className="demo-label">Selected destination</div>
        <h3>{selected?.title ?? (digit ? "Invalid choice" : "Choose a key")}</h3>
        {result}
      </div>}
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

function Readout({ labels, values, current }: { labels: readonly string[]; values: readonly string[]; current?: number }) {
  return <dl className="sample-readout" aria-live="polite">
    {labels.map((label, index) => <div key={label} aria-current={index === current ? "step" : undefined}>
      <dt>{label}</dt><dd>{values[index]}</dd>
    </div>)}
  </dl>;
}

const scenarios = {
  "call-center-dialer": {
    title: "A customer wants to change a delivery address",
    actions: ["Simulate incoming call", "Route to Nia", "Finish conversation"],
    headings: ["Support queue", "Agent Nia", "Conversation"],
    states: [
      ["Empty", "Available", "Idle"], ["Mira waiting", "Available", "Waiting for assignment"],
      ["Queue cleared", "Connected to Mira", "Can I change the address before dispatch?"],
      ["Empty", "Available", "Address change logged"],
    ],
  },
  "voice-broadcasting-software": {
    title: "Your appointment is tomorrow. Press 1 to confirm.",
    actions: ["Start broadcast", "Check responses", "Retry Leon"],
    headings: leads,
    states: [
      ["Queued", "Queued", "Queued"], ["Dialing", "Dialing", "Dialing"],
      ["Message delivered", "No answer", "Pressed 1 · Confirmed"],
      ["Message delivered", "Delivered on retry", "Pressed 1 · Confirmed"],
    ],
  },
};

function StatusDemo({ scenario }: { scenario: (typeof scenarios)[keyof typeof scenarios] }) {
  const [step, setStep] = useState(0);
  const done = step + 1 === scenario.states.length;
  if (scenario === scenarios["voice-broadcasting-software"]) return <div className="dispatch-map">
    <div className="source">
      <Megaphone size={30} aria-hidden />
      <p className="demo-label">Fictional scenario · Step {step + 1} of {scenario.states.length}</p>
      <h3>{scenario.title}</h3>
      <Advance guideId={step ? undefined : scenario === scenarios["voice-broadcasting-software"] ? "broadcast" : "queue"} action={scenario.actions[step]} onClick={() => setStep(done ? 0 : step + 1)} />
    </div>
    <svg viewBox="0 0 150 300" preserveAspectRatio="none" aria-hidden="true">
      {[50,150,250].map(y => <path key={y} d={`M0 150 C85 150 65 ${y} 150 ${y}`} fill="none" stroke="#103e70" strokeWidth="2" />)}
      {step > 0 && <path key={step} d="M0 150H150" pathLength="1" className="demo-live-path" />}
    </svg>
    <ul aria-live="polite">{scenario.headings.map((name,i) => <li key={name}>
      <Mail size={20} aria-hidden /><strong>{name}</strong><span>{scenario.states[step][i]}</span>
    </li>)}</ul>
  </div>;
  return <div className="demo-stage sample">
    <p className="demo-label">Fictional scenario · Step {step + 1} of {scenario.states.length}</p>
    <h3>{scenario.title}</h3>
    <Readout labels={scenario.headings} values={scenario.states[step]} />
    <Advance guideId={step ? undefined : scenario === scenarios["voice-broadcasting-software"] ? "broadcast" : "queue"} action={scenario.actions[step]} onClick={() => setStep(done ? 0 : step + 1)} />
  </div>;
}

function CrmDemo() {
  const [stage, setStage] = useState(0);
  const [note, setNote] = useState("Would like a Saturday viewing");
  const [outcome, setOutcome] = useState("Callback requested");
  const editing = stage === 1;
  return <div className="sample customer-desk">
      <div className="call-ticket">
        <PhoneIncoming size={26} aria-hidden />
        <p className="demo-label">Fictional property inquiry · Local session only</p>
        <h3>Mira Shah · Lead 024</h3>
        <p role="status">{["Incoming call matched to record", "Connected · Can I visit on Saturday?", "Ended · Record updated"][stage]}</p>
        <label>Call notes<textarea rows={2} disabled={!editing} value={note} maxLength={240} onChange={e => setNote(e.target.value)} /></label>
        <label>Disposition<select disabled={!editing} value={outcome} onChange={e => setOutcome(e.target.value)}>
          <option>Callback requested</option><option>Viewing booked</option><option>Closed</option>
        </select></label>
        <Advance guideId={stage === 0 ? "incoming" : undefined} action={["Answer call", "End call and save"][stage]} onClick={() => {
          if (stage === 2) { setNote("Would like a Saturday viewing"); setOutcome("Callback requested"); }
          setStage((stage + 1) % 3);
        }} />
      </div>
      <div className="activity">
        <h4>Activity history</h4>
        <ol className="timeline" aria-live="polite">{stage === 2 && <li><strong>{outcome}</strong> · {note}</li>}<li>Today · Incoming inquiry</li><li>Yesterday · Requested the Hill Road listing</li></ol>
      </div>
  </div>;
}

const locales = [
  ["English", "en", "Incoming call", "Customer record", "Order inquiry"],
  ["Français", "fr", "Appel entrant", "Fiche client", "Suivi de commande"],
  ["Español", "es", "Llamada entrante", "Ficha del cliente", "Consulta de pedido"],
  ["Italiano", "it", "Chiamata in arrivo", "Scheda cliente", "Richiesta sull’ordine"],
  ["Bahasa Indonesia", "id", "Panggilan masuk", "Data pelanggan", "Pertanyaan pesanan"],
  ["Deutsch", "de", "Eingehender Anruf", "Kundendaten", "Bestellanfrage"],
  ["Ελληνικά", "el", "Εισερχόμενη κλήση", "Καρτέλα πελάτη", "Ερώτηση παραγγελίας"],
  ["Русский", "ru", "Входящий звонок", "Карточка клиента", "Вопрос о заказе"],
  ["日本語", "ja", "着信", "顧客情報", "注文のお問い合わせ"],
  ["Filipino", "fil", "Papasok na tawag", "Tala ng customer", "Tanong tungkol sa order"],
  ["Nederlands", "nl", "Inkomend gesprek", "Klantgegevens", "Vraag over bestelling"],
  ["Bahasa Melayu", "ms", "Panggilan masuk", "Rekod pelanggan", "Pertanyaan pesanan"],
  ["हिन्दी", "hi", "इनकमिंग कॉल", "ग्राहक विवरण", "ऑर्डर की जानकारी"],
];

const languageScreens = serviceMedia["multi-language-dialer"].gallery;
const sampleControls: Record<string, string[]> = {
  en: ["Answer", "Hold", "Transfer"],
  fr: ["Répondre", "Attente", "Transférer"],
  es: ["Responder", "En espera", "Transferir"],
  it: ["Rispondi", "In attesa", "Trasferisci"],
  id: ["Jawab", "Tahan", "Transfer"],
  de: ["Annehmen", "Halten", "Weiterleiten"],
  el: ["Απάντηση", "Αναμονή", "Μεταφορά"],
  ru: ["Ответить", "Удержать", "Перевести"],
  ja: ["応答", "保留", "転送"],
  hi: ["उत्तर दें", "होल्ड करें", "ट्रांसफ़र करें"],
  fil: ["Sagutin", "I-hold", "Ilipat"],
  nl: ["Opnemen", "Wachtstand", "Doorverbinden"],
  ms: ["Jawab", "Tahan", "Pindahkan"],
};

function LanguageDemo() {
  const [locale, setLocale] = useState(2);
  const [, lang, incoming, record, request] = locales[locale];
  const index = languageScreens.findIndex(screen => screen.lang === lang);
  return <div className="language-preview">
    <div className="sample language-desk">
      <div>
        <label><Languages size={20} aria-hidden /> Sample agent language
          <select data-guide-id="sample-language" value={locale} onChange={e => setLocale(+e.target.value)} aria-controls="screens">
            {locales.map(([name], index) => <option key={name} value={index}>{name}</option>)}
          </select>
        </label>
        <p>Only this fictional workspace changes. The site language stays the same.</p>
      </div>
      <div lang={lang} role="status" className="rounded-xl bg-white p-5">
        <p className="demo-label">{incoming}</p>
        <h3>{record} · Mira</h3>
        <p>{request} #024</p>
        <ul className="agent-controls">{sampleControls[lang].map(action => <li key={action}>{action}</li>)}</ul>
      </div>
    </div>
    <section id="screens" aria-label="Product screens">
      <Screens items={languageScreens} selection={{
        index,
        choose: next => setLocale(locales.findIndex(([,code]) => code === languageScreens[next].lang)),
      }} />
    </section>
  </div>;
}

function AvatarDemo() {
  const [prompt, setPrompt] = useState(0);
  const prompts = [
    ["Greeting", "Hello, who’s calling?", "This is the reservations desk. Is now a good time to discuss your trip?"],
    ["Product information", "Does the room include breakfast?", "Breakfast is included with the garden suite."],
    ["Wrap-up", "Please send me the room details.", "I’ll send the details after our call. Thank you for your time."],
  ];
  return <div className="sample response-library">
    <div>
      <p className="demo-label">Fictional hotel call · Transcript only</p>
      <div role="group" aria-label="Choose a recorded response" className="sample-actions">
        {prompts.map(([label], index) => <button data-guide-id="transcript" key={label} type="button" className={button} aria-pressed={prompt === index} onClick={() => setPrompt(index)}>{label}</button>)}
      </div>
    </div>
    <div className="transcript" role="status">
      <p>Guest · {prompts[prompt][1]}</p>
      <blockquote className="mt-4 rounded-xl bg-white p-5 text-midnight">Agent clip · {prompts[prompt][2]}</blockquote>
    </div>
  </div>;
}

const stages = [
  ["SIP trunk", "A call to the shop arrives on a SIP trunk. Asterisk reads the number the customer dialed."],
  ["Dial plan", "The shop is open, so the dial plan sends the caller to the daytime menu."],
  ["IVR", "The caller chooses repairs. The menu sends that choice to the support queue."],
  ["Extension", "The queue offers the call to the available technician at extension 204."],
];

const destinations = [
  ["Auto-attendant", "The caller presses 1 for sales. The menu connects extension 201."],
  ["Queue", "Support is busy. The caller waits until extension 202 becomes available."],
  ["Forwarding", "Extension 201 is away. Forward the call to extension 203."],
  ["Voicemail", "After hours, take a message for extension 204 and notify the team by email."],
];

function CompactPath({ pbx, node, setNode }: { pbx: boolean; node: number; setNode: (value: number) => void }) {
  const choices = pbx ? destinations : stages;
  const x = (i: number) => 50 + i * 100;
  return <div className="demo-stage sample">
    <p className="demo-label">{pbx ? "Incoming call · Choose a route" : "Repairs desk · Select a stage"} · Fictional</p>
    <svg viewBox="0 0 400 72" aria-hidden="true" className="mt-3 w-full">
      <path d={pbx ? "M200 4V24" : "M50 56H350"} stroke={pbx ? "#103E70" : "#95b4ce"} strokeWidth="3" />
      {!pbx && node > 0 && <path d={`M50 56H${x(node)}`} stroke="#103E70" strokeWidth="3" />}
      {choices.map(([label], i) => {
        const color = (pbx ? i === node : i <= node) ? "#103E70" : "#63788c";
        return <g key={label} onClick={() => setNode(i)} className="cursor-pointer">
          {pbx && <path d={`M200 24 Q${x(i)} 24 ${x(i)} 56`} stroke={color} fill="none" strokeWidth="3" />}
          <circle cx={x(i)} cy={56} r="15" stroke={node === i ? "#ff850b" : "none"} strokeWidth="2" fill={color} />
          <text x={x(i)} y="61" textAnchor="middle" fill="#fff">{i + 1}</text>
        </g>;
      })}
    </svg>
    <div className="path-options">
      {choices.map(([name], i) => <button data-guide-id={pbx ? "extension" : "plan"} key={name} type="button" aria-pressed={i === node} onClick={() => setNode(i)}>{i + 1}. {name}</button>)}
    </div>
    <p className="mt-4 min-h-20" role="status">{choices[node][1]}</p>
  </div>;
}

function DialPlan({compact}: {compact: boolean}) {
  const [node, setNode] = useState(0);
  if (compact) return <CompactPath pbx={false} node={node} setNode={setNode} />;
  const x = (i: number) => 50 + i * 100;
  return <div className="demo-stage sample dial-plan">
    <div>
      <p className="demo-label">Repairs desk · Select a stage · Fictional</p>
      <div className="path-options">
        {stages.map(([name], i) => <button data-guide-id="plan" key={name} type="button" aria-pressed={i === node} onClick={() => setNode(i)}>{i + 1}. {name}</button>)}
      </div>
      <label>Jump to stage<select data-guide-id="plan" value={node} onChange={e => setNode(+e.target.value)}>
        {stages.map(([name], i) => <option key={name} value={i}>{i+1}. {name}</option>)}
      </select></label>
    </div>
    <div className="plan-panel">
      <svg viewBox="0 0 400 94" aria-hidden="true">
        <path d="M50 36H350" stroke="#95b4ce" strokeWidth="3" />
        {node > 0 && <path key={node} d={`M50 36H${x(node)}`} pathLength="1" className="demo-live-path" />}
        {stages.map(([label], i) => <g key={label} onClick={() => setNode(i)} className="cursor-pointer">
          <circle cx={x(i)} cy="36" r="18" stroke={node === i ? "#ff850b" : "none"} strokeWidth="2" fill={i <= node ? "#103E70" : "#546b82"} />
          <text x={x(i)} y="41" textAnchor="middle" fill="#fff">{i + 1}</text>
          <text x={x(i)} y="77" textAnchor="middle" fontSize="12" fill="#103e70">{label}</text>
        </g>)}
      </svg>
      <h3>{stages[node][0]}</h3>
      <p role="status">{stages[node][1]}</p>
    </div>
  </div>;
}

function Switchboard({compact}: {compact: boolean}) {
  const [dest, setDest] = useState(0);
  if (compact) return <CompactPath pbx node={dest} setNode={setDest} />;
  return <div className="switchboard">
    <p className="demo-label">Incoming call · Choose a route · Fictional</p>
    <div className="path-options">
      <svg viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true">
        {destinations.map(([name], i) => <path key={name} d={`M300 100 L${i < 2 ? 180 : 420} ${i % 2 ? 150 : 50} H${i < 2 ? 75 : 525}`}
          fill="none" stroke={i === dest ? "#ff850b" : "#b9cedf"} strokeWidth={i === dest ? 4 : 2} />)}
      </svg>
      <div className="exchange"><Building2 aria-hidden />PBX</div>
      {destinations.map(([name], i) => <button data-guide-id="extension" key={name} type="button" aria-pressed={dest === i} onClick={() => setDest(i)}>
        <span>{name}</span><small>Ext. 20{i+1}</small>
      </button>)}
    </div>
    <p role="status">{destinations[dest][1]}</p>
  </div>;
}

const loads = [
  ["Normal", [8,8,7,7], "All four Asterisk servers share new calls."],
  ["Heavy load", [14,14,13,13], "All four Asterisk servers share a larger batch."],
  ["Interruption", [18,0,18,18], "B is offline. New calls go to A, C and D if capacity allows. Active calls may be interrupted."],
  ["Recovery", [14,14,13,13], "B passes its health check and rejoins the rotation for new calls."],
] as const;

function Cluster({compact}: {compact: boolean}) {
  const [load, setLoad] = useState(0);
  const [, counts, description] = loads[load];
  return <div className={compact ? "cluster demo-stage sample" : "cluster topology"}>
    <p className="demo-label">Fictional cluster · Illustrative call counts</p>
    <h2>Example Dialer Cluster Architecture</h2>
    <div className="sample-actions">{loads.map(([title], i) => <button data-guide-id="scenario" type="button" key={title} className={button} aria-pressed={load === i} onClick={() => setLoad(i)}>{title}</button>)}</div>
    <div className="cluster-services">
      <div><Monitor aria-hidden />1 Dedicated Web Server</div>
      <div><Database aria-hidden />1 Dedicated Database Server</div>
    </div>
    <h3 className="text-center">{!compact && <Network aria-hidden size={22} />}Load balancer · {counts.reduce<number>((a,b) => a + b, 0)} calls</h3>
    <svg viewBox="0 0 400 35" preserveAspectRatio="none" aria-hidden="true" className="w-full">
      <path d="M200 0V12M50 12H350" fill="none" stroke="currentColor" strokeWidth="2" />
      {counts.map((n,i) => <path key={i} d={`M${50+i*100} 12V35`} stroke={n ? "currentColor" : "#8b9cad"} strokeWidth={n ? 1 + n/9 : 1} strokeDasharray={n ? undefined : "3 3"} />)}
    </svg>
    <p className="cluster-nodes">4 Dedicated Asterisk Servers</p>
    <div className="servers" aria-live="polite">
      {counts.map((n,i) => <div key={i} data-online={!!n}>
        <Server size={20} aria-hidden />
        <strong>{!compact && "Node "}{"ABCD"[i]} · {n}</strong>
        <div className="sample-bar"><div style={{width:n/20*100+"%"}} /></div>
        {n ? "Online" : "Offline"}
      </div>)}
    </div>
    <div className="cluster-services">
      <div><Database aria-hidden />1 Slave Database Server</div>
      <div><HardDrive aria-hidden />1 Recording or Backup Server</div>
    </div>
    <p role="status" className="mt-3 min-h-16">{description}</p>
  </div>;
}

export function ServiceDemo({ slug, compact = false }: { slug: ServiceSlug; compact?: boolean }) {
  switch (slug) {
    case "ivr-solution": return <IvrDemo compact={compact} />;
    case "asterisk-development": return <DialPlan compact={compact} />;
    case "pbx-solution": return <Switchboard compact={compact} />;
    case "cluster-dialer-setup": return <Cluster compact={compact} />;
    case "multi-language-dialer": return <LanguageDemo />;
    case "avatar-dialer": return <AvatarDemo />;
    case "crm-dialer": return <CrmDemo />;
    case "custom-vicidial": return null;
    case "voice-broadcasting-software":
    case "call-center-dialer": return <StatusDemo scenario={scenarios[slug]} />;
    default: return <DialerComparison slug={slug} />;
  }
}
