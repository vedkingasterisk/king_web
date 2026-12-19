import { COMPANY_PAGES } from "./companyRoutes";

export const SITE_META = {
  brand: "KingAsterisk Technologies",
  shortBrand: "KingAsterisk",
  homeUrl: "https://kingasterisk.com/",
  demoUrl: "https://demo.kingasterisk.com/",
  contactUrl: "https://kingasterisk.com/contact/",
  logoUrl: "/images/kingasterisk/king-logo-with-out-bg.webp",
  email: "king@kingasterisk.com",
  phones: [
    { label: "+91 968 773 3355", href: "tel:+919687733355", region: "India Office" },
    { label: "+91 953 749 4404", href: "tel:+919537494404", region: "India Office" },
  ],
  whatsapp: {
    label: "+1 (786) 414 2610",
    href: "https://wa.me/17864142610",
  },
  address: "421 – 422, Platinum Plaza, Nikol Rd, New India Colony, Ahmedabad, Gujarat, India",
  tagline:
    "Kingasterisk Technologies is the most reliable and secure contact center solution provider for contact centers.",
  copyright: "© 2026, Kingasterisk Technologies All Rights Reserved.",
  trademark: "Asterisk is a Registered Trademark of Sangoma Technologies.",
  videoUrl: "https://kingasterisk.com/wp-content/uploads/2026/08/kingasterisk-website-video.mp4",
};

export interface NavLinkItem {
  label: string;
  href: string;
  description?: string;
  children?: { label: string; href: string }[];
}

export const COMPANY_NAV: NavLinkItem[] = COMPANY_PAGES.map(({ slug, label, description }) => ({
  label,
  href: slug === "brochure" ? "/documents/kingasterisk-brochure.pdf" : slug === "clients-reviews" ? "/client-reviews/" : `/${slug}/`,
  description,
}));

export const SERVICES_NAV: NavLinkItem[] = [
  {
    label: "Contact Center Software",
    href: "/services/call-center-dialer/",
    description: "Practical dialer platforms with configurable workflows.",
    children: [
      { label: "Auto Dialer", href: "/services/auto-dialer/" },
      { label: "Power Dialer", href: "/services/power-dialer/" },
      { label: "Preview Dialer", href: "/services/preview-dialer/" },
      { label: "Predictive Dialer", href: "/services/predictive-dialer/" },
      { label: "Progressive Dialer", href: "/services/progressive-dialer/" },
    ],
  },
  {
    label: "VICIdial Solutions",
    href: "/services/custom-vicidial/",
    description: "Themes, screens, reports, campaigns, and integrations.",
  },
  {
    label: "CRM Dialer",
    href: "/services/crm-dialer/",
    description: "Unified outbound dialing with live customer records.",
  },
  {
    label: "Asterisk Development",
    href: "/services/asterisk-development/",
    description: "Dial plans, IVR, AGI scripting, and custom telephony.",
  },
  {
    label: "PBX Solution",
    href: "/services/pbx-solution/",
    description: "Reliable IP PBX call management for business teams.",
  },
  {
    label: "Multi-Language Dialer Solution",
    href: "/services/multi-language-dialer/",
    description: "Reach customers across regions in their language.",
  },
  {
    label: "Avatar Dialer",
    href: "/services/avatar-dialer/",
    description: "Automated pre-recorded outbound voice interactions.",
  },
  {
    label: "IVR Solution",
    href: "/services/ivr-solution/",
    description: "Interactive voice menus and smart inbound routing.",
  },
  {
    label: "Voice Broadcasting",
    href: "/services/voice-broadcasting-software/",
    description: "Deliver automated voice campaigns at scale.",
  },
  {
    label: "Cluster Dialer Setup",
    href: "/services/cluster-dialer-setup/",
    description: "Multi-server architecture for high-volume operations.",
  },
];

export const SOLUTIONS_NAV: NavLinkItem[] = [
  {
    label: "Browser Based Mobile Dialer",
    href: "/solutions/browser-based-mobile-dialer/",
    description: "WebRTC calling right inside mobile browsers, no app install.",
  },
  {
    label: "VoIP Development",
    href: "/solutions/voip-development/",
    description: "Custom internet-based voice and SIP communication systems.",
  },
  {
    label: "CRM Integration",
    href: "/solutions/crm-development/",
    description: "Connect your CRM with calling workflows, APIs, and VICIdial.",
  },
  {
    label: "Custom Product Development",
    href: "/solutions/custom-product-development/",
    description: "Tailored software engineered around your unique workflows.",
  },
];

