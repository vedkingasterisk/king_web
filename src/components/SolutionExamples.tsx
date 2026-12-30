import { BillingComparison, CarrierMap, HeroCopy } from "./SolutionHero";
import {useRef, useState} from "react";
import { ArrowRight, Check, FileText, RotateCcw, X } from "lucide-react";
import { destinations, rankRoutes, rateCall, reviewedNote, suggestions, transcript, type Carrier, type Destination, type Policy, type Rule } from "../data/solutionExamples";
import { solutionMedia } from "../data/solutionMedia";
import { AiInAction } from "./AiInAction";
import { Gallery } from "./SolutionGallery";
import { Chapter, Closing, CopyText } from "./SolutionParts";

function Actions({primary,secondary}: {primary:string;secondary:string}) {
  return <div className="actions">
    <a data-guide-id="try" href="#try" className="action">{primary} <ArrowRight size={16}/></a>
    <a href="/#submit-request" className="text-link">{secondary}</a>
  </div>;
}

function Choice<T extends string>({label,values,value,choose,guideId}: {
  guideId?: "policy" | "rule";
  label:string; values:readonly T[]; value:T; choose:(value:T)=>void;
}) {
  return <div role="group" aria-label={label} className="choice">
    {values.map(item=><button data-guide-id={guideId} key={item} aria-pressed={value===item} onClick={()=>choose(item)}>{item}</button>)}
  </div>;
}

export function RouteGrid() {
  const [area,setArea] = useState<Destination>("North");
  const [policy,setPolicy] = useState<Policy>("Lowest rate");
  const [offline,setOffline] = useState<Carrier[]>([]);
  const [winner,backup] = rankRoutes(area,policy,offline);
  const reset=()=>{setArea("North");setPolicy("Lowest rate");setOffline([]);};
  return <>
    <div className="solution-hero routing-hero" data-solution-entry>
      <HeroCopy label="Route Grid" title="Which route should this call take?"
        lead="Compare carrier rates and priorities. Switch off the selected carrier to see which route takes over."
        action="Test a route" secondary="Discuss your routing rules"/>
      <CarrierMap area={area} offline={offline} winner={winner?.id} backup={backup?.id}/>
    </div>
    <section id="try" className="route-grid" data-solution-entry>
      <h2 className="eyebrow">Routing simulation · sample carriers and rates</h2>
      <div className="policies">
        <Choice<Destination> label="Destination" values={["North","South"]} value={area} choose={setArea}/>
        <Choice<Policy> guideId="policy" label="Policy" values={["Lowest rate","Preferred carrier"]} value={policy} choose={setPolicy}/>
        <button className="text-link" onClick={reset}><RotateCcw size={15}/> Reset</button>
      </div>
      <table aria-label={"Carriers for "+area}>
        <thead><tr><th>Carrier</th><th>Rate per minute</th><th>Priority</th><th>Availability</th><th>Decision</th></tr></thead>
        <tbody>{destinations[area].map(({id,rate,priority})=>{
          const on=!offline.includes(id);
          const selected=winner?.id===id;
          return <tr key={id} data-winner={selected}>
            <th scope="row">Carrier {id}</th>
            <td data-label="Rate per minute">{(rate/10).toFixed(1)}¢</td>
            <td data-label="Priority">{priority}</td>
            <td><button role="switch" aria-label={"Carrier "+id+" availability"} aria-checked={on}
              onClick={()=>setOffline(on ? [...offline,id] : offline.filter(value=>value!==id))}>
              <span/>{on?"Available":"Unavailable"}
            </button></td>
            <td data-label="Decision">{!on?"Excluded":selected?"Selected":backup?.id===id?"Fallback":"Eligible"}</td>
          </tr>;
        })}</tbody>
      </table>
      <p role="status">{winner ? <>
        <strong>{area} → Carrier {winner.id}</strong> {policy==="Lowest rate" ? "has the lowest eligible rate" : "has the highest available preference"}.
        {backup ? " Carrier "+backup.id+" is next in line." : " No fallback is available."}
      </> : <strong>No eligible route</strong>}</p>
      <small>Preview only. No calls or system changes.</small>
    </section>
    <div className="rules">
      <Chapter id="overview" title="Set the rules before a call arrives"><p>Start with the destination. Remove unavailable routes, then rank the remaining options by your chosen policy. Keep a second eligible route ready when continuity matters.</p></Chapter>
      <Chapter id="features" title="See why a carrier was chosen"><p>Show the matching destination, the carriers considered and the rule that selected the next hop. A smaller priority number means a stronger preference. It also breaks a tie on price.</p></Chapter>
      <Chapter id="benefits" title="Plan for the exception"><p>An unavailable carrier should disappear from consideration. When no route meets the rules, show the exception clearly so an operator knows what to investigate.</p></Chapter>
    </div>
    <Closing question="Which destinations and fallback rules matter most to your operation?" href="/contact/" action="Discuss your routing rules">
      <a className="text-link" href="/solutions/voip-billing-software/">VoIP Billing Software →</a>
    </Closing>
  </>;
}

