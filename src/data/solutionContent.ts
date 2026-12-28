import type { IllustratedSolution } from "./solutionMedia";

export type SolutionItem = {
  title: string;
  text: string;
};

type SolutionContent = {
  headline: string;
  description: string;
  highlights: string[];
  overview: SolutionItem;
  featureTitle: string;
  features: SolutionItem[];
  benefitTitle: string;
  benefits: SolutionItem[];
  resource?: { label: string; href: string };
};

export const solutionContent: Record<IllustratedSolution, SolutionContent> = {
  "browser-based-mobile-dialer": {
    headline: "Your calling workspace, wherever the team works",
    description: "Make and receive contact center calls from a compatible browser on Android, iPhone, or desktop. WebRTC brings calling and account controls into the same online workspace.",
    highlights: ["Calling without a separate app", "Android, iPhone, and desktop", "WebRTC calling for distributed teams"],
    overview: {
      title: "What is a browser-based mobile dialer?",
      text: "It’s a calling interface that runs in a web browser. Agents can sign in and use their call controls on compatible devices, with the organization’s telephony setup connecting the calls. The same workflow can travel with an agent from their desk to their phone.",
    },
    resource: { label: "Read browser dialer articles", href: "https://kingasterisk.com/category/browser-based-mobile-dialers/" },
    featureTitle: "Calling tools for mobile teams",
    features: [
      { title: "Make and receive calls", text: "Reach customers and teammates from the browser on a compatible phone, tablet, or computer." },
      { title: "Work across locations", text: "Give remote agents and flexible teams access to the same calling workflow." },
      { title: "Keep controls together", text: "Bring everyday calling actions into one familiar workspace." },
      { title: "Improve accessibility", text: "Let agents use a supported device they already have, wherever they can connect." },
      { title: "Reduce setup time", text: "Move from browser sign-in to a calling session without a separate desktop phone deployment." },
      { title: "Use less dedicated hardware", text: "Plan browser calling around existing compatible devices and the required telephony infrastructure." },
    ],
    benefitTitle: "Benefits of browser calling",
    benefits: [
      { title: "Straightforward access", text: "Open the dialer through the browser, sign in, and enable your headset or microphone when needed." },
      { title: "Mobile flexibility", text: "Use compatible Android and iPhone browsers as well as a desktop workspace." },
      { title: "WebRTC calling", text: "Carry real-time media through WebRTC with security configured for the deployment." },
    ],
  },
  "voip-development": {
    headline: "Build a voice system around your call flows",
    description: "Develop VoIP systems that send voice and multimedia over your internet connection, from business calling to integrated communications.",
    highlights: ["Voice and video over IP", "Routing and business integrations", "Flexible capacity and control"],
    overview: {
      title: "How VoIP fits together",
      text: "VoIP converts voice into digital packets, sends them through an IP network, and reconstructs the audio at the receiving end. A project can cover calling software, endpoint configuration, integrations, or a broader communications network.",
    },
    featureTitle: "Core VoIP capabilities",
    features: [
      { title: "Call forwarding", text: "Route based on business hours, caller information, dialed number, or an alternate destination." },
      { title: "Voicemail", text: "Give users an online way to receive and manage voice messages." },
      { title: "Conferencing", text: "Bring multiple participants into audio and video meetings." },
      { title: "Presence", text: "Show whether team members are available, busy, or offline." },
      { title: "System integration", text: "Connect calls and customer activity to business tools such as a CRM." },
      { title: "Security controls", text: "Configure authentication and encryption around the network, endpoints, and protocols in use." },
    ],
    benefitTitle: "Benefits of custom VoIP development",
    benefits: [
      { title: "Cost efficiency", text: "Choose internet-based calling and infrastructure appropriate to your call volume and locations." },
      { title: "Features for your workflow", text: "Prioritize the routing, conferencing, and integrations your team actually uses." },
      { title: "Greater control", text: "Manage configurations and adapt how calls move as requirements change." },
    ],
    resource: { label: "Read VoIP development articles", href: "https://kingasterisk.com/category/voip-solutions/" },
  },
  "crm-development": {
    headline: "Connect the customer record to the work happening around it",
    description: "Bring CRM records, calls, and other business activity together so teams can see the same customer history and spend less time entering it manually.",
    highlights: ["Shared customer history", "Automated data entry and follow-ups", "Connected calling and reporting"],
    overview: {
      title: "What CRM integration connects",
      text: "CRM integration links the customer database to tools such as dialers, marketing automation, accounting, and e-commerce platforms. Shared records reduce duplicate entry and help teams see the context behind each conversation.",
    },
    featureTitle: "Core CRM integration features",
    features: [
      { title: "Data synchronization", text: "Keep mapped contact and activity fields current across the connected applications." },
      { title: "Workflow automation", text: "Route new leads and produce reminders or follow-up tasks based on agreed rules." },
      { title: "Real-time insights", text: "Surface customer and performance information where users make decisions." },
      { title: "Unified customer view", text: "Bring activity from calling and other connected channels into a shared profile." },
      { title: "Team collaboration", text: "Give sales and service teams the same record and current interaction history." },
      { title: "Reporting", text: "Compare outcomes and activity across integrated sources and sales workflows." },
    ],
    benefitTitle: "Benefits of a connected CRM",
    benefits: [
      { title: "Better customer context", text: "Let staff respond using the history of previous interactions." },
      { title: "More productive follow-up", text: "Reduce repeated data entry and keep lead ownership and next actions visible." },
      { title: "Clearer reporting", text: "Combine call, activity, and sales information rather than relying on isolated reports." },
    ],
    resource: { label: "Read CRM integration articles", href: "https://kingasterisk.com/category/crm-integration-solutions/" },
  },
  "custom-product-development": {
    headline: "Build software around the job your team needs to do",
    description: "Plan, build, and support a contact center or communication product shaped around the workflows, capacity, and integrations your team needs.",
    highlights: ["Designed for your agent count and call volume", "Integration with current systems", "Room to adapt after launch"],
    overview: {
      title: "What goes into a custom product",
      text: "Start with users, requirements, and the problem the product needs to solve. Prototype the workflow, validate it through testing, and refine its performance before release. Ongoing maintenance and support can follow as the product evolves.",
    },
    featureTitle: "What you can shape",
    features: [
      { title: "Scalability", text: "Design around the current workload and plan capacity for future growth." },
      { title: "Integration", text: "Connect the product to the CRM and applications the team already uses." },
      { title: "Customization", text: "Define the interface and behavior around the users who will work in it." },
      { title: "Innovation", text: "Prototype a workflow that an existing tool doesn’t cover well." },
      { title: "Control", text: "Agree on product decisions, release milestones, and ongoing responsibilities." },
      { title: "Performance", text: "Test against the usage and response requirements that matter to the project." },
    ],
    benefitTitle: "Why develop a custom product?",
    benefits: [
      { title: "Closer fit", text: "Spend development effort on the features and interactions your workflow actually needs." },
      { title: "Room to differentiate", text: "Offer a user experience designed for how your business works." },
      { title: "Long-term flexibility", text: "Plan maintenance and future changes around your roadmap as needs evolve." },
    ],
  },
};

import {applySections} from "../snapshot";
applySections({solutionContent});
