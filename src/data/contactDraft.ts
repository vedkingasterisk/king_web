import { SITE_META } from "./siteData";

export interface Inquiry {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export function contactDraft({ name, email, phone, message }: Inquiry) {
  const body = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: ${phone}`,
    message ? `Message: ${message}` : "",
  ].filter(Boolean).join("\n");

  return {
    mailtoHref: `mailto:${SITE_META.email}?subject=${encodeURIComponent(`Website Inquiry from ${name || "Visitor"}`)}&body=${encodeURIComponent(body)}`,
    whatsappHref: `${SITE_META.whatsapp.href}?text=${encodeURIComponent(`Hello KingAsterisk,\n${body}`)}`,
  };
}
