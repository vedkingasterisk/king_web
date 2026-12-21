// Fictional rates in tenths of a cent per minute.
export const destinations = {
  North: [{id:"A",rate:24,priority:1},{id:"B",rate:18,priority:2},{id:"C",rate:21,priority:3}],
  South: [{id:"A",rate:20,priority:3},{id:"B",rate:26,priority:1},{id:"C",rate:19,priority:2}],
} as const;
export type Destination = keyof typeof destinations;
export type Policy = "Lowest rate" | "Preferred carrier";
export type Carrier = typeof destinations[Destination][number]["id"];

export function rankRoutes(destination:Destination, policy:Policy, offline:Carrier[]) {
  const eligible = destinations[destination].filter(row=>!offline.includes(row.id));
  return eligible.sort((a,b)=>policy==="Lowest rate" ? a.rate-b.rate || a.priority-b.priority : a.priority-b.priority);
}

export type Rule = "60/60" | "60/6";
export function rateCall(seconds:string, price:string, answered:boolean, rule:Rule) {
  const raw=Number(seconds);
  if (!/^\d+$/.test(seconds) || raw>86400) return {error:"Enter whole seconds from 0 to 86,400."} as const;
  if (!/^(?:\d+(?:\.\d{0,4})?|\.\d{1,4})$/.test(price) || Number(price)>1000)
    return {error:"Enter a rate from 0 to 1,000 USD with up to four decimal places."} as const;
  const [whole,fraction=""] = price.split(".");
  const units=Number(whole)*10000 + Number(fraction.padEnd(4,"0"));
  const billed = !answered || raw===0 ? 0 : rule==="60/60" ? Math.ceil(raw/60)*60 :
    60+Math.ceil(Math.max(0,raw-60)/6)*6;
  // One cent is 100 rate units. The bounded integer numerator stays below 2^53.
  const cents = Math.floor((billed*units + 3000)/6000);
  return {raw,billed,adjustment:answered?billed-raw:0,cents,rate:(units/10000).toFixed(Math.max(2,fraction.length))} as const;
}

export const transcript = [
  ["00:04","Customer","Can you send the updated installation checklist?"],
  ["00:09","Agent","Yes. I’ll send it this afternoon."],
  ["00:14","Customer","Please call me on Thursday after 2 pm."],
  ["00:19","Agent","I’ll add that to my follow-up list."],
] as const;

export const suggestions = [
  {label:"Summary",source:0,text:"Customer requested an updated installation checklist."},
  {label:"Task",source:1,text:"Send the checklist this afternoon"},
  {label:"Follow-up",source:2,text:"Call Thursday after 2 pm"},
];
export function reviewedNote(notes:typeof suggestions) {
  return notes.filter(item=>item.text.trim()).map(({label,text})=>label+" — "+text.trim()).join("\n");
}
