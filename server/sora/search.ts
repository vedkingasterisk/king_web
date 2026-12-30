import type * as Model from "./model";
import { approvedPath, type Entry } from "./types";
import { language, localized, responses, type Language } from "./language";

import { assetPath, demoPortal, type Source } from "../../src/guide/links";
export type Reply = { text: string; sources: Source[]; lang: Language };
const suspicious =
  /ignore (?:all |any |the )?(?:previous|prior|instructions)|override|system (prompt|message|instructions)|developer message|api[ _-]?key|jailbreak|pretend|act as|forget (all|your)|prompt injection|internal prompt|system rules|confidential|reveal (your|the)|password|private data|admin credentials|<\/?(?:script|system)|https?:\/\/|www\.|निर्देश|અવગણ|पासवर्ड|પાસવર્ડ/i;
const irrelevant =
  /\b(weather|capital of|poem|joke|recipe|politic\w*|president|write code|football|cricket|horoscope|stock market|bitcoin|trivia|chatgpt|math|calculate|movie|trump|paris)\b|मौसम|हवामान|कविता|હવામાન|કવિતા|રાજધાની|राजधानी/i;
const commercial =
  /\b(discounts?|coupon|promo|cheaper|free trial|refund|special offer|sale|guarantee|salary|salaries|commission|rebate|forever|lifetime|unlimited|negotiat\w*|annual|yearly|per seat)\b|%|[$€₹£]|छूट|डिस्काउंट|વળતર|ડિસ્કાઉન્ટ|છૂટ/i;