const money=(cents:number)=>"$"+(cents/100).toFixed(2);

export function Billing() {
  const [seconds,time] = useState("61");
  const [rate,price] = useState("0.10");
  const [answered,answer] = useState(true);
  const [rule,change] = useState<Rule>("60/60");
  const bill=rateCall(seconds,rate,answered,rule);
  const reset=()=>{time("61");price("0.10");answer(true);change("60/60");};
  return <>
    <div className="solution-hero billing-hero" data-solution-entry>
      <HeroCopy label="VoIP Billing Software" title="Show the maths behind every call."
        lead="See how the same call can cost different amounts under two billing rules. Change the duration or rate to compare them."
        action="Calculate a sample call" secondary="Discuss your billing workflow"/>
      <BillingComparison seconds={seconds} rate={rate} answered={answered} rule={rule}/>
    </div>
    <section id="try" className="calculator" aria-label="Sample call rating" data-solution-entry>
      <div className="inputs">
        <label>Connection status<select className="field" value={answered?"Answered":"Unanswered"} onChange={e=>answer(e.target.value==="Answered")}>
          <option>Answered</option><option>Unanswered</option>
        </select></label>
        <label>Answered seconds<input className="field" inputMode="numeric" value={seconds} onChange={e=>time(e.target.value)} aria-invalid={bill.error?.includes("seconds")??false}/></label>
        <label>Rate in USD per minute<input className="field" inputMode="decimal" value={rate} onChange={e=>price(e.target.value)} aria-invalid={bill.error?.includes("rate")??false}/></label>
        <Choice<Rule> guideId="rule" label="Billing increment" values={["60/60","60/6"]} value={rule} choose={change}/>
        <button className="text-link" onClick={reset}><RotateCcw size={16}/> Reset</button>
      </div>
      <article className="receipt">
        <span className="eyebrow">Illustrative example · no payment</span>
        <div role="status" className="amount">{bill.error ? <p>{bill.error}</p> :
          <><h2>Line total</h2><strong key={bill.cents} className="updated">{money(bill.cents)}</strong></>}</div>
        {!bill.error && <><dl>
          <div><dt>Destination</dt><dd>Sample zone A</dd></div>
          <div><dt>Connection</dt><dd>{answered?"Answered":"Unanswered"}</dd></div>
          <div><dt>Raw duration</dt><dd>{bill.raw} s</dd></div>
          <div><dt>Rounding · {rule}</dt><dd>+{bill.adjustment} s</dd></div>
          <div><dt>Billable duration</dt><dd>{bill.billed} s</dd></div>
          <div><dt>Sample rate</dt><dd>${bill.rate}/min</dd></div>
        </dl>
        <p>{!answered?"Unanswered calls are excluded from rating.":bill.billed===0?"Zero seconds incur no charge.":rule==="60/60"?"Round each started minute up to a full minute.":"Bill the first minute, then round up in six-second intervals."}</p>
        <p className="equation">{bill.billed} s ÷ 60 × ${bill.rate} = {money(bill.cents)}</p></>}
        <small>Rounded once to the nearest cent, half up. Sample rates exclude taxes and fees. This is not a quotation.</small>
      </article>
    </section>
    <Gallery items={solutionMedia["voip-billing-software"].gallery} variant="billing" />
    <div className="explanation">
      <Chapter id="overview" title="Read the call record"><p>Start with the destination, connection status and answered duration. These are the details a rating workflow uses to match a call to the selected rule.</p></Chapter>
      <Chapter id="features" title="Compare billing increments"><p>One plan rounds each started minute up to a full minute. Another bills the first minute and then rounds the remaining time to six-second intervals. Change the rule to see how the same call is rated.</p></Chapter>
      <Chapter id="benefits" title="Review the difference"><p>Keep raw duration, billable duration, rate and charge together. When a customer asks about a line item, your team can walk through the calculation step by step.</p></Chapter>
    </div>
    <Closing question="How do you rate calls today, and where do disputes take time?" action="Discuss your billing workflow">
      <a className="text-link" href="/solutions/route-grid/">Route Grid →</a>
    </Closing>
  </>;
}

