import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Delete,
  Globe,
  Mic,
  MicOff,
  Pause,
  Phone,
  PhoneForwarded,
  PhoneOff,
  Play,
} from "lucide-react";
import { SITE_META, WEBPHONE_FEATURES, WEBPHONE_GALLERY } from "../data/siteData";

const DIAL_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
const DISPOSITIONS = ["Answered", "Callback", "Voicemail", "Not Interested", "DNC"];

function InteractiveWebphoneWidget() {
  const [digits, setDigits] = useState("+1 786 555 0140");
  const [callState, setCallState] = useState<"idle" | "active" | "disposition">("idle");
  const [muted, setMuted] = useState(false);
  const [onHold, setOnHold] = useState(false);
  const [selectedDispo, setSelectedDispo] = useState<string | null>(null);

  const pressKey = (k: string) => {
    if (callState !== "idle") return;
    setDigits((prev) => (prev.length >= 18 ? prev : prev + k));
  };

  const backspace = () => {
    if (callState !== "idle") return;
    setDigits((prev) => prev.slice(0, -1));
  };

  return (
    <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-3xl border border-white/15 bg-[#041426] p-4 text-white shadow-[0_28px_60px_-20px_rgba(4,20,38,0.65)]">
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-1.5">
          <Globe className="h-3.5 w-3.5 text-[#65B7EA]" />
          <span className="font-mono text-[10px] font-semibold tracking-wider text-white/80 uppercase">
            Webphone
          </span>
        </div>
        <span className="rounded-full bg-[#65B7EA]/15 px-2 py-0.5 font-mono text-[9.5px] text-[#65B7EA]">
          UI Preview
        </span>
      </div>

      {/* Screen */}
      <div className="mt-3 rounded-2xl border border-white/[0.08] bg-[#061D35] px-3.5 py-4 text-center">
        {callState === "idle" && (
          <>
            <p className="font-mono text-[9.5px] tracking-widest text-white/45 uppercase">
              Ready · Browser Client
            </p>
            <div className="mt-2 flex items-center justify-center gap-2">
              <p className="min-h-[26px] truncate font-mono text-[17px] font-semibold text-white tabular-nums">
                {digits || "Enter number"}
              </p>
              {digits && (
                <button
                  type="button"
                  onClick={backspace}
                  aria-label="Delete digit"
                  className="text-white/45 hover:text-white"
                >
                  <Delete className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </>
        )}

        {callState === "active" && (
          <div className="py-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF850B]/20 px-2.5 py-0.5 text-[10px] font-semibold text-[#FFB45C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF850B]" />
              {onHold ? "Held (Preview)" : "Connected (Preview)"}
            </span>
            <p className="mt-2 font-mono text-[15px] font-semibold tabular-nums">
              {digits || "Sample Line"}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[#65B7EA]">No live audio placed</p>
          </div>
        )}

        {callState === "disposition" && (
          <div className="py-1 text-left">
            <p className="font-mono text-[10px] tracking-wider text-[#65B7EA] uppercase">
              Select Disposition
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {DISPOSITIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDispo(d)}
                  className={`rounded-md px-2 py-1 text-[10.5px] font-medium transition-colors ${
                    selectedDispo === d
                      ? "bg-[#FF850B] text-white"
                      : "bg-white/[0.06] text-white/75 hover:bg-white/12"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Dialpad or Active Controls */}
      {callState === "idle" && (
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {DIAL_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => pressKey(key)}
              className="rounded-xl border border-white/[0.07] bg-[#061D35]/90 py-2 font-mono text-[14px] font-semibold text-white/90 transition-colors hover:border-[#65B7EA]/40 hover:bg-[#103E70]/60 active:scale-95"
            >
              {key}
            </button>
          ))}
        </div>
      )}

      {callState === "active" && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className={`flex flex-col items-center gap-1 rounded-xl border py-3 text-[10.5px] font-medium ${
              muted
                ? "border-[#FF850B] bg-[#FF850B]/20 text-[#FFB45C]"
                : "border-white/10 bg-[#061D35] text-white/80"
            }`}
          >
            {muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            <span>{muted ? "Unmute" : "Mute"}</span>
          </button>
          <button
            type="button"
            onClick={() => setOnHold((h) => !h)}
            className={`flex flex-col items-center gap-1 rounded-xl border py-3 text-[10.5px] font-medium ${
              onHold
                ? "border-[#65B7EA] bg-[#65B7EA]/20 text-[#65B7EA]"
                : "border-white/10 bg-[#061D35] text-white/80"
            }`}
          >
            {onHold ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            <span>{onHold ? "Resume" : "Hold"}</span>
          </button>
          <button
            type="button"
            className="flex flex-col items-center gap-1 rounded-xl border border-white/10 bg-[#061D35] py-3 text-[10.5px] font-medium text-white/80 hover:bg-white/[0.08]"
          >
            <PhoneForwarded className="h-4 w-4" />
            <span>Transfer</span>
          </button>
        </div>
      )}

      {/* Primary Action */}
      <div className="mt-3">
        {callState === "idle" && (
          <button
            type="button"
            onClick={() => {
              setMuted(false);
              setOnHold(false);
              setSelectedDispo(null);
              setCallState("active");
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF850B] py-2.5 text-[13px] font-semibold text-white transition-all hover:brightness-110"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>Preview Call</span>
          </button>
        )}
        {callState === "active" && (
          <button
            type="button"
            onClick={() => setCallState("disposition")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-2.5 text-[13px] font-semibold text-white transition-all hover:bg-rose-500"
          >
            <PhoneOff className="h-3.5 w-3.5" />
            <span>End &amp; Dispose</span>
          </button>
        )}
        {callState === "disposition" && (
          <button
            type="button"
            onClick={() => setCallState("idle")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#103E70] py-2.5 text-[13px] font-semibold text-white transition-all hover:bg-[#185291]"
          >
            <span>Done {selectedDispo ? `(${selectedDispo})` : ""}</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function WebphoneSection() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const [mode, setMode] = useState<"interactive" | "gallery">("interactive");

  const currentSlide = WEBPHONE_GALLERY[slideIdx];
  const prevSlide = () =>
    setSlideIdx((i) => (i - 1 + WEBPHONE_GALLERY.length) % WEBPHONE_GALLERY.length);
  const nextSlide = () => setSlideIdx((i) => (i + 1) % WEBPHONE_GALLERY.length);

  return (
    <section
      id="webphone"
      className="relative overflow-hidden bg-[#EAF5FC] py-20 text-[#14263B] sm:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Stage: Interactive Webphone + 8-Slide Interface Carousel */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-7"
          >
            <div className="overflow-hidden rounded-3xl border border-[#14263B]/10 bg-white p-5 shadow-[0_28px_65px_-30px_rgba(4,20,38,0.2)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#14263B]/10 pb-4">
                <div>
                  <p className="font-mono text-[10.5px] font-semibold tracking-[0.18em] text-[#103E70] uppercase">
                    WebRTC Browser Client
                  </p>
                  <p className="text-[13px] font-medium text-[#64748B]">
                    {mode === "interactive"
                      ? "Try the interactive webphone controls"
                      : `${currentSlide.label} (${slideIdx + 1} / ${WEBPHONE_GALLERY.length})`}
                  </p>
                </div>

                <div className="inline-flex rounded-xl border border-[#14263B]/10 bg-[#F8FAFC] p-1 text-[12px]">
                  <button data-guide-id={mode !== "interactive" ? "webphone" : undefined}
                    type="button"
                    onClick={() => setMode("interactive")}
                    className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                      mode === "interactive"
                        ? "bg-[#041426] text-white"
                        : "text-[#64748B] hover:text-[#041426]"
                    }`}
                  >
                    Try UI Preview
                  </button>
                  <button data-guide-id={mode !== "gallery" ? "webphone" : undefined}
                    type="button"
                    onClick={() => setMode("gallery")}
                    className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                      mode === "gallery"
                        ? "bg-[#041426] text-white"
                        : "text-[#64748B] hover:text-[#041426]"
                    }`}
                  >
                    8 Screen Gallery
                  </button>
                </div>
              </div>

              <div className="mt-6">
                <AnimatePresence mode="wait">
                  {mode === "interactive" ? (
                    <motion.div
                      key="interactive-mode"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.25 }}
                      className="grid grid-cols-1 items-center gap-6 sm:grid-cols-12"
                    >
                      <div className="sm:col-span-6">
                        <InteractiveWebphoneWidget />
                      </div>
                      <div className="space-y-3 sm:col-span-6">
                        <div className="rounded-2xl border border-[#14263B]/8 bg-[#F8FAFC] p-4">
                          <p className="font-mono text-[10px] font-semibold tracking-wider text-[#103E70] uppercase">
                            Zero Desktop Softphone
                          </p>
                          <p className="mt-1 text-[14px] font-bold text-[#041426]">
                            Runs inside Chrome or Firefox
                          </p>
                          <p className="mt-1 text-[12.5px] leading-relaxed text-[#64748B]">
                            Agents open the VICIdial web client in their browser with one-click call
                            handling directly integrated.
                          </p>
                        </div>
                        <div className="rounded-2xl border border-[#14263B]/8 bg-[#F8FAFC] p-4">
                          <p className="font-mono text-[10px] font-semibold tracking-wider text-[#FF850B] uppercase">
                            Frontend Preview Notice
                          </p>
                          <p className="mt-1 text-[12.5px] leading-relaxed text-[#64748B]">
                            This widget demonstrates the interface controls locally. No real call or
                            SIP session is initiated here.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={`gallery-${currentSlide.id}`}
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.26 }}
                    >
                      <div className="relative overflow-hidden rounded-2xl border border-[#14263B]/10 bg-[#041426]">
                        {failedImages[currentSlide.id] ? (
                          <div className="flex aspect-[16/9] flex-col items-center justify-center p-6 text-center text-white">
                            <Globe className="h-8 w-8 text-[#65B7EA]" />
                            <p className="mt-3 text-[15px] font-bold">{currentSlide.label}</p>
                            <p className="mt-1 max-w-sm text-[12.5px] text-white/60">
                              External preview image is unavailable right now. View live screens on{" "}
                              demo.kingasterisk.com.
                            </p>
                          </div>
                        ) : (
                          <img
                            src={currentSlide.url}
                            alt={currentSlide.label}
                            loading="lazy"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [currentSlide.id]: true }))
                            }
                            className="aspect-[16/9] w-full object-contain bg-[#061D35]"
                          />
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {WEBPHONE_GALLERY.map((item, idx) => (
                            <button
                              key={item.id}
                              type="button"
                              aria-label={`View ${item.label}`}
                              onClick={() => setSlideIdx(idx)}
                              className={`h-2 rounded-full transition-all ${
                                idx === slideIdx
                                  ? "w-7 bg-[#FF850B]"
                                  : "w-2 bg-[#14263B]/20 hover:bg-[#103E70]/50"
                              }`}
                            />
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={prevSlide}
                            aria-label="Previous webphone screen"
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#14263B]/12 bg-[#F8FAFC] text-[#041426] hover:bg-[#EAF5FC]"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={nextSlide}
                            aria-label="Next webphone screen"
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#14263B]/12 bg-[#F8FAFC] text-[#041426] hover:bg-[#EAF5FC]"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Exact Heading, Copy & 6 Features */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <p className="inline-flex items-center gap-2 font-mono text-[12px] font-semibold tracking-[0.2em] text-[#103E70] uppercase">
              <span className="h-px w-8 bg-[#FF850B]" aria-hidden="true" />
              Browser Calling
            </p>

            <h2 className="mt-4 font-display text-[clamp(2rem,3.5vw,3rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#041426]">
              VICIdial Webphone for Easy Browser-Based Calling
            </h2>

            <p className="mt-4 text-[16px] leading-[1.72] text-[#64748B]">
              Make and manage calls directly from the browser with a simple, agent-friendly VICIdial
              webphone.
            </p>

            <ul className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {WEBPHONE_FEATURES.map((feat) => (
                <li
                  key={feat}
                  className="flex items-center gap-3 rounded-xl border border-[#14263B]/8 bg-white px-4 py-3 text-[14px] font-semibold text-[#041426] shadow-xs"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF850B]" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <a
                href={SITE_META.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-orange inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-[14.5px] font-semibold"
              >
                <span>Test in Live Demo</span>
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