export interface HeroSlide {
  id: string;
  index: string;
  shortLabel: string;
  tags: string[];
  headline: string;
  accentWord: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  isExternal?: boolean;
  image: string;
  previewType: "workspace" | "vicidial" | "workflow";
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "contact-center",
    index: "01",
    shortLabel: "Contact Center",
    tags: ["Asterisk", "VICIdial", "CRM", "Custom Solutions"],
    headline: "Contact Center Solutions Designed Around Your Workflow",
    accentWord: "Your Workflow",
    description:
      "Build practical contact center solutions with Asterisk, VICIdial, CRM integration, custom workflows, and user-focused interfaces tailored to the way your team works.",
    ctaLabel: "Explore Our Solutions",
    ctaHref: "#solutions",
    image: "/images/kingasterisk/hero-architecture.webp",
    previewType: "workspace",
  },
  {
    id: "vicidial-custom",
    index: "02",
    shortLabel: "Custom VICIdial",
    tags: ["VICIdial", "Custom Themes", "CRM", "Integrations"],
    headline: "Make VICIdial Work the Way Your Team Works",
    accentWord: "Your Team Works",
    description:
      "Customize VICIdial themes, agent screens, admin panels, reports, CRM integrations, APIs, and workflows to create a setup that matches your business requirements.",
    ctaLabel: "Explore Custom VICIdial",
    ctaHref: "#vicidial-showcase",
    image: "/images/kingasterisk/hero-vicidial.webp",
    previewType: "vicidial",
  },
  {
    id: "asterisk-crm",
    index: "03",
    shortLabel: "Asterisk & CRM",
    tags: ["Asterisk", "CRM", "IVR", "Calling Workflows"],
    headline: "Connect Asterisk, CRM, and Calling Workflows",
    accentWord: "Calling Workflows",
    description:
      "Create Asterisk-based contact center solutions with CRM integration, IVR, custom dialer workflows, APIs, browser-based calling, and features built around your business process.",
    ctaLabel: "Explore CRM Solutions",
    ctaHref: "#crm-integration",
    image: "/images/kingasterisk/hero-crm.webp",
    previewType: "workflow",
  },
];

export interface SolutionItem {
  id: string;
  title: string;
  description: string;
  href: string;
  iconName: "headset" | "sliders" | "network" | "database" | "phone-call" | "globe";
  tags: string[];
}

export const CONTACT_CENTER_SOLUTIONS: SolutionItem[] = [
  {
    id: "contact-center-software",
    title: "Contact Center Software",
    description:
      "Get practical contact center software with the features, interfaces, and workflows your business actually needs.",
    href: "/services/call-center-dialer/",
    iconName: "headset",
    tags: ["Auto Dialer", "Power", "Preview", "Predictive", "Progressive"],
  },
  {
    id: "custom-vicidial",
    title: "Custom VICIdial Solutions",
    description:
      "Customize VICIdial themes, screens, reports, campaigns, and workflows around your team’s requirements.",
    href: "/services/custom-vicidial/",
    iconName: "sliders",
    tags: ["Admin Panels", "Agent Screens", "Custom Themes"],
  },
  {
    id: "asterisk-development",
    title: "Asterisk Development",
    description:
      "Build custom Asterisk solutions with calling features, IVR, integrations, and workflows suited to your business.",
    href: "/services/asterisk-development/",
    iconName: "network",
    tags: ["Dial Plans", "IVR", "AGI Scripting"],
  },
  {
    id: "crm-integration",
    title: "CRM Integration",
    description:
      "Connect your CRM with calling workflows, customer data, APIs, and VICIdial for a more connected work process.",
    href: "/solutions/crm-development/",
    iconName: "database",
    tags: ["APIs", "Screen Pop", "Data Sync"],
  },
  {
    id: "pbx-solutions",
    title: "PBX Solutions",
    description:
      "Build reliable PBX solutions that simplify call management and connect your business communication workflows.",
    href: "/services/pbx-solution/",
    iconName: "phone-call",
    tags: ["IP PBX", "Call Management", "Extensions"],
  },
  {
    id: "multi-language-dialer",
    title: "Multi Language Dialer",
    description:
      "Reach customers in different markets with a multi-language dialer designed for flexible calling workflows.",
    href: "/services/multi-language-dialer/",
    iconName: "globe",
    tags: ["English", "Spanish", "German", "Global Markets"],
  },
];

