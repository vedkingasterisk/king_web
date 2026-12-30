import { SERVICE_PAGES, serviceHref } from "../data/serviceRoutes";
import { SOLUTION_PAGES, solutionHref } from "../data/solutionRoutes";
import { SITE_META } from "../data/siteData";
import { demoPortal, type Source } from "./links";

export const labels = {
  find: "Find a solution",
  pricing: "Check pricing",
  support: "Get support",
  demo: "Try a live demo",
  outbound: "Make outbound calls",
  inbound: "Handle incoming calls",
  vicidial: "Customize VICIdial",
  integrations: "Connect CRM or AI",
  predictive: "Reach more leads",
  preview: "Review records before calling",
  progressive: "One call per available agent",
  power: "Dial the next call immediately",
  ivr: "Route callers with a menu",
  pbx: "Manage queues and extensions",
  blended: "Handle inbound and outbound",
  crm: "Connect my CRM",
  ai: "Summarize calls with AI",
  browser: "Call from a browser",
  predictivePrice: "Predictive Dialer",
  avatarPrice: "Avatar-Based Dialer",
  voicePrice: "Voice Broadcasting",
  crmPrice: "CRM Integration",
  quote: "Request a quote",
  audio: "Poor call quality",
  setup: "Installation help",
  hours: "Support hours",
  contact: "Talk to the team",
  callback: "Request a callback",
  compare: "Compare dialing modes",
  menu: "Main menu",
} as const;
export type Topic = keyof typeof labels;
export const start: Topic[] = ["find", "pricing", "support", "demo"];
const plans = ["predictivePrice", "avatarPrice", "voicePrice", "crmPrice"] as const;
export function isTopic(key: unknown): key is Topic {
  return typeof key === "string" && Object.prototype.hasOwnProperty.call(labels, key);
}

const products = {
  predictive: "predictive-dialer",
  progressive: "progressive-dialer",
  power: "power-dialer",
  preview: "preview-dialer",
  vicidial: "custom-vicidial",
  ivr: "ivr-solution",
  pbx: "pbx-solution",
  blended: "call-center-dialer",
  ai: "ai-integration",
  crm: "crm-development",
  browser: "browser-based-mobile-dialer",
} as const;

export function nextTopics(topic?: Topic, url?: string): Topic[] {
  switch (topic) {
    case "find":
      return ["outbound", "inbound", "vicidial", "integrations"];
    case "outbound":
      return ["predictive", "preview", "progressive", "power"];
    case "inbound":
      return ["ivr", "pbx", "blended"];
    case "integrations":
      return ["crm", "ai", "browser"];
    case "pricing":
      return [...plans, "quote"];
    case "support":
      return ["audio", "setup", "hours", "contact"];
    case "audio":
    case "setup":
    case "hours":
      return ["contact", "callback", "support"];
    case "demo":
      return ["find", "pricing", "callback"];
    case "contact":
      return ["callback", "support", "demo"];
    case "callback":
    case "quote":
      return ["contact", "demo", "find"];
    case "compare":
      return ["outbound", "pricing", "demo"];
    case "predictive":
      return ["predictivePrice", "compare", "demo"];
    case "crm":
      return ["crmPrice", "demo", "contact"];
    case "power":
    case "preview":
    case "progressive":
      return ["compare", "demo", "quote"];
  }
  if (url === "/pricing/") return ["quote", "demo", "contact"];
  if (url === "/contact/") return ["callback", "support", "demo"];
  if (url === "/faq/") return ["support", "contact", "callback"];
  if (url === "/services/predictive-dialer/") return nextTopics("predictive");
  if (url === "/solutions/crm-development/") return nextTopics("crm");
  if (url && /^\/(services|solutions)\/.+/.test(url)) return ["demo", "quote", "contact"];
  return start;
}