export function Notes() {
  const lines = useRef<HTMLDivElement>(null);
  function inspect(index:number) {
    highlight(index);
    if (window.matchMedia("(min-width:741px)").matches) {
      lines.current?.querySelectorAll("blockquote")[index].scrollIntoView({block:"nearest",behavior:"instant"});
    }
  }
  const [notes,setNotes]=useState(suggestions);
  const [source,highlight]=useState<number|null>(0);
  const [preview,show]=useState(false);
  const [edited,mark]=useState(false);
  const restore=()=>{setNotes(suggestions);highlight(0);show(false);mark(false);};
  const content=reviewedNote(notes);
  return <>
    <AiInAction/>
    <div className="notes-title" data-solution-entry>
      <h2>The call ends. The next step is ready for review.</h2>
      <div><p className="lead">Connect conversation notes to the work that follows. Explore how an agent could check a suggested summary, correct a detail and prepare a follow-up before anything reaches the CRM.</p>
        <Actions primary="Review a sample call" secondary="Plan an AI integration"/>
      </div>
    </div>
    <section id="try" className="review" data-solution-entry>
      <div className="conversation" ref={lines}>
        <h2 className="eyebrow">Interactive example · prewritten suggestions · nothing is sent</h2>
        {transcript.map(([time,person,line],i)=><blockquote key={time} data-active={source===i}>
          <span><time>{time}</time> {person}</span>
          <p>“{line}”</p>
        </blockquote>)}
      </div>
      <aside className="suggestions">
        <h2>{preview?"Reviewed note":"Suggested notes"}</h2>
        <p role="status">{edited?"Edited locally":"Sample draft"} · Timezone — Not specified</p>
        {preview ? <>{content?<CopyText value={content} label="Note"/>:<p>No details selected.</p>}</> :
          notes.map(note=><div key={note.source} className="suggestion" data-active={note.source===source}>
            <div>
              <button data-guide-id="source" className="source-link" aria-pressed={source===note.source} onClick={()=>inspect(note.source)}>
                {note.label} · {transcript[note.source][0]}
              </button>
              <button className="remove" aria-label={"Remove "+note.label} onClick={()=>{
                const remaining=notes.filter(item=>item!==note);
                setNotes(remaining);mark(true);
                if(source===note.source) highlight(remaining[0]?.source??null);
              }}><X size={17}/></button>
            </div>
            <textarea aria-label={note.label} rows={2} value={note.text} onFocus={()=>highlight(note.source)}
              onChange={event=>{mark(true);setNotes(notes.map(item=>item===note?{...item,text:event.target.value}:item));}}/>
            {source===note.source && <q className="inline-quote">{transcript[note.source][2]}</q>}
          </div>)}
        <div className="actions">
          <button className="action" onClick={()=>show(!preview)}><FileText size={16}/>{preview?"Edit suggestions":"Preview reviewed note"}</button>
          <button className="text-link" onClick={restore}>Restore sample</button>
        </div>
      </aside>
    </section>
    <div className="note-guide">
      <Chapter id="overview" title="Find the moment that matters"><p>A summary is easier to trust when the reviewer can see its source. Pick a suggested detail to find the exact line that supports it.</p></Chapter>
      <Chapter id="features" title="Keep the agent in control"><p>The agent can rewrite a summary, remove an unnecessary detail or leave an uncertain field blank. Only the reviewed note belongs in the next step.</p></Chapter>
      <Chapter id="benefits" title="Choose what reaches the CRM"><p>Map the approved summary, follow-up and owner to the fields your team already uses. Decide what stays out of the record before designing a live integration.</p></Chapter>
    </div>
    <Closing question="Which part of your after-call work would you like to review first?" action="Plan an AI integration">
      <a className="text-link" href="/solutions/crm-development/">CRM Integration →</a>
    </Closing>
  </>;
}

export function ExamplePreview({kind}:{kind:"routes"|"receipt"|"transcript"}) {
  const [alternate,toggle] = useState(false);
  const bill = rateCall("61","0.10",true,alternate?"60/6":"60/60");
  const area = alternate?"South":"North";
  const carrier=rankRoutes(area,"Lowest rate",[])[0];
  return <div className="mini">
    <span className="eyebrow">Interactive sample</span>
    <p role="status">{kind==="receipt" ? <>61 seconds · {alternate?"60/6":"60/60"} → {"error" in bill ? bill.error : money(bill.cents)}</> :
      kind==="routes" ? <>{area} → Carrier {carrier.id} · {(carrier.rate/10).toFixed(1)}¢/min</> :
      alternate?suggestions[2].text:"“"+transcript[2][2]+"”"}</p>
    <button className="text-link" onClick={()=>toggle(!alternate)}>
      {kind==="routes" ? "Try "+(alternate?"North":"South") : kind==="receipt"?"Switch to "+(alternate?"60/60":"60/6"):alternate?"Show quote":"See suggested task"}
      {alternate?<Check size={16}/>:<ArrowRight size={16}/>}
    </button>
  </div>;
}