export interface AsteriskCapability {
  id: string;
  label: string;
  stage: "core" | "ingress" | "logic" | "routing" | "quality" | "workflow";
  protocol: string;
  summary: string;
}

export const ASTERISK_CAPABILITIES: AsteriskCapability[] = [
  {
    id: "asterisk-dev",
    label: "Asterisk Development",
    stage: "core",
    protocol: "CORE ENGINE",
    summary: "Custom telephony architecture tailored to your calling infrastructure and team process.",
  },
  {
    id: "dial-plan",
    label: "Custom Dial Plan Creation",
    stage: "ingress",
    protocol: "EXTENSIONS",
    summary: "Structured call handling rules that map inbound and outbound extensions cleanly.",
  },
  {
    id: "ivr-dev",
    label: "IVR Development",
    stage: "ingress",
    protocol: "VOICE MENU",
    summary: "Interactive voice response flows that guide callers to the right department or queue.",
  },
  {
    id: "agi-scripting",
    label: "AGI Scripting",
    stage: "logic",
    protocol: "AGI / API",
    summary: "Dynamic external lookups and custom application logic triggered inside live call flows.",
  },
  {
    id: "call-routing",
    label: "Call Routing",
    stage: "routing",
    protocol: "ACD / QUEUE",
    summary: "Direct every incoming and outbound call leg to the right agent group and schedule.",
  },
  {
    id: "call-recording",
    label: "Call Recording",
    stage: "quality",
    protocol: "ARCHIVE",
    summary: "Structured call recording capture connected cleanly with reporting and review needs.",
  },
  {
    id: "call-monitoring",
    label: "Call Monitoring",
    stage: "quality",
    protocol: "SUPERVISOR",
    summary: "Live call visibility enabling supervisors to monitor conversations as they happen.",
  },
  {
    id: "custom-workflows",
    label: "Custom Workflows",
    stage: "workflow",
    protocol: "INTEGRATION",
    summary: "End-to-end calling automation aligned with your CRM, databases, and daily operations.",
  },
];

export interface VicidialTab {
  id:
    | "admin"
    | "agent"
    | "admin-login"
    | "agent-login"
    | "reports"
    | "campaign";
  tabLabel: string;
  shortLabel: string;
  heading: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  screenshotUrl: string;
  screenshotAlt: string;
  highlights: string[];
}

