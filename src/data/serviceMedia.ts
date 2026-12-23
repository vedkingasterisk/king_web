import type { ServiceSlug } from "./serviceRoutes";

export type Screen = { image: string; label: string; original?: string; lang?: string; note?: string };

interface ServiceMedia {
  hero: string;
  heroScreen?: string;
  gallery: Screen[];
  galleryTitle?: string;
  illustration?: string;
  video?: { id: string; start?: number };
  live?: boolean;
}

export const serviceMedia: Record<ServiceSlug | "index", ServiceMedia> = {
  "asterisk-development": {
    galleryTitle: "Asterisk configuration and logs",
    gallery: [
      { image: "/images/services/pbx-solution/trunk-configuration.webp", label: "Trunk configuration" },
      { image: "/images/services/pbx-solution/sip-trunk-settings.webp", label: "SIP trunk settings" },
      { image: "/images/services/pbx-solution/asterisk-log.webp", label: "Asterisk logs" },
      { image: "/images/services/pbx-solution/call-detail-report.webp", label: "Call detail report" },
    ],
    "hero": "/images/kingasterisk/service-asterisk-development.webp"
  },
  "auto-dialer": {
    gallery: [
      { image: "/images/services/auto-dialer/admin-login.webp", label: "Admin login" },
      { image: "/images/services/auto-dialer/admin-dashboard.webp", label: "Admin dashboard" },
      { image: "/images/services/auto-dialer/agent-login.webp", label: "Agent login" },
      { image: "/images/services/auto-dialer/agent-dashboard.webp", label: "Agent dashboard" },
      { image: "/images/services/auto-dialer/real-time-report.webp", label: "Real-time report" },
      { image: "/images/services/auto-dialer/campaign-lists.webp", label: "Campaign lists" },
      { image: "/images/services/auto-dialer/all-reports.webp", label: "All reports" },
      { image: "/images/services/auto-dialer/webphone-keypad.webp", label: "Webphone keypad" },
      { image: "/images/services/auto-dialer/webphone-controls.webp", label: "Webphone controls" },
    ],
    illustration: "/images/services/auto-dialer/call-distribution.webp",
    "hero": "/images/kingasterisk/service-auto-dialer.webp",
    "live": true
  },
  "avatar-dialer": {
    gallery: [
      { image: "/images/services/avatar-dialer/admin-dashboard.webp", label: "Admin dashboard" },
      { image: "/images/services/avatar-dialer/agent-login.webp", label: "Agent login" },
      { image: "/images/services/avatar-dialer/agent-dashboard.webp", label: "Agent dashboard" },
      { image: "/images/services/avatar-dialer/real-time-report.webp", label: "Real-time report" },
      { image: "/images/services/avatar-dialer/campaign-list.webp", label: "Campaign list" },
      { image: "/images/services/avatar-dialer/load-leads.webp", label: "Load leads" },
      { image: "/images/services/avatar-dialer/agent-soundboard.webp", label: "Agent soundboard" },
      { image: "/images/services/avatar-dialer/soundboard-management.webp", label: "Soundboard management" },
    ],
    "hero": "/images/kingasterisk/service-avatar-dialer.webp",
    "video": {
      "id": "obSopgZJoU4"
    },
    "live": true
  },
  "call-center-dialer": {
    gallery: [
      { image: "/images/services/call-center-dialer/admin-login.webp", label: "Admin login" },
      { image: "/images/services/call-center-dialer/admin-dashboard.webp", label: "Admin dashboard" },
      { image: "/images/services/call-center-dialer/agent-login.webp", label: "Agent login" },
      { image: "/images/services/call-center-dialer/agent-dashboard.webp", label: "Agent dashboard" },
      { image: "/images/services/call-center-dialer/real-time-report.webp", label: "Real-time report" },
      { image: "/images/services/call-center-dialer/campaign-summary.webp", label: "Campaign summary" },
      { image: "/images/services/call-center-dialer/agent-call-log.webp", label: "Agent call log" },
      { image: "/images/services/call-center-dialer/portal-selection.webp", label: "Portal selection" },
    ],
    "hero": "/images/kingasterisk/service-call-center-dialer.webp",
    "live": true
  },
  "cluster-dialer-setup": {
    gallery: [
      { image: "/images/services/cluster-dialer-setup-1.png", label: "Agent dashboard" },
      { image: "/images/services/cluster-dialer-setup-2.png", label: "Agent record" },
      { image: "/images/services/cluster-dialer-setup-3.png", label: "Agent screen" },
      { image: "/images/services/cluster-dialer-setup-4.png", label: "Webphone" },
      { image: "/images/services/cluster-dialer-setup-5.png", label: "Live call" },
      { image: "/images/services/cluster-dialer-setup-6.png", label: "Agent controls" },
      { image: "/images/services/cluster-dialer-setup-7.png", label: "Web client" },
    ],
    "hero": "/images/kingasterisk/service-cluster-dialer-setup.webp",
    "live": true
  },
  "crm-dialer": {
    "hero": "/images/kingasterisk/service-crm-dialer.webp",
    "gallery": [
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-1.webp",
        "original": "/images/services/crm-dialer-full-1.png",
        "label": "CRM workspace"
      },
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-2.webp",
        "original": "/images/services/crm-dialer-full-2.png",
        "label": "Dialer view"
      },
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-3.webp",
        "original": "/images/services/crm-dialer-full-3.png",
        "label": "Calling screen"
      },
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-4.webp",
        "original": "/images/services/crm-dialer-full-4.png",
        "label": "Reports"
      },
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-5.webp",
        "original": "/images/services/crm-dialer-full-5.png",
        "label": "CRM summary"
      },
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-6.webp",
        "original": "/images/services/crm-dialer-full-6.png",
        "label": "Leads"
      },
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-7.webp",
        "original": "/images/services/crm-dialer-full-7.png",
        "label": "Email templates"
      },
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-8.webp",
        "original": "/images/services/crm-dialer-full-8.png",
        "label": "CRM dialer layout"
      }
    ],
    "video": {
      "id": "vviawCWKmGg"
    },
    "live": true
  },
  "custom-vicidial": {
    heroScreen: "/images/kingasterisk/service-custom-vicidial-screen-1.webp",
    gallery: [
      { image: "/images/services/custom-vicidial/admin-login.webp", label: "Admin login",
        note: "Give administrators a dedicated sign-in page with the organization’s branding." },
      { image: "/images/services/custom-vicidial/admin-dashboard.webp", label: "Admin dashboard",
        note: "Use the navigation rail to manage users and campaigns. The overview brings activity and shortcuts together." },
      { image: "/images/services/custom-vicidial/agent-login.webp", label: "Agent login",
        note: "Adapt the agent login form to the campaign and the fields agents need at sign-in." },
      { image: "/images/services/custom-vicidial/agent-dashboard.webp", label: "Agent dashboard",
        note: "Keep lead fields beside call controls so agents can update a record while speaking." },
      { image: "/images/services/custom-vicidial/real-time-reports.webp", label: "Real-time reports",
        note: "Review live activity and agent states together before changing staffing or pacing." },
      { image: "/images/services/custom-vicidial/campaign-management.webp", label: "Campaign management",
        note: "Compare campaign rows and open the settings for the campaign you want to change." },
      { image: "/images/services/custom-vicidial/manual-dial-pad.webp", label: "Manual dial pad",
        note: "Enter a number from the agent workspace to place a manual call." },
      { image: "/images/services/custom-vicidial/live-call-monitoring.webp", label: "Live call monitoring",
        note: "Check active calls and agent status as conversations progress." },
    ],
    "hero": "/images/kingasterisk/service-custom-vicidial.webp",
    "video": {
      "id": "9RpUZuk6NSI"
    },
    "live": true
  },
  "index": {
    gallery: [
      { image: "/images/services/call-center-dialer/admin-login.webp", label: "Admin login" },
      { image: "/images/services/call-center-dialer/admin-dashboard.webp", label: "Admin dashboard" },
      { image: "/images/services/call-center-dialer/agent-login.webp", label: "Agent login" },
      { image: "/images/services/call-center-dialer/agent-dashboard.webp", label: "Agent dashboard" },
      { image: "/images/services/call-center-dialer/real-time-report.webp", label: "Real-time report" },
      { image: "/images/services/voice-broadcasting-software/campaign-records.webp", label: "Broadcast campaigns" },
      { image: "/images/services/pbx-solution/pbx-dashboard.webp", label: "PBX dashboard" },
    ],
    "hero": "/images/kingasterisk/service-index.webp"
  },
  "ivr-solution": {
    galleryTitle: "Inbound queues and call reporting",
    gallery: [
      { image: "/images/services/predictive-dialer/inbound-management.webp", label: "Inbound queues" },
      { image: "/images/solutions/crm-integration.webp", label: "Customer record" },
      { image: "/images/services/call-center-dialer/real-time-report.webp", label: "Live queue report" },
      { image: "/images/services/pbx-solution/call-detail-report.webp", label: "Call detail report" },
    ],
    "hero": "/images/kingasterisk/service-ivr-solution.webp"
  },
  "multi-language-dialer": {
    gallery: [
      { image: "/images/services/multi-language-dialer-1.png", lang: "it", label: "Italian" },
      { image: "/images/services/multi-language-dialer-2.png", lang: "id", label: "Indonesian" },
      { image: "/images/services/multi-language-dialer-3.png", lang: "de", label: "German" },
      { image: "/images/services/multi-language-dialer-4.png", lang: "el", label: "Greek" },
      { image: "/images/services/multi-language-dialer-5.png", lang: "es", label: "Spanish" },
      { image: "/images/services/multi-language-dialer-6.png", lang: "ru", label: "Russian" },
      { image: "/images/services/multi-language-dialer-7.png", lang: "ja", label: "Japanese" },
      { image: "/images/services/multi-language-dialer-8.png", lang: "hi", label: "Hindi" },
    ],
    "hero": "/images/kingasterisk/service-multi-language-dialer.webp",
    "video": {
      "id": "uaRRpnXRhl8",
      "start": 15
    },
    "live": true
  },
  "pbx-solution": {
    gallery: [
      { image: "/images/services/pbx-solution/pbx-dashboard.webp", label: "PBX dashboard" },
      { image: "/images/services/pbx-solution/full-dashboard.webp", label: "Full dashboard" },
      { image: "/images/services/pbx-solution/dashboard-applets.webp", label: "Dashboard applets" },
      { image: "/images/services/pbx-solution/trunk-configuration.webp", label: "Trunk configuration" },
      { image: "/images/services/pbx-solution/sip-trunk-settings.webp", label: "SIP trunk settings" },
      { image: "/images/services/pbx-solution/call-recordings.webp", label: "Call recordings" },
      { image: "/images/services/pbx-solution/call-detail-report.webp", label: "Call detail report" },
      { image: "/images/services/pbx-solution/asterisk-log.webp", label: "Asterisk log" },
    ],
    "hero": "/images/kingasterisk/service-pbx-solution.webp",
    "video": {
      "id": "A0V4qdoQcDc"
    }
  },
  "power-dialer": {
    gallery: [
      { image: "/images/services/power-dialer/admin-login.webp", label: "Admin login" },
      { image: "/images/services/power-dialer/live-dashboard.webp", label: "Live dashboard" },
      { image: "/images/services/power-dialer/agent-login.webp", label: "Agent login" },
      { image: "/images/services/power-dialer/agent-portal.webp", label: "Agent portal" },
      { image: "/images/services/power-dialer/real-time-report.webp", label: "Real-time report" },
      { image: "/images/services/power-dialer/campaign-management.webp", label: "Campaign management" },
      { image: "/images/services/power-dialer/agent-webphone.webp", label: "Agent webphone" },
    ],
    "hero": "/images/kingasterisk/service-power-dialer.webp",
    "live": true
  },
  "predictive-dialer": {
    gallery: [
      { image: "/images/services/predictive-dialer/admin-dashboard.webp", label: "Admin dashboard" },
      { image: "/images/services/predictive-dialer/real-time-report.webp", label: "Real-time report" },
      { image: "/images/services/predictive-dialer/campaign-management.webp", label: "Campaign management" },
      { image: "/images/services/predictive-dialer/inbound-management.webp", label: "Inbound management" },
      { image: "/images/services/predictive-dialer/scoreboard.webp", label: "Scoreboard" },
      { image: "/images/services/predictive-dialer/report-management.webp", label: "Report management" },
      { image: "/images/services/predictive-dialer/agent-time-details.webp", label: "Agent time details" },
    ],
    "hero": "/images/kingasterisk/service-predictive-dialer.webp",
    "live": true
  },
  "preview-dialer": {
    gallery: [
      { image: "/images/services/preview-dialer/admin-dashboard.webp", label: "Admin dashboard" },
      { image: "/images/services/preview-dialer/agent-dashboard.webp", label: "Agent dashboard" },
      { image: "/images/services/preview-dialer/real-time-report.webp", label: "Real-time report" },
      { image: "/images/services/preview-dialer/campaign-configuration.webp", label: "Campaign configuration" },
      { image: "/images/services/preview-dialer/user-management.webp", label: "User management" },
      { image: "/images/services/preview-dialer/call-statistics.webp", label: "Call statistics" },
      { image: "/images/services/preview-dialer/agent-performance.webp", label: "Agent performance" },
    ],
    "hero": "/images/kingasterisk/service-preview-dialer.webp",
    "live": true
  },
  "progressive-dialer": {
    gallery: [
      { image: "/images/services/progressive-dialer/admin-login.webp", label: "Admin login" },
      { image: "/images/services/progressive-dialer/admin-dashboard.webp", label: "Admin dashboard" },
      { image: "/images/services/progressive-dialer/agent-login.webp", label: "Agent login" },
      { image: "/images/services/progressive-dialer/agent-dashboard.webp", label: "Agent dashboard" },
      { image: "/images/services/progressive-dialer/real-time-report.webp", label: "Real-time report" },
      { image: "/images/services/progressive-dialer/campaign-management.webp", label: "Campaign management" },
    ],
    "hero": "/images/kingasterisk/service-progressive-dialer.webp",
    "live": true
  },
  "voice-broadcasting-software": {
    gallery: [
      { image: "/images/services/voice-broadcasting-software/admin-login.webp", label: "Admin login" },
      { image: "/images/services/voice-broadcasting-software/broadcast-dashboard.webp", label: "Broadcast dashboard" },
      { image: "/images/services/voice-broadcasting-software/live-calls.webp", label: "Live calls" },
      { image: "/images/services/voice-broadcasting-software/campaign-records.webp", label: "Campaign records" },
      { image: "/images/services/voice-broadcasting-software/carrier-records.webp", label: "Carrier records" },
      { image: "/images/services/voice-broadcasting-software/call-detail-report.webp", label: "Call detail report" },
      { image: "/images/services/voice-broadcasting-software/monthly-call-report.webp", label: "Monthly call report" },
      { image: "/images/services/voice-broadcasting-software/update-profile.webp", label: "Update profile" },
    ],
    illustration: "/images/services/voice-broadcasting-software/voice-broadcasting.webp",
    "hero": "/images/kingasterisk/service-voice-broadcasting-software.webp"
  }
};

