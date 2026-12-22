import type { ServiceSlug } from "./serviceRoutes";

export type Screen = { image: string; label: string; original?: string; lang?: string };

interface ServiceMedia {
  hero: string;
  gallery?: Screen[];
  illustrations: Screen[];
  video?: { id: string; start?: number };
  live?: boolean;
}

export const serviceMedia: Record<ServiceSlug | "index", ServiceMedia> = {
  "asterisk-development": {
    illustrations: [
      { image: "/images/services/asterisk-development-custom-telephony-services.png", label: "Custom telephony services" },
    ],
    "hero": "/images/kingasterisk/service-asterisk-development.webp"
  },
  "auto-dialer": {
    illustrations: [
      { image: "/images/services/auto-dialer-call-distribution.png", label: "Call distribution" },
      { image: "/images/services/auto-dialer-reporting-dashboard.png", label: "Reporting dashboard" },
      { image: "/images/services/auto-dialer-call-recording.png", label: "Call recording" },
      { image: "/images/services/auto-dialer-predictive-campaigns.png", label: "Predictive campaigns" },
      { image: "/images/services/auto-dialer-local-calling.png", label: "Local calling" },
      { image: "/images/services/auto-dialer-crm-dashboard.png", label: "CRM dashboard" },
      { image: "/images/services/auto-dialer-voice-broadcasting.png", label: "Voice broadcasting" },
      { image: "/images/services/auto-dialer-live-analytics.png", label: "Live analytics" },
      { image: "/images/services/auto-dialer-machine-detection.png", label: "Machine detection" },
      { image: "/images/services/auto-dialer-conference-controls.png", label: "Conference controls" },
    ],
    "hero": "/images/kingasterisk/service-auto-dialer.webp",
    "live": true
  },
  "avatar-dialer": {
    illustrations: [
      { image: "/images/services/avatar-dialer-automatic-dialing.png", label: "Automatic dialing" },
      { image: "/images/services/avatar-dialer-pacing.png", label: "Pacing" },
      { image: "/images/services/avatar-dialer-lead-priority.png", label: "Lead priority" },
      { image: "/images/services/avatar-dialer-crm-integration.png", label: "CRM integration" },
      { image: "/images/services/avatar-dialer-reporting.png", label: "Reporting" },
      { image: "/images/services/avatar-dialer-campaign-safeguards.png", label: "Campaign safeguards" },
      { image: "/images/services/avatar-dialer-agent-console.png", label: "Agent console" },
      { image: "/images/services/avatar-dialer-industry-examples.png", label: "Industry examples" },
    ],
    "hero": "/images/kingasterisk/service-avatar-dialer.webp",
    "video": {
      "id": "obSopgZJoU4"
    },
    "live": true
  },
  "call-center-dialer": {
    illustrations: [
      { image: "/images/services/call-center-dialer-contact-center-automation.png", label: "Contact center automation" },
      { image: "/images/services/call-center-dialer-dialer-features.png", label: "Dialer features" },
    ],
    "hero": "/images/kingasterisk/service-call-center-dialer.webp",
    "gallery": [
      {
        "image": "/images/kingasterisk/service-call-center-dialer-screen-1.webp",
        "original": "/images/services/call-center-dialer-full-1.png",
        "label": "Admin dashboard"
      },
      {
        "image": "/images/kingasterisk/service-call-center-dialer-screen-2.webp",
        "original": "/images/services/call-center-dialer-full-2.png",
        "label": "Agent live call"
      },
      {
        "image": "/images/kingasterisk/service-call-center-dialer-screen-3.webp",
        "label": "Administrator workspace"
      },
      {
        "image": "/images/kingasterisk/service-call-center-dialer-screen-4.webp",
        "label": "Agent workspace"
      },
      {
        "image": "/images/kingasterisk/service-call-center-dialer-screen-5.webp",
        "original": "/images/services/call-center-dialer-full-5.png",
        "label": "Alternate admin theme"
      },
      {
        "image": "/images/kingasterisk/service-call-center-dialer-screen-6.webp",
        "original": "/images/services/call-center-dialer-full-6.png",
        "label": "Agent dashboard"
      },
      {
        "image": "/images/kingasterisk/service-call-center-dialer-screen-7.webp",
        "original": "/images/services/call-center-dialer-full-7.png",
        "label": "Reporting theme"
      },
      {
        "image": "/images/kingasterisk/service-call-center-dialer-screen-8.webp",
        "original": "/images/services/call-center-dialer-full-8.png",
        "label": "Agent portal"
      }
    ],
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
    illustrations: [
      { image: "/images/services/cluster-dialer-setup-scalability.png", label: "Scalability" },
      { image: "/images/services/cluster-dialer-setup-availability.png", label: "Availability" },
      { image: "/images/services/cluster-dialer-setup-load-balancing.png", label: "Load balancing" },
      { image: "/images/services/cluster-dialer-setup-central-management.png", label: "Central management" },
      { image: "/images/services/cluster-dialer-setup-disaster-recovery.png", label: "Disaster recovery" },
      { image: "/images/services/cluster-dialer-setup-agent-productivity.png", label: "Agent productivity" },
      { image: "/images/services/cluster-dialer-setup-cluster-architecture.png", label: "Cluster architecture" },
    ],
    "hero": "/images/kingasterisk/service-cluster-dialer-setup.webp",
    "live": true
  },
  "crm-dialer": {
    illustrations: [
      { image: "/images/services/crm-dialer-click-to-call.png", label: "Click to call" },
      { image: "/images/services/crm-dialer-automatic-dialing.png", label: "Automatic dialing" },
      { image: "/images/services/crm-dialer-call-information.png", label: "Call information" },
      { image: "/images/services/crm-dialer-recording.png", label: "Recording" },
      { image: "/images/services/crm-dialer-call-analysis.png", label: "Call analysis" },
      { image: "/images/services/crm-dialer-screen-pop.png", label: "Screen pop" },
      { image: "/images/services/crm-dialer-efficiency-tips.png", label: "Efficiency tips" },
      { image: "/images/services/crm-dialer-troubleshooting.png", label: "Troubleshooting" },
      { image: "/images/services/crm-dialer-industries.png", label: "Industries" },
    ],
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
    illustrations: [
      { image: "/images/services/custom-vicidial-supervisor-dashboard.png", label: "Supervisor dashboard" },
      { image: "/images/services/custom-vicidial-dashboard-overview.png", label: "Dashboard overview" },
      { image: "/images/services/custom-vicidial-real-time-report.png", label: "Real-time report" },
      { image: "/images/services/custom-vicidial-agent-controls.png", label: "Agent controls" },
      { image: "/images/services/custom-vicidial-agent-sign-in.png", label: "Agent sign-in" },
      { image: "/images/services/custom-vicidial-portal-selection.png", label: "Portal selection" },
      { image: "/images/services/custom-vicidial-add-a-user.png", label: "Add a user" },
      { image: "/images/services/custom-vicidial-edit-user-menus.png", label: "Edit user menus" },
      { image: "/images/services/custom-vicidial-login-page.png", label: "Login page" },
      { image: "/images/services/custom-vicidial-campaign-summary.png", label: "Campaign summary" },
      { image: "/images/services/custom-vicidial-whiteboard-report.png", label: "Whiteboard report" },
    ],
    "hero": "/images/kingasterisk/service-custom-vicidial.webp",
    "gallery": [
      {
        "image": "/images/kingasterisk/service-custom-vicidial-screen-1.webp",
        "original": "/images/services/custom-vicidial-full-1.png",
        "label": "Admin interface"
      },
      {
        "image": "/images/kingasterisk/service-custom-vicidial-screen-2.webp",
        "original": "/images/services/custom-vicidial-full-2.png",
        "label": "Agent interface"
      },
      {
        "image": "/images/kingasterisk/service-custom-vicidial-screen-3.webp",
        "original": "/images/services/custom-vicidial-full-3.png",
        "label": "Admin login"
      },
      {
        "image": "/images/kingasterisk/service-custom-vicidial-screen-4.webp",
        "original": "/images/services/custom-vicidial-full-4.png",
        "label": "Agent login"
      },
      {
        "image": "/images/kingasterisk/service-custom-vicidial-screen-5.webp",
        "original": "/images/services/custom-vicidial-full-5.png",
        "label": "Real-time reports"
      },
      {
        "image": "/images/kingasterisk/service-custom-vicidial-screen-6.webp",
        "original": "/images/services/custom-vicidial-full-6.png",
        "label": "Campaign management"
      }
    ],
    "video": {
      "id": "9RpUZuk6NSI"
    },
    "live": true
  },
  "index": {
    illustrations: [
      { image: "/images/services/index-contact-center-team.png", label: "Contact center team" },
      { image: "/images/services/index-business-phone-system.png", label: "Business phone system" },
      { image: "/images/services/index-voice-broadcasting.png", label: "Voice broadcasting" },
    ],
    "hero": "/images/kingasterisk/service-index.webp"
  },
  "ivr-solution": {
    illustrations: [
      { image: "/images/services/ivr-solution-call-routing.png", label: "Call routing" },
      { image: "/images/services/ivr-solution-voice-menus.png", label: "Voice menus" },
      { image: "/images/services/ivr-solution-self-service.png", label: "Self-service" },
      { image: "/images/services/ivr-solution-queue-management.png", label: "Queue management" },
      { image: "/images/services/ivr-solution-messages.png", label: "Messages" },
      { image: "/images/services/ivr-solution-reporting.png", label: "Reporting" },
      { image: "/images/services/ivr-solution-crm-integration.png", label: "CRM integration" },
      { image: "/images/services/ivr-solution-call-flow.png", label: "Call flow" },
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
    illustrations: [
      { image: "/images/services/multi-language-dialer-language-detection.png", label: "Language detection" },
      { image: "/images/services/multi-language-dialer-multilingual-ivr.png", label: "Multilingual IVR" },
      { image: "/images/services/multi-language-dialer-routing.png", label: "Routing" },
      { image: "/images/services/multi-language-dialer-agent-support.png", label: "Agent support" },
      { image: "/images/services/multi-language-dialer-interpretation.png", label: "Interpretation" },
      { image: "/images/services/multi-language-dialer-reporting.png", label: "Reporting" },
      { image: "/images/services/multi-language-dialer-sectors.png", label: "Sectors" },
    ],
    "hero": "/images/kingasterisk/service-multi-language-dialer.webp",
    "video": {
      "id": "uaRRpnXRhl8",
      "start": 15
    },
    "live": true
  },
  "pbx-solution": {
    illustrations: [
      { image: "/images/services/pbx-solution-auto-attendant.png", label: "Auto-attendant" },
      { image: "/images/services/pbx-solution-forwarding.png", label: "Forwarding" },
      { image: "/images/services/pbx-solution-voicemail-to-email.png", label: "Voicemail to email" },
      { image: "/images/services/pbx-solution-pbx-workflow.png", label: "PBX workflow" },
    ],
    "hero": "/images/kingasterisk/service-pbx-solution.webp",
    "video": {
      "id": "A0V4qdoQcDc"
    }
  },
  "power-dialer": {
    illustrations: [
      { image: "/images/services/power-dialer-sales-dashboard.png", label: "Sales dashboard" },
      { image: "/images/services/power-dialer-priority-queue.png", label: "Priority queue" },
      { image: "/images/services/auto-dialer-crm-dashboard.png", label: "CRM integration" },
      { image: "/images/services/auto-dialer-live-analytics.png", label: "Reporting" },
      { image: "/images/services/power-dialer-scaling-the-campaign.png", label: "Scaling the campaign" },
      { image: "/images/services/power-dialer-lead-ranking.png", label: "Lead ranking" },
      { image: "/images/services/power-dialer-language-support.png", label: "Language support" },
      { image: "/images/services/auto-dialer-predictive-campaigns.png", label: "Call management" },
      { image: "/images/services/power-dialer-click-to-dial.png", label: "Click to dial" },
      { image: "/images/services/power-dialer-campaign-controls.png", label: "Campaign controls" },
    ],
    "hero": "/images/kingasterisk/service-power-dialer.webp",
    "live": true
  },
  "predictive-dialer": {
    illustrations: [
      { image: "/images/services/predictive-dialer-campaign-dashboard.png", label: "Campaign dashboard" },
      { image: "/images/services/predictive-dialer-automatic-dialing.png", label: "Automatic dialing" },
      { image: "/images/services/predictive-dialer-call-forwarding.png", label: "Call forwarding" },
      { image: "/images/services/predictive-dialer-abandonment-controls.png", label: "Abandonment controls" },
      { image: "/images/services/predictive-dialer-customer-records.png", label: "Customer records" },
      { image: "/images/services/predictive-dialer-call-review.png", label: "Call review" },
      { image: "/images/services/predictive-dialer-voicemail-recognition.png", label: "Voicemail recognition" },
      { image: "/images/services/predictive-dialer-call-routing.png", label: "Call routing" },
      { image: "/images/services/predictive-dialer-pacing.png", label: "Pacing" },
    ],
    "hero": "/images/kingasterisk/service-predictive-dialer.webp",
    "live": true
  },
  "preview-dialer": {
    illustrations: [
      { image: "/images/services/preview-dialer-campaign-dashboard.png", label: "Campaign dashboard" },
      { image: "/images/services/preview-dialer-contact-information.png", label: "Contact information" },
      { image: "/images/services/preview-dialer-call-scripts.png", label: "Call scripts" },
      { image: "/images/services/preview-dialer-activity-log.png", label: "Activity log" },
      { image: "/images/services/preview-dialer-scheduling.png", label: "Scheduling" },
      { image: "/images/services/preview-dialer-crm-view.png", label: "CRM view" },
      { image: "/images/services/preview-dialer-live-analytics.png", label: "Live analytics" },
      { image: "/images/services/preview-dialer-adherence.png", label: "Adherence" },
      { image: "/images/services/preview-dialer-supervision.png", label: "Supervision" },
    ],
    "hero": "/images/kingasterisk/service-preview-dialer.webp",
    "live": true
  },
  "progressive-dialer": {
    illustrations: [
      { image: "/images/services/progressive-dialer-call-list.png", label: "Call list" },
      { image: "/images/services/progressive-dialer-automatic-dialing.png", label: "Automatic dialing" },
      { image: "/images/services/progressive-dialer-agent-availability.png", label: "Agent availability" },
      { image: "/images/services/predictive-dialer-voicemail-recognition.png", label: "Voicemail" },
      { image: "/images/services/progressive-dialer-time-zones.png", label: "Time zones" },
      { image: "/images/services/progressive-dialer-crm-workspace.png", label: "CRM workspace" },
      { image: "/images/services/progressive-dialer-recording.png", label: "Recording" },
      { image: "/images/services/progressive-dialer-custom-scripts.png", label: "Custom scripts" },
      { image: "/images/services/progressive-dialer-live-transfers.png", label: "Live transfers" },
    ],
    "hero": "/images/kingasterisk/service-progressive-dialer.webp",
    "live": true
  },
  "voice-broadcasting-software": {
    gallery: [
      { image: "/images/services/voice-broadcasting-software-1.jpg", label: "Broadcast dashboard" },
      { image: "/images/services/voice-broadcasting-software-2.jpg", label: "Carrier record" },
      { image: "/images/services/voice-broadcasting-software-3.jpg", label: "Call detail report" },
      { image: "/images/services/voice-broadcasting-software-4.jpg", label: "Live calls" },
      { image: "/images/services/voice-broadcasting-software-5.jpg", label: "Update profile" },
      { image: "/images/services/voice-broadcasting-software-6.jpg", label: "Campaign activity" },
    ],
    illustrations: [
      { image: "/images/services/voice-broadcasting-software-broadcast-workflow.png", label: "Broadcast workflow" },
      { image: "/images/services/voice-broadcasting-software-engagement.png", label: "Engagement" },
      { image: "/images/services/voice-broadcasting-software-outreach.png", label: "Outreach" },
      { image: "/images/services/voice-broadcasting-software-scale.png", label: "Scale" },
      { image: "/images/services/voice-broadcasting-software-notifications.png", label: "Notifications" },
    ],
    "hero": "/images/kingasterisk/service-voice-broadcasting-software.webp"
  }
};