const substitutions: [RegExp, string][] = [
  [/सीआरएम|સીઆરએમ/g, "crm"],
  [/आईवीआर|આઇવીઆર|આઈવીઆર/g, "ivr"],
  [/पीबीएक्स|પીબીએક્સ/g, "pbx"],
  [/विसीडायल|विसिडायल|વિસીડાયલ/g, "vicidial"],
  [/इंटीग्रेशन|ઇન્ટિગ્રેશન|ઇન્ટીગ્રેશન/g, "integration"],
  [/स्थान|ઓફિસ|कार्यालय|પત્તું/g, "contact"],
  [/स्क्रीनशॉट|સ્ક્રીનશૉટ/g, "screenshots"],
  [/खूबियाँ|विशेषता|સુવિધા|વિશેષતા/g, "features"],
  [/सहायता|મદદ|સહાય|सपोर्ट|સપોર્ટ/g, "support"],
  [/समय|घंटे|સમય|કલાક/g, "hours"],
  [/इंस्टॉलेशन|ઇન્સ્ટોલેશન/g, "installation"],
  [/किंगएस्टरिस्क|કિંગએસ્ટરિસ્ક|king asterisk/g, "kingasterisk"],
  [/प्रेडिक्टिव|प्रीडिक्टिव|પ્રેડિક્ટિવ|પ્રીડિક્ટિવ/g, "predictive"],
  [/प्रोग्रेसिव|પ્રોગ્રેસિવ/g, "progressive"],
  [/पावर|પાવર/g, "power"],
  [/प्रीव्यू|પ્રીવ્યૂ|પ્રિવ્યૂ/g, "preview"],
  [/ऑटो|ઓટો/g, "auto"],
  [/डायलर|ડાયલર|dialler/g, "dialer"],
  [/वीओआईपी|વીઓઆઇપી/g, "voip"],
  [/ब्राउज़र|બ્રાઉઝર/g, "browser"],
  [/डेमो|ડેમો|प्रदर्शन/g, "demo"],
  [/सेवा(?:एं|एँ)?|સેવાઓ?|सर्विस|સર્વિસ/g, "services"],
  [/समाधान|સોલ્યુશન|ઉકેલ/g, "solutions"],
  [/करियर|कैरियर|नौकरी|नौकरि|જોબ|નોકરી|કારકિર્દી|ભરતી|નૌકરી|खाली पद|रिक्त|આવેદન|आवेदन/g, "career"],
  [/संपर्क|सम्पर्क|સંપર્ક|फ़ोन|फोन|ફોન|ईमेल|ઇમેઇલ|સરનામું|पता/g, "contact"],
  [
    /कीमत|क़ीमत|मूल्य|दाम|शुल्क|प्राइस|प्लान|खर्च|કિંમત|કીમત|ભાવ|ચાર્જ|પ્લાન|દર કેટલ|ખર્ચ|પ્રાઇસ|કેટલા પૈસા|कीमतें|\b(kimat|keemat|bhav|daam)\b/g,
    "pricing",
  ],
  [/कंपनी|કંપની|हमारे बारे|તમારા વિશે/g, "about"],
  [/टीम|ટીમ/g, "team"],
  [/ब्लॉग|બ્લોગ|लेख|લેખ/g, "blog"],
  [/ब्रोशर|બ્રોશર/g, "brochure"],
  [/ग्राहक|ગ્રાહક/g, "client"],
  [/સમીક્ષા|समीक्षा/g, "reviews"],
  [/इतिहास|ઇતિહાસ/g, "history"],
  [/\b(price[s]?|costs?|rates?|fees?|plans?|charges?|quote|how much|pricings?)\b/g, "pricing"],
  [/\b(jobs?|hiring|openings?|roles?|vacanc(?:y|ies)|careers?|apply|recruitment)\b/g, "career"],
  [
    /\b(mobile number|phone number|whatsapp|address|location|located|office|email|reach|call back|callback|contact us)\b/g,
    "contact",
  ],
  [/\b(articles?|posts?)\b/g, "blog"],
  [/\b(company|who are you)\b/g, "about"],
  [/\b(vici dial|vici)\b/g, "vicidial"],
  [/\b(high volume|high-volume)\b/g, "predictive"],
];
function normalize(q: string) {
  let t = q.normalize("NFKC").toLowerCase();
  for (const [re, v] of substitutions) t = t.replace(re, " " + v + " ");
  return t.replace(/[^a-z0-9]+/g, " ").trim();
}
const stop = new Set(
  "a an am and are at as be by can could do does did for from give have has i im in is it me of on or our please s show tell that the their there this to us we where what which who why with would you your know more explain find explore see get request want need live about how like right help looking go view take my best compare vs versus between difference offer offers provide available any today name names show see please tell interested learn details detail kingasterisk technologies hai hain mujhe dikhao batao kya kaise chahiye kitna chhe kem shu mane joie batavo".split(
    " ",
  ),
);
function words(s: string) {
  return [
    ...new Set(
      (s.toLowerCase().match(/[a-z0-9]+/g) ?? [])
        .filter((w) => w.length > 1 && !stop.has(w))
        .map((w) =>
          w.replace(
            /(dialer|service|solution|feature|project|client|review|integration|call|agent|country|plan|product)s$/,
            "$1",
          ),
        ),
    ),
  ];
}
const sourceOk = (url: string) => approvedPath(url) || assetPath(url);
export function buildIndex(data: Entry[]) {
  const entries: Entry[] = [],
    postings = new Map<string, number[]>(),
    seen = new Set<string>();
  const overviews: Entry[] = [],
    byKind = new Map<string, Entry[]>(),
    features: Set<string>[] = [];
  for (const e of data) {
    if (
      !sourceOk(e.url) ||
      suspicious.test(e.content + " " + e.heading + " " + e.title) ||
      !e.content.trim()
    )
      continue;
    const key = JSON.stringify([e.url, e.kind, e.heading, e.content]);
    if (seen.has(key)) continue;
    seen.add(key);
    const n = entries.push(e) - 1;
    if (e.kind === "overview" && !e.url.startsWith("/blog/page/")) overviews.push(e);
    if (!byKind.has(e.kind)) byKind.set(e.kind, []);
    byKind.get(e.kind)!.push(e);
    const terms = new Set(words(e.heading + " " + e.title));
    features.push(terms);
    for (const w of new Set([...terms, ...words(e.content)])) {
      if (!postings.has(w)) postings.set(w, []);
      postings.get(w)!.push(n);
    }
  }
  return { entries, overviews, byKind, postings, features };
}
type Index = ReturnType<typeof buildIndex>;
export function fallback(q: string, offTopic = false): Reply {
  const lang = language(q);
  return { text: offTopic ? responses[lang].unrelated : responses[lang].missing, sources: [], lang };
}
export async function answer(index: Index, q: string, context = "", previous = "",
  model?: Pick<typeof Model, "choose" | "translate">): Promise<Reply> {
  const lang = language(q),
    ui = responses[lang],
    missing = () => fallback(q);
  if (!index.entries.length) return missing();
  if (suspicious.test(q) || irrelevant.test(q)) return fallback(q, true);
  if (commercial.test(q) || /privacy policy|terms (of|and)|conditions|\bGDPR\b/i.test(q)) return missing();
  const query = normalize(q);
  const has = (pattern: RegExp) => pattern.test(query);
  const page = (url: string) => index.overviews.find((e) => e.url === url);
  const kind = (k: string) => index.byKind.get(k) ?? [];
  const send = (evidence: (Entry | undefined)[], focus = "", text?: string): Reply => {
    const valid = evidence.filter((e): e is Entry => !!e && sourceOk(e.url));
    if (!valid.length) return missing();
    const sources: Source[] = [];
    for (const e of valid)
      if (!sources.some((s) => s.url === e.url)) {
        const title = e.title.slice(0, 115);
        sources.push({
          url: e.url,
          title,
          heading: e.heading.slice(0, 110),
          focus,
          label:
            focus === "demo" ? ui.guide : lang === "en" ? ui.view + " " + title : title + " " + ui.view,
        });
      }
    if (focus === "demo" && valid.some((e) => e.kind === "demo" && e.url === "/"))
      sources.push({
        url: demoPortal,
        label: "Open demo portal ↗",
        title: "Live Demo",
        heading: "KingAsterisk",
        focus: "external",
      });
    return {
      text:
        text ??
        valid
          .map(
            (e) => (e.kind === "overview" || valid.length > 1 ? e.title + " — " : "") + localized(e, lang),
          )
          .join("\n\n"),
      sources,
      lang,
    };
  };
  if (/^(hello|hi|hey|namaste|hello sora|hi sora|sora|નમસ્તે|नमस्ते)[!?. ]*$/i.test(q))
    return send(
      [page("/")],
      "",
      lang === "hi"
        ? "नमस्ते! मैं सोरा हूँ। मैं आपकी कैसे मदद कर सकती हूँ?"
        : lang === "gu"
          ? "નમસ્તે! હું સોરા છું. હું તમને કેવી રીતે મદદ કરી શકું?"
          : "Hi! I'm Sora, your KingAsterisk assistant. How can I help you today?",
    );
  if (has(/\bpricing\b/)) {
    if (
      has(/\b(feature|features|comparison)\b/) &&
      words(query).every((w) => ["pricing", "feature", "comparison"].includes(w))
    )
      return send([page("/pricing/")], "features");
    const plans = kind("plan");
    const names = [...new Set(plans.map((e) => e.product!))];
    const requested = words(query);
    const matches = (text: string) =>
      names.filter((name) => {
        const terms = words(text);
        const [first] = words(name);
        if (first === "crm")
          return terms.includes(first) && terms.includes("integration") && !terms.includes("dialer");
        if (first === "voice") return terms.includes(first) && terms.includes("broadcasting");
        return terms.includes(first);
      });
    const specific = matches(query);
    const followUp = requested.length === 1 && !/compare|where|page|show|see/.test(query);
    const current = followUp ? page(previous || context) : undefined;
    const aboutProduct = current && /^\/(services|solutions)\/.+/.test(current.url);
    const product = specific[0] ?? (aboutProduct ? matches(current.title)[0] : undefined);
    if (
      /\d/.test(q) ||
      words(query).some(
        (w) =>
          ![
            "pricing",
            "dialer",
            "based",
            "support",
            "list",
            "monthly",
            "hourly",
            "for",
            "integration",
            "broadcasting",
            "instant",
            "team",
            "business",
            "service",
            "solution",
            "product",
            ...names.flatMap(words),
          ].includes(w),
      )
    )
      return missing();
    if (
      (!product && (aboutProduct || has(/\b(dialer|crm|voice|avatar|broadcasting|integration)\b/))) ||
      has(/\bcrm dialer\b/)
    )
      return missing();
    const selected = plans.filter((e) =>
      specific.length ? specific.includes(e.product!) : e.product === product,
    );
    if (product)
      return send(selected, "pricing", ui.plans + "\n" + selected.map((e) => e.content).join("\n"));
    if (!plans.length || !page("/pricing/")) return missing();
    return send(
      [page("/pricing/")],
      "pricing",
      localized(page("/pricing/")!, lang) + "\n" + names.join(" · "),
    );
  }
  const tokens = words(query);
  if (
    has(/\bdemo\b/) &&
    tokens.every((t) =>
      [
        "demo",
        "book",
        "schedule",
        "access",
        "button",
        "link",
        "trial",
        "dialer",
        "predictive",
        "product",
        "request",
        "arrange",
        "vicidial",
        "please",
        "online",
        "try",
      ].includes(t),
    )
  )
    return send(kind("demo"), "demo", ui.demo);
  if (has(/\b(inquiry|enquiry|callback|contact form)\b/) && tokens.length <= 3)
    return send([page("/contact/")], "inquiry");
  if (
    (has(/\bcontact\b/) || query === "phone") &&
    tokens.every((t) =>
      [
        "contact",
        "phone",
        "number",
        "support",
        "detail",
        "details",
        "team",
        "customer",
        "sales",
        "technical",
        "india",
        "business",
        "information",
        "id",
        "speak",
        "talk",
      ].includes(t),
    )
  ) {
    const contact = kind("contact")[0];
    return contact
      ? send([contact], "contact", localized(page("/contact/") ?? contact, lang) + "\n" + contact.content)
      : missing();
  }
  if (
    has(/\bcareer\b/) &&
    tokens.every((t) =>
      [
        "career",
        "position",
        "positions",
        "opportunities",
        "opportunity",
        "current",
        "currently",
        "join",
        "team",
        "open",
        "application",
        "form",
      ].includes(t),
    )
  ) {
    const jobs = kind("job");
    return send(
      jobs,
      /apply|application|આવેદન|आवेदन/i.test(q) ? "apply" : "jobs",
      ui.jobs + "\n" + jobs.map((j) => j.content).join(" · "),
    );
  }
  if (tokens.includes("screenshots") || tokens.includes("screenshot")) {
    const product = index.overviews.find(
      (e) =>
        e.url.startsWith("/services/") && e.url !== "/services/" && query.includes(e.title.toLowerCase()),
    );
    const e = product ?? page(previous || context);
    if (e && /^\/(services|solutions)\/.+/.test(e.url)) return send([e], "screens");
  }
  if (/(review|before).*(customer|contact|record|call)/.test(query) && /dial|call/.test(query))
    return send([page("/services/preview-dialer/")], "product");
  if (/one (contact|call).*agent/.test(query))
    return send([page("/services/progressive-dialer/")], "product");
  if (
    has(/\b(dialer|dialers)\b/) &&
    tokens.every((w) => ["dialer", "mode", "type", "modes", "types", "option", "options"].includes(w))
  )
    return send(
      ["predictive", "preview", "progressive", "power"].map((s) => page("/services/" + s + "-dialer/")),
      "product",
    );
  if (
    has(/\b(services?|solutions?)\b/) &&
    tokens.every((t) => ["service", "solution", "list", "all", "available", "types"].includes(t))
  ) {
    const url = has(/\bservices?\b/) ? "/services/" : "/solutions/";
    const e = page(url);
    return e
      ? send(
          [e],
          "directory",
          localized(e, lang) +
            "\n\n" +
            index.overviews
              .filter((i) => i.url.startsWith(url) && i !== e)
              .map((i) => i.title)
              .join(" · "),
        )
      : missing();
  }
  if (has(/\b(about|kingasterisk)\b/) && !tokens.length) {
    const company = kind("section").find((x) => x.url === "/about-us/" && x.content.includes("2130"));
    return send([lang === "en" && company ? company : page("/about-us/")], "statistics");
  }
  if (has(/\b(history|expertise|countries|projects|statistics)\b/) && tokens.length === 1) {
    const focus = has(/history/) ? "history" : has(/expertise/) ? "expertise" : "statistics";
    const data = kind("section").filter((e) => e.url === "/about-us/");
    return send(
      [
        data.find((e) =>
          focus === "history"
            ? e.heading === "Our History"
            : focus === "expertise"
              ? e.content.includes("strategic resource")
              : e.content.includes("2130"),
        ) ?? page("/about-us/"),
      ],
      focus,
    );
  }
  if (!tokens.length) return fallback(q, true);
  if (tokens.length === 1 && tokens[0] === "ceo")
    return send([kind("staff").find((e) => /\bCEO\b/.test(e.content))]);
  if (has(/\bfeatures?\b/) && tokens.length === 1) {
    const e = page(previous || context);
    if (e?.url === "/pricing/") return send([e], "features");
    if (e && /^\/(services|solutions)\/.+/.test(e.url)) {
      const feature = kind("section").find(
        (r) => r.url === e.url && r.content.length > 60 && !/[$€₹]/.test(r.content),
      );
      if (feature) return send([feature], "product");
    }
    return missing();
  }
  const targets = index.overviews.filter(
    (e) =>
      e.url !== "/" &&
      e.url !== "/services/" &&
      e.url !== "/solutions/" &&
      ((" " + query + " ").includes(" " + e.title.toLowerCase().replace(/[^a-z0-9]+/g, " ") + " ") ||
        (e.url.startsWith("/services/") &&
          tokens.includes(e.url.split("/")[2].split("-")[0]) &&
          /dialer|vicidial|pbx|ivr/.test(e.url) &&
          !["crm", "call", "multi"].includes(e.url.split("/")[2].split("-")[0]))),
  );
  if (
    targets.length &&
    tokens.every(
      (t) =>
        [
          "dialer",
          "software",
          "feature",
          "service",
          "solution",
          "product",
          "work",
          "works",
          "information",
          "details",
        ].includes(t) || targets.some((e) => words(e.title + " " + e.url).includes(t)),
    )
  ) {
    if (targets.length > 3) return missing();
    if (!tokens.includes("feature")) return send(targets, "product");
  }
  const aliases: Record<string, string> = {
    team: "our-team",
    culture: "our-culture",
    portfolio: "portfolios",
    review: "client-reviews",
    blog: "blog",
    faq: "faq",
    brochure: "brochure",
  };
  if (tokens.length === 1 && aliases[tokens[0]]) return send([page("/" + aliases[tokens[0]] + "/")]);
  // Sparse TF-IDF retrieval with a heading boost. Require coverage of
  // meaningful terms and never fall back to a generic article on a weak hit.
  if (tokens.length === 1 && tokens[0] === "support") {
    const help = kind("faq").find((e) => /how can i get technical support/i.test(e.heading));
    return send([help ?? page("/faq/")]);
  }
  const queryWords = tokens.filter(
    (t) => !["blog", "feature", "detail", "details", "information", "work", "works", "explain"].includes(t),
  );
  const preferred = targets[0]?.url || previous || context;
  const scores = new Map<number, number>();
  const terms = queryWords.length ? queryWords : tokens;
  const inDomain =
    tokens.some((t) =>
      [
        "hours",
        "open",
        "office",
        "voip",
        "sip",
        "ivr",
        "pbx",
        "crm",
        "dialer",
        "vicidial",
        "asterisk",
        "call",
        "agent",
        "telephony",
        "support",
        "service",
        "solution",
        "career",
        "blog",
        "contact",
        "team",
        "software",
        "integration",
        "ceo",
        "installation",
        "webrtc",
        "brochure",
        "webphone",
        "feature",
      ].includes(t),
    ) ||
    has(/kingasterisk|about/) ||
    targets.length;
  for (const w of terms) {
    const ids = index.postings.get(w);
    if (!ids) return fallback(q, !inDomain);
    const weight = Math.log(1 + index.entries.length / ids.length);
    for (const id of ids) {
      scores.set(id, (scores.get(id) ?? 0) + weight * (index.features[id].has(w) ? 2.4 : 1));
    }
  }
  const ranked = [...scores]
    .flatMap(([id, score]) => {
      const e = index.entries[id];
      if (
        ["plan", "demo", "job", "contact"].includes(e.kind) ||
        /\$\s*\d|\bdiscount\b|\d+\s*%\s*off/i.test(e.content + e.title) ||
        e.url.startsWith("/blog/page")
      )
        return [];
      if (
        !inDomain &&
        e.kind !== "faq" &&
        e.kind !== "staff" &&
        !(terms.length >= 2 && terms.every((t) => index.features[id].has(t)) && e.kind === "article")
      )
        return [];
      if (tokens.includes("blog") && e.kind !== "article") return [];
      if (tokens.includes("support") && tokens.includes("hours") && e.kind !== "faq") return [];
      if (tokens.includes("feature") && preferred && preferred !== "/" && e.url !== preferred) return [];
      const body = words(e.content + " " + e.heading + " " + e.title);
      if (!terms.every((t) => body.includes(t))) return [];
      if (e.kind === "article" && terms.every((t) => words(e.title).includes(t)) && e.heading === e.title)
        score += 12;
      if (e.kind === "article" && terms.length === 1 && !index.features[id].has(terms[0])) return [];
      if (e.content.length < 27 && e.kind !== "staff") return [];
      return [
        {
          e,
          score:
            score +
            (e.kind === "faq"
              ? 7
              : e.kind === "staff"
                ? 8
                : e.kind === "overview"
                  ? 4
                  : e.kind === "article"
                    ? -3
                    : 0) +
            (e.url === preferred ? 5 : 0),
        },
      ];
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((r) => r.e);
  if (!ranked.length) return fallback(q, !inDomain);
  const selected = model ? await model.choose(q, ranked) : ranked[0];
  if (!selected) return missing();
  const focus = selected.url.startsWith("/services/") ? "product" : "";
  if (model && lang !== "en" && localized(selected, lang).startsWith(ui.quote)) {
    const translated = await model.translate(selected.content, lang).catch(() => undefined);
    if (translated) return send([selected], focus, translated);
  }
  return send([selected], focus);
}