export const VICIDIAL_TABS: VicidialTab[] = [
  {
    id: "admin",
    tabLabel: "VICIdial Admin Customization",
    shortLabel: "Admin Panel",
    heading: "VICIdial Admin Panels Built Around Your Needs",
    description:
      "We customize VICIdial admin panels, menus, dashboards, settings, user controls, and management screens to make daily administration simpler and more efficient.",
    ctaLabel: "Explore VICIdial Admin",
    ctaHref: "https://demo.kingasterisk.com/",
    screenshotUrl: "/images/kingasterisk/admin-dashboard-2.webp",
    screenshotAlt: "VICIdial Admin Dashboard customized by KingAsterisk",
    highlights: ["Custom Menus & Dashboards", "User Controls & Permissions", "Streamlined Settings"],
  },
  {
    id: "agent",
    tabLabel: "VICIdial Agent Customization",
    shortLabel: "Agent Screen",
    heading: "VICIdial Agent Screens Designed for Better Workflows",
    description:
      "We customize VICIdial agent screens, call controls, lead views, dispositions, layouts, and agent tools to fit your team’s calling process.",
    ctaLabel: "Explore VICIdial Agent",
    ctaHref: "https://demo.kingasterisk.com/",
    screenshotUrl:
      "/images/kingasterisk/agent-dashboard-live-call-2-1.webp",
    screenshotAlt: "VICIdial Agent Live Call Dashboard customized by KingAsterisk",
    highlights: ["Tailored Lead Views", "One-Click Call Controls", "Custom Dispositions"],
  },
  {
    id: "admin-login",
    tabLabel: "VICIdial Admin Login",
    shortLabel: "Admin Login",
    heading: "VICIdial Admin Login Customized for Your Team",
    description:
      "We customize the VICIdial admin login experience, access controls, navigation, branding, and user permissions to create a cleaner management interface.",
    ctaLabel: "Explore Admin Login",
    ctaHref: "https://demo.kingasterisk.com/",
    screenshotUrl: "/images/kingasterisk/admin-agent-login-1.webp",
    screenshotAlt: "VICIdial Admin Login screen customized by KingAsterisk",
    highlights: ["Custom Branding", "Access Controls", "Clean Management Entry"],
  },
  {
    id: "agent-login",
    tabLabel: "VICIdial Agent Login",
    shortLabel: "Agent Login",
    heading: "VICIdial Agent Login Built Around Your Workflow",
    description:
      "We customize the VICIdial agent login experience with tailored layouts, branding, navigation, and access options that help agents reach their daily tools quickly.",
    ctaLabel: "Explore Agent Login",
    ctaHref: "https://demo.kingasterisk.com/",
    screenshotUrl: "/images/kingasterisk/agent-login-1.webp",
    screenshotAlt: "VICIdial Agent Login screen customized by KingAsterisk",
    highlights: ["Branded Login Layout", "Campaign Selection", "Fast Agent Onboarding"],
  },
  {
    id: "reports",
    tabLabel: "VICIdial Real-Time Reports",
    shortLabel: "Real-Time Reports",
    heading: "VICIdial Real-Time Reports Made Easy to Monitor",
    description:
      "We customize VICIdial real-time reports to help you monitor live agent activity, call status, campaign performance, agent availability, and other key metrics your team needs to track.",
    ctaLabel: "Explore Login Reports",
    ctaHref: "https://demo.kingasterisk.com/",
    screenshotUrl:
      "/images/kingasterisk/real-time-management-1.webp",
    screenshotAlt: "VICIdial Real-Time Management Reports customized by KingAsterisk",
    highlights: ["Live Agent Activity", "Call Status Visibility", "Campaign Performance"],
  },
  {
    id: "campaign",
    tabLabel: "VICIdial Campaign",
    shortLabel: "Campaigns",
    heading: "VICIdial Campaign Management Tailored to Your Process",
    description:
      "We customize VICIdial campaign screens, settings, fields, workflows, controls, and reporting views to match how your team manages different calling campaigns.",
    ctaLabel: "Explore VICIdial Campaigns",
    ctaHref: "https://demo.kingasterisk.com/",
    screenshotUrl: "/images/kingasterisk/campaign-main-1.webp",
    screenshotAlt: "VICIdial Campaign Management interface customized by KingAsterisk",
    highlights: ["Campaign Settings & Fields", "Dialing Controls", "Tailored Reporting Views"],
  },
];

export interface CrmIntegrationItem {
  id: string;
  label: string;
  code: string;
  description: string;
  position: "left" | "right";
  row: number;
}

export const CRM_INTEGRATIONS: CrmIntegrationItem[] = [
  {
    id: "crm",
    label: "CRM Integration",
    code: "SYNC",
    description: "Connect leads, contacts, call logs, and dispositions between VICIdial and your CRM.",
    position: "left",
    row: 0,
  },
  {
    id: "telephony",
    label: "Telephony Integration",
    code: "SIP / AMI",
    description: "Bridge Asterisk signaling, call events, and screen pops directly into your workflow.",
    position: "left",
    row: 1,
  },
  {
    id: "smart-system",
    label: "Smart System Integration",
    code: "API / HOOK",
    description: "Connect third-party business tools and external platforms via structured APIs.",
    position: "left",
    row: 2,
  },
  {
    id: "custom-workflow",
    label: "Custom Workflow",
    code: "LOGIC",
    description: "Map disposition triggers, callbacks, and follow-up actions to how your team operates.",
    position: "right",
    row: 0,
  },
  {
    id: "analytics",
    label: "Analytics Integration",
    code: "REPORTS",
    description: "Route call metadata and campaign outcomes into clear reporting and review pipelines.",
    position: "right",
    row: 1,
  },
  {
    id: "custom-dev",
    label: "Custom Development",
    code: "BUILD",
    description: "Engineer dedicated connectors and tailored modules when standard plugins fall short.",
    position: "right",
    row: 2,
  },
];

