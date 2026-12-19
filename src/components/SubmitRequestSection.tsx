import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Clock,
  Info,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { SITE_META } from "../data/siteData";
import { contactDraft, type Inquiry } from "../data/contactDraft";
import { MagneticButton } from "./MagneticButton";

export function SubmitRequestSection() {
  const [form, setForm] = useState<Inquiry>({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [previewReady, setPreviewReady] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      setError("Please fill in your name, email address, and phone number.");
      setPreviewReady(false);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      setPreviewReady(false);
      return;
    }
    setError(null);
    setPreviewReady(true);
  };

  const { mailtoHref, whatsappHref } = contactDraft(form);

  return (
    <section
      id="submit-request"
      className="relative overflow-hidden bg-[#061D35] py-20 text-white sm:py-28 lg:py-32"
    >
      <div className="mesh-deep-navy pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="bg-hairline-grid-dark pointer-events-none absolute inset-0 opacity-35"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Direct Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[0.2em] text-[#65B7EA] uppercase">
              <span className="h-px w-8 bg-[#FF850B]" aria-hidden="true" />
              Get In Touch
            </p>

            <h2 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.15rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
              Submit a <span className="text-[#FFB45C]">Request</span>
            </h2>

            <p className="mt-4 max-w-md text-[16.5px] leading-[1.7] text-white/75">
              We will call you in 20 mins. We answer all questions and tell about our services.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#65B7EA]/25 bg-[#65B7EA]/10 px-3.5 py-1.5 text-[12.5px] font-medium text-[#65B7EA]">
              <Clock className="h-3.5 w-3.5" />
              <span>24/7 live technical support available</span>
            </div>

            <div className="mt-9 space-y-5 border-t border-white/10 pt-8 text-[14.5px]">
              <a
                href={`mailto:${SITE_META.email}`}
                className="group flex items-start gap-3.5 text-white/80 transition-colors hover:text-white"
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#65B7EA] group-hover:border-[#65B7EA]/40">
                  <Mail className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-mono text-[10.5px] tracking-wider text-white/45 uppercase">
                    Email
                  </p>
                  <p className="mt-0.5 font-semibold">{SITE_META.email}</p>
                </div>
              </a>

              <div className="flex items-start gap-3.5 text-white/80">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#65B7EA]">
                  <Phone className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-mono text-[10.5px] tracking-wider text-white/45 uppercase">
                    Office Numbers
                  </p>
                  <div className="mt-0.5 flex flex-wrap gap-x-4 gap-y-1 font-semibold">
                    {SITE_META.phones.map((p) => (
                      <a key={p.href} href={p.href} className="hover:text-[#65B7EA] transition-colors">
                        {p.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <a
                href={SITE_META.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-3.5 text-white/80 transition-colors hover:text-white"
              >
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#FF850B] group-hover:border-[#FF850B]/40">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-mono text-[10.5px] tracking-wider text-white/45 uppercase">
                    WhatsApp Number
                  </p>
                  <p className="mt-0.5 font-semibold">{SITE_META.whatsapp.label}</p>
                </div>
              </a>

              <div className="flex items-start gap-3.5 text-white/75">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#65B7EA]">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-mono text-[10.5px] tracking-wider text-white/45 uppercase">
                    Address
                  </p>
                  <p className="mt-0.5 leading-relaxed">{SITE_META.address}</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Form Card (Frontend Preview — No Simulated Backend Submission) */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="lg:col-span-7"
          >
            <div className="rounded-3xl border border-white/12 bg-[#041426]/90 p-7 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:p-10">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                <p className="text-[15px] font-semibold text-white">Request a Callback</p>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFB45C]/30 bg-[#FF850B]/10 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-[#FFB45C] uppercase">
                  <Info className="h-3 w-3" />
                  Frontend Preview Form
                </span>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="req-name"
                      className="mb-2 block text-[13px] font-semibold text-white/85"
                    >
                      Name <span className="text-[#FF850B]">*</span>
                    </label>
                    <input
                      id="req-name"
                      name="name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => {
                        setForm({ ...form, name: e.target.value });
                        if (previewReady) setPreviewReady(false);
                      }}
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-white/14 bg-[#061D35] px-4 py-3 text-[14.5px] text-white placeholder:text-white/35 transition-colors focus:border-[#65B7EA] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="req-email"
                      className="mb-2 block text-[13px] font-semibold text-white/85"
                    >
                      Email <span className="text-[#FF850B]">*</span>
                    </label>
                    <input
                      id="req-email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => {
                        setForm({ ...form, email: e.target.value });
                        if (previewReady) setPreviewReady(false);
                      }}
                      placeholder="you@company.com"
                      className="w-full rounded-xl border border-white/14 bg-[#061D35] px-4 py-3 text-[14.5px] text-white placeholder:text-white/35 transition-colors focus:border-[#65B7EA] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="req-phone"
                    className="mb-2 block text-[13px] font-semibold text-white/85"
                  >
                    Phone <span className="text-[#FF850B]">*</span>
                  </label>
                  <input
                    id="req-phone"
                    name="phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => {
                      setForm({ ...form, phone: e.target.value });
                      if (previewReady) setPreviewReady(false);
                    }}
                    placeholder="+1 (555) 000-0000"
                    className="w-full rounded-xl border border-white/14 bg-[#061D35] px-4 py-3 text-[14.5px] text-white placeholder:text-white/35 transition-colors focus:border-[#65B7EA] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="req-message"
                    className="mb-2 block text-[13px] font-semibold text-white/85"
                  >
                    Comment or Message
                  </label>
                  <textarea
                    id="req-message"
                    name="message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => {
                      setForm({ ...form, message: e.target.value });
                      if (previewReady) setPreviewReady(false);
                    }}
                    placeholder="Tell us about your contact center, VICIdial, Asterisk, or CRM requirements..."
                    className="w-full resize-y rounded-xl border border-white/14 bg-[#061D35] px-4 py-3 text-[14.5px] text-white placeholder:text-white/35 transition-colors focus:border-[#65B7EA] focus:outline-none"
                  />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-[13px] font-medium text-rose-200"
                  >
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <MagneticButton strength={0.18}>
                    <button
                      type="submit"
                      className="btn-orange inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-[15px] font-semibold"
                    >
                      <Send className="h-4 w-4" />
                      <span>Prepare Inquiry</span>
                    </button>
                  </MagneticButton>
                  <a
                    href={SITE_META.contactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[13px] font-medium text-white/65 transition-colors hover:text-[#65B7EA]"
                  >
                    <span>Or use official contact page</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>

                <p className="text-[12px] leading-relaxed text-white/45">
                  Note: This is a frontend-only redesign preview with no backend server connected.
                  Submitting validates your details and prepares direct links to send via email,
                  WhatsApp, or the official KingAsterisk contact page—nothing is stored or sent
                  automatically.
                </p>
              </form>

              {/* Honest Frontend-Preview Dispatch Options */}
              {previewReady && (
                <div
                  role="status"
                  className="mt-6 rounded-2xl border border-[#65B7EA]/35 bg-[#061D35] p-5"
                >
                  <div className="flex items-start gap-3">
                    <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#65B7EA]" />
                    <div className="flex-1">
                      <p className="text-[14.5px] font-bold text-white">
                        Ready to send — Not submitted yet (Frontend Preview)
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed text-white/70">
                        Because this page does not connect to a backend form handler, choose an
                        official channel below to send your pre-filled message directly to
                        KingAsterisk Technologies:
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <a
                          href={mailtoHref}
                          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[13px] font-semibold text-[#041426] transition-colors hover:bg-[#EAF5FC]"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#103E70]" />
                          <span>Send via Email</span>
                        </a>
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-xl border border-[#FF850B]/40 bg-[#FF850B]/15 px-4 py-2.5 text-[13px] font-semibold text-[#FFB45C] transition-colors hover:bg-[#FF850B] hover:text-white"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Continue on WhatsApp</span>
                        </a>
                        <a
                          href={SITE_META.contactUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-[13px] font-semibold text-white/85 hover:bg-white/10"
                        >
                          <span>Official Contact Page</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
