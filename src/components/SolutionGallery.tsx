import {useRef, useState, type KeyboardEvent} from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { SolutionScreen } from "../data/solutionMedia";
import { Chapter } from "./SolutionParts";

const stages = [
  "Access the calling interface", "Manage the conversation", "Complete the workflow",
  "Review the call log", "Take an incoming call", "Receive a call", "Open the browser",
];
const browserSteps = [
  "Sign in and review the customer information available to the agent.",
  "Use the call controls to mute, hold, resume, or end the conversation.",
  "Record the outcome and return to the next contact or task.",
  "Review the calls handled during the session.",
  "Capture the caller’s details as the call arrives.",
  "An incoming call opens the calling workspace so the agent can see the context.",
  "Start in a supported browser and open the dialer workspace.",
];
const crmSteps = ["Sign in to administer the workspace.", "Review activity at a glance.", "Check recent communication.",
  "Organize campaign activity.", "Find an existing customer.", "Review a new lead.", "Follow a sales opportunity.",
  "Compare sales and service activity.", "Manage users and access."];

export function Gallery({items,variant="browser"}: {items:SolutionScreen[]; variant?:"browser"|"crm"|"billing"|"custom"}) {
  const crm = variant === "crm";
  const browser = variant === "browser";
  const title = {
    browser: "Follow a browser session",
    crm: "Find your way around the CRM",
    billing: "Explore the VoIP billing dashboard",
    custom: "Custom product screens",
  }[variant];
  const [selected,setSelected] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const touch = useRef<number|null>(null);
  const item = items[selected];
  const description = item.description ?? (crm ? crmSteps[selected] : browser ? browserSteps[selected] : undefined);
  function choose(index:number,focus=false) {
    const next = (index+items.length)%items.length;
    setSelected(next);
    const list = strip.current;
    if (list) {
      const button = list.querySelectorAll("button")[next];
      if (focus) button.focus({preventScroll:true});
      if (list.scrollWidth > list.clientWidth) {
        list.scrollLeft += button.getBoundingClientRect().left-list.getBoundingClientRect().left;
      }
    }
  }
  function keys(event: KeyboardEvent) {
    const target = {ArrowRight:selected+1, ArrowLeft:selected-1, End:items.length-1, Home:0}[event.key];
    if (target===undefined) return;
    event.preventDefault();
    choose(target,strip.current?.contains(event.target as Node));
  }
  const controls = <div className="gallery-nav">
    <button className="secondary" aria-label="Previous screenshot" onClick={()=>choose(selected-1)}><ChevronLeft size={18}/></button>
    <span role="status">{selected+1} of {items.length} · {item.label}</span>
    <button className="secondary" aria-label="Next screenshot" onClick={()=>choose(selected+1)}><ChevronRight size={18}/></button>
  </div>;
  return <Chapter id="screens" title={title}>
    <div className={browser?"tour":"tour dashboard-tour"} onKeyDown={keys}
      onTouchStart={e=>{touch.current=e.touches.length===1?e.touches[0].clientX:null;}}
      onTouchEnd={e=>{
        if (touch.current===null || strip.current?.contains(e.target as Node)) return;
        const distance=touch.current-e.changedTouches[0].clientX;
        if (Math.abs(distance)>50) choose(selected+Math.sign(distance));
        touch.current=null;
      }}>
      <div className="filmstrip" ref={strip} role="group" aria-label="Choose a screenshot">
        {items.map(({src,label},i)=><button data-guide-id="gallery" key={src} onClick={()=>choose(i)} aria-pressed={selected===i}>
          {crm ? <span className="eyebrow">{["Access","Monitor","Messages","Outreach","Customers","Pipeline","Pipeline","Insights","Access"][i]}</span> :
            browser ? <img loading="lazy" alt="" src={src} srcSet={import.meta.env.PROD ? "/images/thumbs"+src+".webp" : undefined} onError={e=>e.currentTarget.removeAttribute("srcset")}/> : null}
          {label}
        </button>)}
      </div>
      <figure>
        <button ref={trigger} className="enlarge" aria-haspopup="dialog" aria-label={"Enlarge "+item.label} onClick={()=>dialog.current?.showModal()}>
          <img loading="lazy" src={item.src} alt={item.label}/><Maximize2 size={22}/>
        </button>
        <figcaption>
          {browser && <h3>{stages[selected]}</h3>}
          {controls}{description && <p>{description}</p>}</figcaption>
      </figure>
      <dialog ref={dialog} aria-label="Enlarged product screen" onClose={()=>trigger.current?.focus({preventScroll:true})}>
        <button className="secondary" onClick={()=>dialog.current?.close()}><X size={17}/> Close</button>
        <img src={item.src} alt={item.label} loading="lazy"/>{controls}
      </dialog>
    </div>
  </Chapter>;
}