export const WEBPHONE_FEATURES = [
  "Browser-Based Calling",
  "One-Click Call Controls",
  "Answer, Hold & Transfer",
  "Mute & Call Disposition",
  "Agent-Friendly Interface",
  "VICIdial Integration",
];

export const WEBPHONE_GALLERY = [
  {
    id: 1,
    label: "Webphone Interface 01",
    url: "/images/kingasterisk/vicidial-webphone-1.webp",
  },
  {
    id: 2,
    label: "Webphone Interface 02",
    url: "/images/kingasterisk/vicidial-webphone-2.webp",
  },
  {
    id: 3,
    label: "Webphone Live View",
    url: "/images/kingasterisk/vicidial-webphone.webp",
  },
  {
    id: 4,
    label: "Webphone Interface 03",
    url: "/images/kingasterisk/vicidial-webphone-3.webp",
  },
  {
    id: 5,
    label: "Agent Dashboard View",
    url: "/images/kingasterisk/agent-dashboard-5.webp",
  },
  {
    id: 6,
    label: "Agent Web Client",
    url: "/images/kingasterisk/agent-web-client.webp",
  },
  {
    id: 7,
    label: "Agent Workspace",
    url: "/images/kingasterisk/agent-scaled.webp",
  },
  {
    id: 8,
    label: "Webphone Interface 04",
    url: "/images/kingasterisk/vicidial-webphone-4-scaled.webp",
  },
];

export interface StatItem {
  value: number;
  suffix: string;
  unit?: string;
  label: string;
}

export const SUCCESS_STATS: StatItem[] = [
  { value: 15, suffix: "+", unit: "Years", label: "Industry Experience" },
  { value: 150, suffix: "+", label: "Global Projects" },
  { value: 75, suffix: "+", label: "Countries Served" },
  { value: 2000, suffix: "+", label: "Completed Projects" },
];

export interface TechItem {
  name: string;
  category: string;
  monogram: string;
  logoUrl: string;
}

export const TECHNOLOGIES: TechItem[] = [
  {
    name: "Asterisk",
    category: "Telephony Engine",
    monogram: "AS",
    logoUrl: "/images/kingasterisk/asterisk-1.webp",
  },
  {
    name: "PHP",
    category: "Backend",
    monogram: "PHP",
    logoUrl: "/images/kingasterisk/php-1.webp",
  },
  {
    name: "OpenSIPS",
    category: "SIP Server",
    monogram: "OS",
    logoUrl: "/images/kingasterisk/opensips-1.webp",
  },
  {
    name: "MySQL",
    category: "Database",
    monogram: "SQL",
    logoUrl: "/images/kingasterisk/mysql-1.webp",
  },
  {
    name: "Apache",
    category: "Web Server",
    monogram: "AP",
    logoUrl: "/images/kingasterisk/apache-1.webp",
  },
  {
    name: "Magento",
    category: "E-Commerce",
    monogram: "MG",
    logoUrl: "/images/kingasterisk/magento-1.webp",
  },
  {
    name: "CodeIgniter",
    category: "PHP Framework",
    monogram: "CI",
    logoUrl: "/images/kingasterisk/codeigniter-1.webp",
  },
  {
    name: "Node.js",
    category: "JS Runtime",
    monogram: "NJ",
    logoUrl: "/images/kingasterisk/nodejs.webp",
  },
  {
    name: "React Native",
    category: "Mobile",
    monogram: "RN",
    logoUrl: "/images/kingasterisk/react-native-1.webp",
  },
  {
    name: "Yii Framework",
    category: "Web Framework",
    monogram: "YII",
    logoUrl: "/images/kingasterisk/yii-framework-1.webp",
  },
  {
    name: "AngularJS",
    category: "Frontend",
    monogram: "NG",
    logoUrl: "/images/kingasterisk/angularjs-1.webp",
  },
  {
    name: "WebRTC",
    category: "Real-Time Media",
    monogram: "RTC",
    logoUrl: "/images/kingasterisk/web-rtc-1.webp",
  },
];

