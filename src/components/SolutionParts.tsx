import { useRef, useState, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Check, Copy, Menu } from "lucide-react";
import { solutionContent, type SolutionItem } from "../data/solutionContent";
import type { IllustratedSolution } from "../data/solutionMedia";

export function Contents({items}: {items: Record<string,string>}) {
  const ref = useRef<HTMLDetailsElement>(null);
  return <details className="contents-menu" ref={ref}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false; }}
    onKeyDown={e => {
      if (e.key === "Escape") {
        e.currentTarget.open = false;
        e.currentTarget.querySelector("summary")?.focus();
      }
    }}>
    <summary><Menu size={17} /> On this page</summary>
    <nav aria-label="Page sections">
      {Object.entries(items).map(([id,label]) => <a key={id} href={`#${id}`}
        onClick={() => { if (ref.current) ref.current.open = false; }}>{label}</a>)}
    </nav>
  </details>;
}

export function Chapter({id,title,children,style=""}: {id:string; title:string; children:ReactNode; style?:string}) {
  return <section id={id} aria-labelledby={id+"-title"} className={"chapter "+style}>
    <h2 id={id+"-title"}>{title}</h2>{children}
  </section>;
}

export function Topics({items}: {items:SolutionItem[]}) {
  return <dl className="topics">{items.map(({title,text}) =>
    <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl>;
}

export function Overview({slug, children}: {slug:IllustratedSolution; children?: ReactNode}) {
  const {overview,resource,highlights,description} = solutionContent[slug];
  return <Chapter id="overview" title={overview.title} style="overview">
    <div><p>{description}</p><p>{overview.text}</p>
      <ul>{highlights.map(item => <li key={item}><Check size={17}/>{item}</li>)}</ul>
      {resource && <a className="text-link" href={resource.href}>{resource.label} <ArrowUpRight size={16}/></a>}
    </div>{children}
  </Chapter>;
}

export function CopyText({value,label}: {value:string; label:string}) {
  const [message,setMessage] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setMessage("Copied to clipboard.");
    } catch {
      field.current?.focus();
      field.current?.select();
      setMessage("Text selected. Use your device’s Copy command.");
    }
  }
  return <div className="copy-text">
    <textarea ref={field} aria-label={label} value={value} readOnly rows={Math.max(4,value.split("\n").length+1)} onFocus={e=>e.currentTarget.select()} />
    <div className="actions"><button className="action" onClick={copy} disabled={!value}><Copy size={16}/> Copy {label.toLowerCase()}</button><span role="status">{message}</span></div>
  </div>;
}

export function Closing({question,action="Schedule a consultation",href="/#submit-request",children}: {
  question:string; action?:string; href?:string; children?:ReactNode;
}) {
  return <section className="closing" aria-labelledby="solution-contact-title">
    <div><span className="eyebrow">Partner with us</span>
      <h2 id="solution-contact-title">{question}</h2>
      <p>Tell us what you use today, where your team gets stuck, and what you want to improve. We’ll use that to discuss a solution for your workflow.</p>
    </div>
    <div className="actions">
      <a className="action" href={href}>{action} <ArrowRight size={17}/></a>
      <a className="text-link" href={href==="/contact/"?"/#submit-request":"/contact/"}>{href==="/contact/"?"Schedule a consultation":"Get in touch"}</a>
      {children}
    </div>
  </section>;
}
