import type { ServiceSlug } from "./serviceRoutes";

interface ServiceMedia {
  hero: string;
  gallery?: { image: string; label: string }[];
  video?: { id: string; start?: number };
  live?: boolean;
}

export const serviceMedia: Record<ServiceSlug | "index", ServiceMedia> = {
  "asterisk-development": {
    "hero": "/images/kingasterisk/service-asterisk-development.webp"
  },
  "auto-dialer": {
    "hero": "/images/kingasterisk/service-auto-dialer.webp",
    "live": true
  },
  "avatar-dialer": {
    "hero": "/images/kingasterisk/service-avatar-dialer.webp",
    "video": {
      "id": "obSopgZJoU4"
    },
    "live": true
  },
  "call-center-dialer": {
    "hero": "/images/kingasterisk/service-call-center-dialer.webp",
    "gallery": [
      {
        "image": "/images/kingasterisk/service-call-center-dialer-screen-1.webp",
        "label": "Admin dashboard"
      },
      {
        "image": "/images/kingasterisk/service-call-center-dialer-screen-2.webp",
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
        "label": "Alternate admin theme"
      },
      {
        "image": "/images/kingasterisk/service-call-center-dialer-screen-6.webp",
        "label": "Agent dashboard"
      },
      {
        "image": "/images/kingasterisk/service-call-center-dialer-screen-7.webp",
        "label": "Reporting theme"
      },
      {
        "image": "/images/kingasterisk/service-call-center-dialer-screen-8.webp",
        "label": "Agent portal"
      }
    ],
    "live": true
  },
  "cluster-dialer-setup": {
    "hero": "/images/kingasterisk/service-cluster-dialer-setup.webp",
    "live": true
  },
  "crm-dialer": {
    "hero": "/images/kingasterisk/service-crm-dialer.webp",
    "gallery": [
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-1.webp",
        "label": "CRM workspace"
      },
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-2.webp",
        "label": "Dialer view"
      },
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-3.webp",
        "label": "Calling screen"
      },
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-4.webp",
        "label": "Reports"
      },
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-5.webp",
        "label": "CRM summary"
      },
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-6.webp",
        "label": "Leads"
      },
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-7.webp",
        "label": "Email templates"
      },
      {
        "image": "/images/kingasterisk/service-crm-dialer-screen-8.webp",
        "label": "CRM dialer layout"
      }
    ],
    "video": {
      "id": "vviawCWKmGg"
    },
    "live": true
  },
  "custom-vicidial": {
    "hero": "/images/kingasterisk/service-custom-vicidial.webp",
    "gallery": [
      {
        "image": "/images/kingasterisk/service-custom-vicidial-screen-1.webp",
        "label": "Admin interface"
      },
      {
        "image": "/images/kingasterisk/service-custom-vicidial-screen-2.webp",
        "label": "Agent interface"
      },
      {
        "image": "/images/kingasterisk/service-custom-vicidial-screen-3.webp",
        "label": "Admin login"
      },
      {
        "image": "/images/kingasterisk/service-custom-vicidial-screen-4.webp",
        "label": "Agent login"
      },
      {
        "image": "/images/kingasterisk/service-custom-vicidial-screen-5.webp",
        "label": "Real-time reports"
      },
      {
        "image": "/images/kingasterisk/service-custom-vicidial-screen-6.webp",
        "label": "Campaign management"
      }
    ],
    "video": {
      "id": "9RpUZuk6NSI"
    },
    "live": true
  },
  "index": {
    "hero": "/images/kingasterisk/service-index.webp"
  },
  "ivr-solution": {
    "hero": "/images/kingasterisk/service-ivr-solution.webp"
  },
  "multi-language-dialer": {
    "hero": "/images/kingasterisk/service-multi-language-dialer.webp",
    "video": {
      "id": "uaRRpnXRhl8",
      "start": 15
    },
    "live": true
  },
  "pbx-solution": {
    "hero": "/images/kingasterisk/service-pbx-solution.webp",
    "video": {
      "id": "A0V4qdoQcDc"
    }
  },
  "power-dialer": {
    "hero": "/images/kingasterisk/service-power-dialer.webp",
    "live": true
  },
  "predictive-dialer": {
    "hero": "/images/kingasterisk/service-predictive-dialer.webp",
    "live": true
  },
  "preview-dialer": {
    "hero": "/images/kingasterisk/service-preview-dialer.webp",
    "live": true
  },
  "progressive-dialer": {
    "hero": "/images/kingasterisk/service-progressive-dialer.webp",
    "live": true
  },
  "voice-broadcasting-software": {
    "hero": "/images/kingasterisk/service-voice-broadcasting-software.webp"
  }
};