export interface IndustryItem {
  id: string;
  index: string;
  name: string;
  image: string;
  iconName:
    | "radio"
    | "graduation-cap"
    | "heart-pulse"
    | "landmark"
    | "building-2"
    | "hard-hat"
    | "concierge-bell"
    | "factory"
    | "sprout"
    | "scale"
    | "plane"
    | "shopping-bag";
  focus: string;
}

export const INDUSTRIES: IndustryItem[] = [
  {
    id: "telecommunication",
    index: "01",
    name: "Telecommunication",
    iconName: "radio",
    image:
      "https://images.pexels.com/photos/9409682/pexels-photo-9409682.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=750&w=1000",
    focus: "Custom Asterisk telephony, cluster dialer setups, and tailored calling operations.",
  },
  {
    id: "education",
    index: "02",
    name: "Education",
    iconName: "graduation-cap",
    image:
      "https://images.pexels.com/photos/31715450/pexels-photo-31715450.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=750&w=1000",
    focus: "Structured inbound inquiry routing, outreach campaigns, and CRM-connected workflows.",
  },
  {
    id: "healthcare",
    index: "03",
    name: "Healthcare",
    iconName: "heart-pulse",
    image:
      "https://images.pexels.com/photos/18587786/pexels-photo-18587786.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=750&w=1000",
    focus: "Dedicated self-hosted contact center interfaces and IVR menus for patient communication.",
  },
  {
    id: "banking",
    index: "04",
    name: "Banking",
    iconName: "landmark",
    image:
      "https://images.pexels.com/photos/8423330/pexels-photo-8423330.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=750&w=1000",
    focus: "Client-server calling platforms with call recording, monitoring, and access controls.",
  },
  {
    id: "real-estate",
    index: "05",
    name: "Real Estate",
    iconName: "building-2",
    image:
      "https://images.pexels.com/photos/10384118/pexels-photo-10384118.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=750&w=1000",
    focus: "CRM-integrated dialing and lead management views built around follow-up workflows.",
  },
  {
    id: "construction",
    index: "06",
    name: "Construction",
    iconName: "hard-hat",
    image:
      "https://images.pexels.com/photos/13762569/pexels-photo-13762569.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=750&w=1000",
    focus: "Reliable PBX solutions and coordinated call routing across teams and offices.",
  },
  {
    id: "hospitality",
    index: "07",
    name: "Hospitality",
    iconName: "concierge-bell",
    image:
      "https://images.pexels.com/photos/36488760/pexels-photo-36488760.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=750&w=1000",
    focus: "Multi-language dialing and responsive IVR workflows for guest communication.",
  },
  {
    id: "manufacturing",
    index: "08",
    name: "Manufacturing",
    iconName: "factory",
    image:
      "https://images.pexels.com/photos/25492353/pexels-photo-25492353.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=750&w=1000",
    focus: "Connected internal PBX and external support desk workflows on your server.",
  },
  {
    id: "agriculture",
    index: "09",
    name: "Agriculture",
    iconName: "sprout",
    image:
      "https://images.pexels.com/photos/36488764/pexels-photo-36488764.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=750&w=1000",
    focus: "Voice broadcasting, regional language support, and streamlined outreach tools.",
  },
  {
    id: "government",
    index: "10",
    name: "Government",
    iconName: "scale",
    image:
      "https://images.pexels.com/photos/7424584/pexels-photo-7424584.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=750&w=1000",
    focus: "Self-hosted contact center software and structured inbound queue routing.",
  },
  {
    id: "travel-industry",
    index: "11",
    name: "Travel Industry",
    iconName: "plane",
    image:
      "https://images.pexels.com/photos/12932352/pexels-photo-12932352.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=750&w=1000",
    focus: "Blended inbound/outbound calling workflows for international travelers and support teams.",
  },
  {
    id: "e-commerce",
    index: "12",
    name: "E-commerce",
    iconName: "shopping-bag",
    image:
      "https://images.pexels.com/photos/13385854/pexels-photo-13385854.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=750&w=1000",
    focus: "CRM and store integrations connecting customer order workflows with live agent calls.",
  },
];