// Accept short replies to the current question. Leave longer questions,
// other languages and unrecognized input to the normal website search.
export function matchTopic(input: string, last?: Topic, url?: string, page?: string): Topic | undefined {
  const text = input
    .trim()
    .toLowerCase()
    .replace(/[?.!]+$/, "")
    .replace(/\s+/g, " ");
  const options = nextTopics(last, url);
  const exact = [...options, ...start].find((id) => labels[id].toLowerCase() === text);
  if (exact) return exact;
  if (/^[1-5]$/.test(text)) return options[Number(text) - 1];
  const q = text.replace(
    /^(?:hi |hey |hello )?(?:please |i (?:want|need)(?: to)? |can you |show me |help me )?(?:a |the )?/,
    "",
  );
  if (last === "inbound" && q === "menu") return "ivr";
  if (/^(menu|main menu|start over|go back|help|hi|hello|hey|hi sora|hello sora)$/.test(q)) return "menu";
  if (/^(find a solution|solutions?|services?|explore (our )?services|choose a product)$/.test(q))
    return "find";
  if (
    /^(diallers?|dialers?|outbound( calls?)?|outgoing calls?|find the right dialer|choose a dialer)$/.test(
      q,
    )
  )
    return "outbound";
  if (/^(inbound( calls?)?|incoming calls?)$/.test(q)) return "inbound";
  if (/^(both|inbound and outbound)$/.test(q) && (last === "find" || last === "inbound")) return "blended";
  if (/^(demo|live demo|demos|book a demo|schedule a demo|see a demo|request a live demo)$/.test(q))
    return "demo";
  if (
    /^(sales|contact( us| your team| our team)?|phone number|contact details|human|agent|(talk|speak) to (an? |your )?(human|person|agent|sales|support|team|representative))$/.test(
      q,
    )
  )
    return "contact";
  if (/^(call me( back)?|((request|get|arrange) a )?call ?back)$/.test(q)) return "callback";
  if (/^(quote|custom quote|(get|request) a quote)$/.test(q)) return "quote";
  if (/^(support|help desk|technical support|tech support|customer support|assistance)$/.test(q))
    return "support";
  if (/^(bad audio|poor audio|(poor |bad )?call quality|voice issues?)$/.test(q)) return "audio";
  if (/^(setup|installation|installation help|remote installation)$/.test(q)) return "setup";
  if (/^(support hours|when is support available)$/.test(q)) return "hours";
  if (/^(compare dialers|compare dialing modes|dialer comparison)$/.test(q)) return "compare";
  if (/^(pricing|price|cost|plans|how much|how much does it cost|see pricing|what is the price)$/.test(q)) {
    if (options.includes("predictivePrice") && last !== "pricing") return "predictivePrice";
    if (options.includes("crmPrice") && last !== "pricing") return "crmPrice";
    if (last && Object.prototype.hasOwnProperty.call(products, last)) return "quote";
    if (/^\/(services|solutions)\/.+/.test(url ?? page ?? "")) return;
    return "pricing";
  }
  if (last === "pricing") return plans.find((id) => labels[id].toLowerCase().split(/[- ]/)[0] === q);
  if (last === "find" || last === "integrations") {
    if (q === "ai") return "ai";
    if (q === "crm") return "crm";
    if (q === "vicidial") return "vicidial";
    if (q === "browser") return "browser";
  }
  if (last === "inbound") {
    if (/^(ivr|call routing)$/.test(q)) return "ivr";
    if (/^(queues|extensions|pbx)$/.test(q)) return "pbx";
  }
  if (last === "support" && /^(hours|timing|timings)$/.test(q)) return "hours";
  if (last === "outbound") {
    if (/^(high volume|more leads|predictive)$/.test(q)) return "predictive";
    if (/^(review|preview)$/.test(q)) return "preview";
    if (/^(steady|one at a time|progressive)$/.test(q)) return "progressive";
    if (q === "power") return "power";
  }
}

function source(url: string, label: string, focus: string): Source {
  return { url, label, focus, heading: label, title: "KingAsterisk" };
}
const contact = source("/contact/", "View contact details", "contact");
const inquiry = source("/contact/", "Open the inquiry form", "inquiry");
const reply = (text: string, ...sources: Source[]) => ({ text, sources });

export async function respond(id: Topic) {
  if (id === "menu") return reply("What would you like help with?");
  if (id === "find") return reply("What would you like your team to do?");
  if (id === "outbound") return reply("What matters most when your agents make calls?");
  if (id === "inbound") return reply("How would you like to handle incoming calls?");
  if (id === "integrations") return reply("Which part of your calling workflow would you like to improve?");
  if (id === "pricing") return reply("Which product would you like pricing for?");
  if (id === "support")
    return reply("What do you need help with? You can also type a question about your setup.");
  if (id === "demo")
    return reply(
      "You can explore the live dialer now, or request a walkthrough with the team.",
      source("/", "Show me the demo on this site", "demo"),
      ...(SITE_META.demoUrl === demoPortal ? [source(demoPortal, "Open the demo portal", "external")] : []),
    );
  if (id === "contact")
    return reply(
      "You can reach the KingAsterisk team directly by phone or email.\n\n" +
        [SITE_META.phones[0]?.label, SITE_META.email].filter(Boolean).join("\n"),
      contact,
    );
  if (id === "callback")
    return reply(
      "Open the inquiry form and include your phone number and preferred time in your message. Send it to request a callback.",
      inquiry,
    );
  if (id === "quote")
    return reply(
      "For a tailored quote, tell the team which product you need, how many agents you have and your expected call volume.",
      inquiry,
    );
  if (id === "setup" || id === "hours" || id === "audio") {
    const { faqGroups } = await import("../data/companyContent");
    const pattern =
      id === "setup"
        ? /installation be done remotely/i
        : id === "audio"
          ? /call quality/i
          : /technical support hours/i;
    const item = faqGroups.flatMap((g) => g.questions).find((q) => pattern.test(q.question));
    return item
      ? reply(item.answer, source("/faq/", "Browse support FAQs", ""))
      : reply("The team can help you with this question.", contact);
  }
  if (id === "compare") {
    const modes = SERVICE_PAGES.filter((p) =>
      ["predictive-dialer", "preview-dialer", "progressive-dialer", "power-dialer"].includes(p.slug),
    );
    return reply(
      modes.map((p) => p.label + " — " + p.description).join("\n\n"),
      source("/services/", "Explore dialers", "directory"),
    );
  }
  if (id in products) {
    const slug = products[id as keyof typeof products];
    const service = SERVICE_PAGES.find((p) => p.slug === slug);
    const solution = SOLUTION_PAGES.find((p) => p.slug === slug);
    const product = service ?? solution;
    if (product)
      return reply(
        product.label + " fits that need. " + product.description,
        source(
          solution ? solutionHref(solution.slug) : serviceHref(slug),
          "Explore " + product.label,
          "product",
        ),
      );
  }
  if (plans.some((plan) => plan === id)) {
    const { products: catalog } = await import("../data/companyDetails");
    const product = catalog.find((p) => p.name === labels[id]);
    if (product?.plans.length)
      return reply(
        product.name +
          "\n\n" +
          product.plans
            .map(
              (p) =>
                p.title.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) +
                " — $" +
                p.price +
                " " +
                p.period.toLowerCase(),
            )
            .join("\n"),
        source("/pricing/", "Compare plans and features", "pricing"),
      );
  }
  return reply("I couldn’t confirm those details. The team can help you check.", contact);
}
