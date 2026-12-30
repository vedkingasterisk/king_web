import { article, templates, theme } from "../../server/contract";
import { serviceMedia } from "../../src/data/serviceMedia";

const text = (text: string) => ({ type: "text", text });
const link = (label: string, href: string) => ({
  ...text(label),
  marks: [{ type: "link", attrs: { href } }],
});
const p = (...parts: (string | ReturnType<typeof link>)[]) => ({
  type: "paragraph",
  content: parts.map((v) => (typeof v === "string" ? text(v) : v)),
});
const heading = (label: string, level = 2) => ({
  type: "heading",
  attrs: { level },
  content: [text(label)],
});
const list = (...items: string[]) => ({
  type: "bulletList",
  content: items.map((s) => ({ type: "listItem", content: [p(s)] })),
});
export const title =
  "How AI-Powered Contact Center Software Improves Customer Experience";
export const path =
  "/blog/how-ai-powered-contact-center-software-improves-customer-experience/";
export function feature(cover: string, dashboard: string) {
  return article.parse({
    title,
    path,
    canonical: path,
    cover,
    socialImage: cover,
    featured: true,
    author: "Mira Desai",
    category: "Contact Center Software",
    additionalCategories: ["AI Integration"],
    tags: ["Agent assistance", "Call routing", "Customer experience"],
    topic: "AI-powered contact center software",
    secondaryKeywords: [
      "real-time agent assistance",
      "intelligent call routing",
      "CRM call summaries",
    ],
    displayDate: new Date().toISOString().slice(0, 10),
    seoTitle: "How AI Improves Contact Center Customer Experience",
    description:
      "See how AI-powered contact center software helps agents route calls, check customer history and follow up without making callers repeat their story.",
    socialTitle: "One conversation, even when the agent changes",
    socialDescription:
      "Follow a missed delivery call from routing to resolution and see where an AI assistant can help a service team.",
    excerpt:
      "A caller has already explained a missed delivery twice. Here’s how a contact center can carry that context from the first menu to the final callback.",
    theme: theme.parse({
      accent: "#103e70",
      highlight: "#ffe0ae",
      coverStyle: "Inset",
    }),
    doc: {
      type: "doc",
      content: [
        p(
          "Imagine calling about a parcel marked delivered. Yesterday you told an agent that your building has two entrances. Today a new agent asks for the address, the tracking number and the whole story again. The problem is still open, and you have just become the link between two departments.",
        ),
        p(
          "AI-powered contact center software can help a team carry facts across those handoffs. The useful question for a supervisor is simple. What can the next agent safely do with the information the customer has already provided?",
        ),
        heading("Route the call with a reason"),
        p(
          "A general delivery queue treats a missing parcel and a change of address alike. A short description from the caller can suggest a more specific intent. Pair that suggestion with the open ticket and the skills available in the queue. A disputed delivery can go straight to the team that checks delivery evidence.",
        ),
        heading("Leave an easy way to correct the route", 3),
        p(
          "Ask the caller to confirm the reason in a few words. If they say the parcel has arrived but is damaged, let them change course. Give uncertain matches a route to a person. The ",
          link("IVR configuration", "/services/ivr-solution/"),
          " should make that choice easy to find.",
        ),
        heading("Give the agent a short, verifiable brief"),
        p(
          "After identity checks, a ",
          link("CRM-connected dialer", "/services/crm-dialer/"),
          " can bring the open case into view. A useful brief separates the caller’s account from the courier’s records. The delivery scan says 4 pm. The caller says the parcel never reached the main entrance. Both statements matter.",
        ),
        heading("Suggest a question the agent can check", 3),
        p(
          "A prompt such as “Can we check which entrance is in the delivery photo?” moves the investigation forward. The agent can open the evidence and decide whether to use the prompt. A refund suggestion needs a separate policy check. Keep that decision with the person authorized to make it.",
        ),
        heading("Make the next step survive a shift change"),
        p(
          "The agent agrees to check with the driver and call back tomorrow morning. A summary tool can draft a CRM note while the details are fresh. Before saving it, the agent checks three items.",
        ),
        list(
          "What the customer reported and which facts the agent confirmed.",
          "Which team owns the investigation and the ticket number it will use.",
          "When to call back, in the customer’s time zone, and which contact method they approved.",
        ),
        p(
          "The next shift can now start with the missing evidence. If the caller rings early, the agent can tell them who is checking the photo and when to expect an update.",
        ),
        heading("Measure whether callers have to start over"),
        p(
          "Choose one queue and review a week of calls before changing the workflow. Count how many callers repeat their story after a transfer, how often they call again about the same ticket and how many callbacks happen on time. Compare similar shifts after the trial.",
        ),
        p(
          "Review corrected summaries with agents each week. If the assistant regularly confuses promised and completed actions, change the note template and retest it. A shorter call has little value if the same customer must ring again.",
        ),
        p(
          "Start with one handoff your team already understands. The KingAsterisk ",
          link("AI integration example", "/solutions/ai-integration/"),
          " shows how a transcript can become a reviewable note and task. Try it with an anonymized conversation before connecting any live customer records.",
        ),
      ],
    },
    blocks: [
      {
        kind: "Callout",
        label: "A practical handoff check",
        detail:
          "Ask a colleague to read the note and explain what they would do next. If they need to replay the call, identify the missing detail.",
      },
      {
        kind: "Image",
        label: "Agent dashboard for managing contact center calls",
        ids: [dashboard],
        detail:
          "Keep the customer’s open case beside the agent’s call controls.",
      },
      {
        kind: "FAQ",
        label: "Should every call be summarized automatically?",
        detail:
          "Start with a queue that has a clear note format. Give agents a chance to correct each draft and follow your consent and retention rules.",
      },
      {
        kind: "Related",
        label: "Explore the call center dialer",
        url: "/services/call-center-dialer/",
      },
      {
        kind: "CTA",
        label: "Discuss your call workflow with KingAsterisk",
        url: "/contact/",
      },
    ],
  });
}
export const presets = templates.map((template, i) => ({
  kind: "template",
  name: [
    "Customer experience guide",
    "VICIdial setup walkthrough",
    "Dialer release notes",
    "Service desk field study",
  ][i],
  theme: theme.parse({
    template,
    type: i === 1 ? "Mono" : "Sans",
    coverStyle: i === 0 ? "Inset" : "Wide",
    spacing: i === 2 ? "Compact" : "Regular",
  }),
}));
export function examples(
  cover: string,
  dashboard: string,
  report: string,
  video: string,
) {
  return [
    [
      "review",
      "A supervisor’s checklist for call transfers",
      "Check the destination queue, ask the receiving agent to confirm the case number and record why the caller was transferred.",
    ],
    [
      "changes",
      "How to review a CRM screen pop",
      "Test one matching number, one shared line and one unknown caller. Confirm the right case appears after verification.",
    ],
    [
      "approved",
      "Planning a multilingual support queue",
      "Map each language choice to a staffed queue. Give callers a fallback when a specialist is unavailable.",
    ],
    [
      "scheduled",
      "Preparing a VICIdial campaign for Monday",
      "Confirm agent availability, review the campaign summary and place one internal test call before opening the queue.",
    ],
    [
      "archived",
      "Retired callback worksheet",
      "This worksheet tracked callback owners before the CRM task view was introduced. Keep the assignment history for comparison.",
    ],
    [
      "unpublished",
      "Earlier guide to after-call notes",
      "An example of a withdrawn playbook. Review how agents record callback deadlines before restoring the guide.",
    ],
  ].map(([state, title, body], i) => ({
    state,
    data: article.parse({
      title,
      excerpt: body,
      cover,
      socialImage: cover,
      path: "/blog/" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "/",
      author: "Arjun Shah",
      category: "VICIdial Operations",
      tags: ["Team training"],
      topic: "VICIdial",
      seoTitle: title,
      description: body,
      socialTitle: title,
      socialDescription: body,
      theme: presets[(i + 1) % 4].theme,
      doc: {
        type: "doc",
        content: [
          heading("Team briefing"),
          p(body),
          p(
            "Use the ",
            link("VICIdial workspace", "/services/custom-vicidial/"),
            " to review the handoff with your shift lead.",
          ),
        ],
      },
      blocks:
        i === 0
          ? [
              {
                kind: "Gallery",
                ids: [dashboard, report],
                label: "Agent and supervisor views",
                detail: "Compare the agent workspace with the team report.",
              },
              {
                kind: "Video",
                ids: [video],
                label: "Contact center overview",
                detail: "An introduction to the calling workspace.",
              },
              {
                kind: "YouTube",
                label: "KingAsterisk CRM dialer walkthrough",
                url: serviceMedia["crm-dialer"].video!.id,
              },
              {
                kind: "Button",
                label: "View CRM dialer features",
                url: "/services/crm-dialer/",
              },
            ]
          : [],
    }),
  }));
}
