import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BrainCircuit,
  ChartNoAxesCombined,
  Check,
  CircleAlert,
  CircleCheck,
  Clock,
  Headset,
  Lightbulb,
  Maximize,
  MessageSquareMore,
  Mic,
  MicOff,
  Minimize,
  Minus,
  Pause,
  Phone,
  PhoneForwarded,
  PhoneOff,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Smile,
  Sparkles,
  Square,
  Target,
  TriangleAlert,
  UserRound,
  Volume2,
} from "lucide-react";
import "./AiInAction.css";

const benefits = [
  [Headset, "Improve Agent Confidence"],
  [ChartNoAxesCombined, "Increase Sales Success"],
  [Target, "Deliver Consistent Experience"],
  [Settings, "Seamless VICIdial Integration"],
] as const;

// Scripted call highlights. Each stage drives the transcript, coaching and score together.
const stages = [
  {
    name: "Greeting",
    start: 0,
    score: 85,
    sentiment: "Neutral",
    customer: "Hello, this is Maya. Who’s calling?",
    agent: "Hi Maya, it’s Sam from KingAsterisk. Is now a good time?",
    signal: "Call Connected",
    context: "First contact",
    response: "I’m following up on your contact center inquiry. Do you have a minute to talk?",
    question: "How does your team handle incoming calls today?",
  },
  {
    name: "Customer Need",
    start: 7,
    score: 89,
    sentiment: "Positive",
    customer: "We have two teams. Customers often have to explain the same issue twice.",
    agent: "What happens when a call moves between teams?",
    signal: "Need Identified",
    context: "Context lost during transfers",
    response: "It sounds like your agents need the customer’s history on screen when a call comes in.",
    question: "Where do your agents keep customer notes today?",
  },
  {
    name: "Objection",
    start: 15,
    score: 92,
    sentiment: "Positive",
    customer: "I already have a service provider. Why should I switch?",
    agent: "I understand. May I ask what you like most about your current service?",
    signal: "Objection Detected",
    context: "Existing service provider",
    response:
      "I understand. May I ask what you like most about your current service? We may be able to offer an alternative that better meets your needs.",
    question: "What is the most important factor you consider when choosing a service?",
  },
  {
    name: "AI Suggestion",
    start: 100,
    score: 96,
    sentiment: "Positive",
    customer: "We like the dialer. We just need better handoffs.",
    agent: "Let’s look at how to keep your dialer and share notes between teams.",
    signal: "Objection Addressed",
    context: "Keep the current dialer",
    response: "We can show you how an agent reviews a call summary before adding it to your CRM.",
    question: "Would you like to see a sample transfer with the notes attached?",
  },
  {
    name: "Close",
    start: 118,
    score: 98,
    sentiment: "Positive",
    customer: "Yes, could we see that tomorrow afternoon?",
    agent: "Of course. Would 2 pm work for both teams?",
    signal: "Next Step Identified",
    context: "Customer requested a walkthrough",
    response: "Let’s include both team leads so they can see what each agent sees during the transfer.",
    question: "Which time zone should I use for the invitation?",
  },
];
const finish = 136;
const objectionPreview = 84;
const waveform = [
  9, 12, 18, 27, 38, 23, 14, 11, 16, 21, 12, 17, 32, 46, 29, 15, 11, 8, 15, 19, 30, 37, 19, 15, 10, 16, 26,
  21, 13, 9,
];
function clock(seconds: number) {
  return new Date(seconds * 1000).toISOString().slice(11, 19);
}

function ReadResponse({ text }: { text: string }) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice>();
  const [reading, setReading] = useState(false);
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  useEffect(() => {
    const speech = window.speechSynthesis;
    if (!speech) return;
    const load = () => setVoice(speech.getVoices().find((v) => v.localService && /^en\b/i.test(v.lang)));
    load();
    speech.addEventListener("voiceschanged", load);
    return () => {
      speech.removeEventListener("voiceschanged", load);
      if (current.current) speech.cancel();
    };
  }, []);
  if (!voice) return null;
  function read() {
    if (current.current) {
      speechSynthesis.cancel();
      current.current = null;
      setReading(false);
      return;
    }
    const line = new SpeechSynthesisUtterance(text);
    line.voice = voice!;
    line.onend = line.onerror = () => {
      if (current.current !== line) return;
      current.current = null;
      setReading(false);
    };
    current.current = line;
    setReading(true);
    speechSynthesis.speak(line);
  }
  const label = reading ? "Stop reading" : "Read suggested response aloud";
  return (
    <button type="button" title={label} aria-label={label} onClick={read}>
      {reading ? <Square /> : <Volume2 />}
    </button>
  );
}

