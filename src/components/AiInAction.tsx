import { useState } from "react";
import {
  ArrowRight, BrainCircuit, ChartNoAxesCombined, Check, CircleAlert, CircleCheck,
  Clock, Headset, Lightbulb, MessageSquareMore, Mic, MicOff, Pause, Phone,
  PhoneForwarded, PhoneOff, Play, RotateCcw, Settings, Smile, Sparkles, Target,
  TriangleAlert, UserRound,
} from "lucide-react";
import "./AiInAction.css";

const benefits = [
  [Headset, "Improve Agent Confidence"],
  [ChartNoAxesCombined, "Increase Sales Success"],
  [Target, "Deliver Consistent Experience"],
  [Settings, "Seamless VICIdial Integration"],
] as const;
const flow = ["Greeting", "Customer Need", "Objection", "AI Suggestion", "Close"];

function SampleCall() {
  const [status, setStatus] = useState<"Connected" | "On hold" | "Transferred" | "Ended">("Connected");
  const [muted, setMuted] = useState(false);
  const held = status === "On hold";
  const done = status === "Ended" || status === "Transferred";
  return <div className="ai-agent" role="group" aria-label="Sample call">
    <div className="ai-identity">
      <span><img fetchPriority="high" src="/images/solutions/ai-integration-section.png" alt="Agent with a headset" /></span>
      <div><strong>Agent 102</strong>Outbound Campaign</div>
    </div>
    <div className="ai-line">
      <span role="status" data-active={status === "Connected"}><Phone size={14}/>{status}</span>
      <Clock size={17}/> 00:01:24
    </div>
    <div className="ai-wave" aria-hidden="true">
      {[9,12,18,27,38,23,14,11,16,21,12,17,32,46,29,15,11,8,15,19,30,37,19,15,10,16,26,21,13,9].map((height,i) =>
        <i key={i} style={{height: held || done || muted ? 3 : height}}/>)}
    </div>
    <div className="ai-keys">
      {done ? <button type="button" onClick={()=>{setStatus("Connected");setMuted(false);}}><RotateCcw/>Restart demo</button> : <>
        <button type="button" onClick={()=>setStatus(held ? "Connected" : "On hold")}>{held ? <Play/> : <Pause/>}{held ? "Resume" : "Hold"}</button>
        <button type="button" onClick={()=>setStatus("Transferred")}><PhoneForwarded/>Transfer</button>
        <button type="button" onClick={()=>setMuted(!muted)}>{muted ? <MicOff/> : <Mic/>}{muted ? "Unmute" : "Mute"}</button>
        <button type="button" className="ai-end" onClick={()=>setStatus("Ended")}><PhoneOff/>End Call</button>
      </>}
    </div>
  </div>;
}

export function AiInAction() {
  return <section id="ai-in-action" className="ai-action" aria-labelledby="ai-heading">
    <span className="ai-tag"><Sparkles size={14}/>New Product</span>
    <h1 id="ai-heading">See <span>AI</span> in Action</h1>
    <p>Real-time AI guidance for smarter customer conversations.</p>
    <div className="ai-console">
      <div className="ai-bar"><strong>KingAsterisk</strong><BrainCircuit size={22}/> AI Assistant for Script <span>Demo Live</span></div>
      <div className="ai-panes">
        <SampleCall/>
        <div className="ai-chat">
          <h3><MessageSquareMore/> Live Conversation</h3>
          <div><UserRound/><p><b>Customer</b>I already have a service provider. Why should I switch?<time>00:00:15</time></p></div>
          <div><Headset/><p><b>Agent</b>I understand. May I ask what you like most about your current service?<time>00:00:20</time></p></div>
        </div>
        <div className="ai-tips">
          <h3><BrainCircuit/> AI Assistant <small>Smart Guidance</small></h3>
          <div><b><CircleAlert/>Objection Detected</b>Existing service provider</div>
          <div><b><CircleCheck/>AI Suggested Response</b>“I understand. May I ask what you like most about your current service? We may be able to offer an alternative that better meets your needs.”</div>
          <div><b><Lightbulb/>Next Best Question</b>“What is the most important factor you consider when choosing a service?”</div>
        </div>
      </div>
      <div className="ai-stats">
        <div><strong>92%</strong>Script Match</div>
        <div><Smile color="#138643"/>Positive<br/>Sentiment</div>
        <div><TriangleAlert color="#cc1727"/>1<br/>Objection</div>
        <div className="ai-flow">Conversation Flow
          <ol>{flow.map((step,index)=><li key={step}><span>{index < 2 ? <Check size={14}/> : index === 2 && "!"}</span>{step}</li>)}</ol>
        </div>
      </div>
    </div>
    <ul className="ai-benefits">{benefits.map(([Icon,label])=><li key={label}><Icon/>{label}</li>)}</ul>
    <a href="/#submit-request">Request a Demo <ArrowRight size={18}/></a>
    <svg className="ai-swoop" aria-hidden="true" viewBox="0 0 1200 100" preserveAspectRatio="none">
      <path fill="#e1efff" d="M0 15 Q220 108 410 100 H720 C1050 90 1050 35 1200 0 V100 H0Z"/>
      <path fill="#4495fb" d="M0 21 Q120 90 285 100 H900 C1070 96 1110 30 1200 21 V100 H0Z"/>
      <path fill="#08295f" d="M0 15 C100 20 110 91 285 100 H950 C1080 97 1130 42 1200 40 V100 H0Z"/>
    </svg>
  </section>;
}