export interface TestimonialItem {
  id: string;
  client: string;
  location?: string;
  project: string;
  quote: string;
  image?: string;
  rating?: number;
  source?: "Freelancer" | "Software Finder";
}

export const TESTIMONIAL_SOURCES = {
  "KingAsterisk": "https://kingasterisk.com/client-reviews/",
  "Freelancer": "https://www.freelancer.com/u/kingasterisk",
  "Software Finder": "https://softwarefinder.com/call-center/kingasterisk",
};

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "mymediauk",
    client: "MyMediaUK - Web Agency",
    location: "United Kingdom",
    project: "SUITECRM (SugarCRM) Asterisk Integration",
    image: "/images/kingasterisk/review-mymediauk-web-agency.webp",
    quote:
      "Great freelancer excellent communication. Will use again when my server is reay :)i look forward to our next project thank you Asterisk King! and Great to work with kingasterisk guys, we recommend them 100%",
  },
  {
    id: "dinesh",
    client: "Dinesh H",
    location: "U.S.",
    project: "Need an Asterisk/FreePBX SIP engineer to configure after installation",
    quote:
      "Excellent work. Provided online coaching patiently to our new network admin and made him familiar with asterisk/freepbx including all external settings. Will work with again.",
  },
  {
    id: "vic",
    client: "Vic G.",
    location: "New Zealand",
    project: "Vicidial Installtion",
    quote:
      "Extremely Smart, Fast and Great to work with. They will help you to learn more too! Great guys!!!,Great guys! Great help. Used them many times over again!!! well done Would hire again!, really fast and professional!",
  },
  {
    id: "artistic-team",
    client: "Artistic T.",
    location: "Dominican Republic",
    project: "VICIdial configuration",
    quote: "Excellent job, would hire again A+",
    rating: 5,
    source: "Freelancer",
  },
  {
    id: "mahir",
    client: "Mahir H.",
    location: "Israel",
    project: "Stats panel",
    quote: "Good job will continue to use for next projects.",
    image: "/images/kingasterisk/review-mahir-h.webp",
  },
  {
    id: "mitali",
    client: "Mitali",
    project: "Custom product",
    quote: "very professional & fast delivery",
    rating: 5,
    source: "Software Finder",
  },
  {
    id: "ryan",
    client: "Ryan C.",
    location: "United Kingdom",
    project: "VICIdial, VoIP, and Asterisk setup",
    quote: "They did a fantastic job and I would work with them again anytime.",
    image: "/images/kingasterisk/review-ryan-c.webp",
  },
  {
    id: "tshepo",
    client: "Tshepo S.",
    location: "South Africa",
    project: "VICIdial trunk",
    quote: "Kashyap really help promptly and did not give me any issues, he is really knowledgable",
    rating: 5,
    source: "Freelancer",
  },
  {
    id: "asterisk-voip",
    client: "asterisk voip",
    project: "Call targeting",
    quote: "A smart solution for targeting the right people",
    rating: 5,
    source: "Software Finder",
  },
  {
    id: "shivangi",
    client: "Shivangi Dudhat",
    project: "Voice broadcasting",
    quote: "Best platform for call center operations",
    rating: 5,
    source: "Software Finder",
  },
];

export interface BlogPostItem {
  id: string;
  day: string;
  month: string;
  fullDate: string;
  category: string;
  title: string;
  excerpt: string;
  href: string;
  image: string;
  imageAlt: string;
}