const agentImage = "/images/solutions/ai-integration-section.png";
function CallDashboard() {
  const panel = useRef<HTMLDivElement>(null);
  const [seconds, setSeconds] = useState(objectionPreview);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [muted, setMuted] = useState(false);
  const [transfer, setTransfer] = useState(false);
  const [outcome, setOutcome] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const done = !!outcome || seconds >= finish;
  const running = visible && !collapsed && !paused && !held && !transfer && !done;
  const status = outcome || (done ? "Completed" : transfer ? "Transferring" : held ? "On hold" : "Connected");
  const stage = stages.reduce((last, item) => (seconds >= item.start ? item : last));
  const objection = stage.name === "Objection";
  const objections = seconds >= stages[2].start ? 1 : 0;

  useEffect(() => {
    const node = panel.current!;
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(node);
    const resize = () => setFullscreen(document.fullscreenElement === node);
    setCanExpand(!!document.fullscreenEnabled);
    setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    document.addEventListener("fullscreenchange", resize);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("fullscreenchange", resize);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSeconds((t) => Math.min(t + 1, finish)), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  function seek(time: number, pause: boolean) {
    setSeconds(time);
    setPaused(pause);
    setOutcome("");
    setTransfer(false);
    if (!pause || done) {
      setHeld(false);
      setMuted(false);
    }
  }
  const toggleLabel = collapsed ? "Restore dashboard" : "Minimize dashboard";
  const screenLabel = fullscreen ? "Exit full screen" : "Full screen";
  const playLabel = paused ? "Play demo" : "Pause demo";
  return (
    <div className="ai-console" ref={panel} data-lenis-prevent={fullscreen ? "" : undefined}>
      <div className="ai-bar">
        <strong>KingAsterisk</strong>
        <div>
          <BrainCircuit size={22} /> AI Assistant for Script
        </div>
        <span data-live={running}>{done ? "Demo ended" : running ? "Demo live" : "Demo paused"}</span>
        {!held && !transfer && !collapsed && !done && (
          <button type="button" aria-label={playLabel} title={playLabel} onClick={() => setPaused(!paused)}>
            {paused ? <Play /> : <Pause />}
          </button>
        )}
        {!fullscreen && (
          <button
            type="button"
            title={toggleLabel}
            aria-label={toggleLabel}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <Plus /> : <Minus />}
          </button>
        )}
        {canExpand && !collapsed && (
          <button
            type="button"
            title={screenLabel}
            aria-label={screenLabel}
            onClick={async () => {
              try {
                if (fullscreen) await document.exitFullscreen();
                else await panel.current?.requestFullscreen();
              } catch {
                setCanExpand(false);
              }
            }}
          >
            {fullscreen ? <Minimize /> : <Maximize />}
          </button>
        )}
      </div>
      {!collapsed && (
        <>
          <div className="ai-panes">
            <div className="ai-agent" role="group" aria-label="Sample call">
              <div className="ai-identity">
                <span data-active={!done}>
                  <i>
                    <img
                      fetchPriority="high"
                      src={agentImage}
                      srcSet={import.meta.env.PROD ? [384, 576].map(width => `/images/thumbs${agentImage}.${width}.webp ${width}w`).join(", ") : undefined}
                      sizes="186px" width={3600} height={3600}
                      alt="Agent with a headset"
                    />
                  </i>
                </span>
                <div>
                  <strong>Agent 102</strong>Outbound Campaign
                </div>
              </div>
              <div className="ai-line">
                <span role="status" data-active={status === "Connected"}>
                  <Phone size={14} />
                  {status}
                </span>
                <Clock size={17} /> <time>{clock(seconds)}</time>
              </div>
              <div className="ai-wave" aria-hidden="true" data-playing={running && !muted}>
                {waveform.map((height, i) => (
                  <i
                    key={i}
                    style={{
                      height: held || done || muted || transfer ? 3 : height,
                      animationDelay: -i * 0.17 + "s",
                    }}
                  />
                ))}
              </div>
              {transfer ? (
                <div className="ai-transfer">
                  <b>Transfer sample call to</b>
                  {["Sales", "Support"].map((team) => (
                    <button
                      type="button"
                      key={team}
                      onClick={() => {
                        setOutcome("Transferred to " + team);
                        setTransfer(false);
                      }}
                    >
                      {team}
                    </button>
                  ))}
                  <button type="button" onClick={() => setTransfer(false)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="ai-keys">
                  {done ? (
                    <button type="button" onClick={() => seek(0, false)}>
                      <RotateCcw />
                      Restart demo
                    </button>
                  ) : (
                    <>
                      <button type="button" onClick={() => setHeld(!held)}>
                        {held ? <Play /> : <Pause />}
                        {held ? "Resume" : "Hold"}
                      </button>
                      <button type="button" onClick={() => setTransfer(true)}>
                        <PhoneForwarded />
                        Transfer
                      </button>
                      <button type="button" aria-pressed={muted} onClick={() => setMuted(!muted)}>
                        {muted ? <MicOff /> : <Mic />}
                        {muted ? "Unmute" : "Mute"}
                      </button>
                      <button type="button" className="ai-end" onClick={() => setOutcome("Ended")}>
                        <PhoneOff />
                        End Call
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="ai-chat" key={stage.name}>
              <h3>
                <MessageSquareMore /> Live Conversation
              </h3>
              <div>
                <UserRound />
                <p>
                  <b>Customer</b>
                  {stage.customer}
                  <time>{clock(stage.start)}</time>
                </p>
              </div>
              {seconds >= stage.start + 5 && (
                <div>
                  <Headset />
                  <p>
                    <b>Agent</b>
                    {stage.agent}
                    <time>{clock(stage.start + 5)}</time>
                  </p>
                </div>
              )}
            </div>
            <div className="ai-tips">
              <h3>
                <BrainCircuit /> AI Assistant <small>Smart Guidance</small>
              </h3>
              <div data-warning={objection}>
                <b>
                  {objection ? <CircleAlert /> : <CircleCheck />}
                  {stage.signal}
                </b>
                {stage.context}
              </div>
              <div>
                <b>
                  <CircleCheck />
                  AI Suggested Response
                  {!done && !held && !transfer && <ReadResponse key={stage.name} text={stage.response} />}
                </b>
                “{stage.response}”
              </div>
              <div>
                <b>
                  <Lightbulb />
                  Next Best Question
                </b>
                “{stage.question}”
              </div>
            </div>
          </div>
          <div className="ai-stats">
            <div>
              <strong
                style={{
                  backgroundImage:
                    "radial-gradient(white 55%,transparent 57%),conic-gradient(#138643 " +
                    stage.score +
                    "%,#def5e7 0)",
                }}
              >
                {stage.score}%
              </strong>
              Script Match
            </div>
            <div>
              <Smile color="#138643" />
              {stage.sentiment}
              <br />
              Sentiment
            </div>
            <div>
              <TriangleAlert color={objections ? "#cc1727" : "#637591"} />
              {objections}
              <br />
              {objections ? "Objection" : "Objections"}
            </div>
            <div className="ai-flow">
              Conversation Flow
              <ol>
                {stages.map((item) => {
                  const past = item.start < stage.start || seconds === finish;
                  const active = item === stage && !past;
                  return (
                    <li key={item.name}>
                      <button
                        type="button"
                        aria-current={active ? "step" : undefined}
                        data-past={past}
                        onClick={() =>
                          seek(item.name === "Objection" ? objectionPreview : item.start + 5, true)
                        }
                      >
                        <span>
                          {past ? <Check size={14} /> : active && (objection ? "!" : <Play size={11} />)}
                        </span>
                        {item.name}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function AiInAction() {
  return (
    <section id="ai-in-action" className="ai-action" aria-labelledby="ai-heading">
      <span className="ai-tag">
        <Sparkles size={14} />
        New Product
      </span>
      <h1 id="ai-heading">
        See <span>AI</span> in Action
      </h1>
      <p>Real-time AI guidance for smarter customer conversations.</p>
      <CallDashboard />
      <ul className="ai-benefits">
        {benefits.map(([Icon, label]) => (
          <li key={label}>
            <Icon />
            {label}
          </li>
        ))}
      </ul>
      <a href="/#submit-request">
        Request a Demo <ArrowRight size={18} />
      </a>
      <svg className="ai-swoop" aria-hidden="true" viewBox="0 0 1200 100" preserveAspectRatio="none">
        <path fill="#e1efff" d="M0 15 Q220 108 410 100 H720 C1050 90 1050 35 1200 0 V100 H0Z" />
        <path fill="#4495fb" d="M0 21 Q120 90 285 100 H900 C1070 96 1110 30 1200 21 V100 H0Z" />
        <path fill="#08295f" d="M0 15 C100 20 110 91 285 100 H950 C1080 97 1130 42 1200 40 V100 H0Z" />
      </svg>
    </section>
  );
}