export const LATEST_UPDATES: BlogPostItem[] = [
  {
    id: "vicidial-chrome-freeze",
    day: "07",
    month: "Dec",
    fullDate: "December 7, 2026",
    category: "VICIdial Software Solutions",
    title: "VICIdial Agent Screen Freeze in Chrome: Fixing 5–15 Second Call Hangup Delays",
    excerpt:
      "Learn why the VICIdial agent screen freezes after a call ends—from Chrome background tab throttling to AMI events and database polling—and how to isolate the delay.",
    href: "https://kingasterisk.com/vicidial-agent-screen-freeze-chrome/",
    image: "/images/kingasterisk/blog-chrome-vicidial.webp",
    imageAlt: "",
  },
  {
    id: "asterisk-24-lts",
    day: "02",
    month: "Dec",
    fullDate: "December 2, 2026",
    category: "Asterisk Development Solutions",
    title: "Asterisk 24 LTS Key Features, Improvements & Updates",
    excerpt:
      "What Asterisk 24 LTS means for production PBX and telephony platforms, what changed between releases, and how to plan upgrades.",
    href: "https://kingasterisk.com/asterisk-24-lts/",
    image: "/images/kingasterisk/blog-asterisk-lts.webp",
    imageAlt: "",
  },
  {
    id: "ai-voice-dialer-integration",
    day: "30",
    month: "Nov",
    fullDate: "November 30, 2026",
    category: "VICIdial Software Solutions",
    title: "AI Voice Dialer Integration with VICIdial for Smart Calling",
    excerpt:
      "What connecting a third-party voice dialer to VICIdial actually involves—using SIP trunks, APIs, webhooks, and live agent transfer workflows.",
    href: "https://kingasterisk.com/ai-voice-dialer-vicidial-integration/",
    image: "/images/kingasterisk/blog-voice-integration.webp",
    imageAlt: "",
  },
  {
    id: "debt-collection-dialer",
    day: "19",
    month: "Nov",
    fullDate: "November 19, 2026",
    category: "Contact Center Software",
    title: "Automated Debt Collection Dialers",
    excerpt: "See how automated dialing helps collections teams organize outreach and reach more accounts.",
    href: "https://kingasterisk.com/debt-collection-dialer/",
    image: "/images/kingasterisk/blog-debt-collection.webp",
    imageAlt: "",
  },
  {
    id: "vicidial-live-call-monitoring",
    day: "16",
    month: "Nov",
    fullDate: "November 16, 2026",
    category: "VICIdial Software Solutions",
    title: "VICIdial Live Call Monitoring",
    excerpt: "Explore the real-time call activity and agent information available to VICIdial supervisors.",
    href: "https://kingasterisk.com/vicidial-live-call-monitoring/",
    image: "/images/kingasterisk/blog-call-monitoring.webp",
    imageAlt: "",
  },
  {
    id: "vicidial-recording-path",
    day: "30",
    month: "Oct",
    fullDate: "October 30, 2026",
    category: "VICIdial Software Solutions",
    title: "Managing the VICIdial Recording Path",
    excerpt: "Learn where VICIdial stores call recordings and how to organize, secure, and manage them.",
    href: "https://kingasterisk.com/vicidial-recording-path-security-management-guide/",
    image: "/images/kingasterisk/blog-recording-path.webp",
    imageAlt: "",
  },
];

export const FOOTER_COMPANY_LINKS = [
  ...COMPANY_NAV,
  { label: "Portfolio", href: "/portfolios/" },
  { label: "Blog", href: "/blog/" },
  { label: "Contact Us", href: "/contact/" },
];

export const FOOTER_SERVICE_LINKS = [
  { label: "Contact Center Software", href: "/services/call-center-dialer/" },
  { label: "VICIdial Solutions", href: "/services/custom-vicidial/" },
  { label: "CRM Dialer", href: "/services/crm-dialer/" },
  { label: "Asterisk Development", href: "/services/asterisk-development/" },
  { label: "PBX Solution", href: "/services/pbx-solution/" },
  { label: "Multi-Language Dialer", href: "/services/multi-language-dialer/" },
  { label: "Avatar Dialer", href: "/services/avatar-dialer/" },
  { label: "IVR Solution", href: "/services/ivr-solution/" },
  { label: "Voice Broadcasting", href: "/services/voice-broadcasting-software/" },
  { label: "Cluster Dialer Setup", href: "/services/cluster-dialer-setup/" },
  { label: "VoIP Development", href: "/solutions/voip-development/" },
  { label: "CRM Integration", href: "/solutions/crm-development/" },
  {
    label: "Custom Product Development",
    href: "/solutions/custom-product-development/",
  },
];

export const FOOTER_LEGAL_LINKS = [
  { label: "Privacy Policy", href: "https://kingasterisk.com/privacy-policy/" },
  { label: "Terms of Use", href: "https://kingasterisk.com/terms-of-use/" },
  { label: "FAQ", href: "/faq/" },
  { label: "Sitemap", href: "https://kingasterisk.com/sitemap/" },
];
