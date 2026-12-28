import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, MessageCircle } from "lucide-react";
import { SITE_META } from "../data/siteData";

export function FloatingActions() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 560);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div data-guide-avoid="" className="fixed right-4 bottom-5 z-40 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {showTop && (
          <motion.a
            href="#top"
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            aria-label="Scroll back to top"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#041426]/90 text-white shadow-xl backdrop-blur-md transition-colors hover:border-[#65B7EA]/60 hover:bg-[#103E70]"
          >
            <ArrowUp className="h-4 w-4" />
          </motion.a>
        )}
      </AnimatePresence>

      <a
        href={SITE_META.whatsapp.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with KingAsterisk on WhatsApp"
        className="group inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#041426]/95 px-4 py-3 text-[13px] font-semibold text-white shadow-[0_18px_40px_-12px_rgba(0,0,0,0.65)] backdrop-blur-md transition-all hover:border-[#FF850B]/60 hover:bg-[#061D35]"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FF850B] text-white">
          <MessageCircle className="h-3.5 w-3.5" />
        </span>
        <span className="hidden sm:inline">WhatsApp Chat</span>
      </a>
    </div>
  );
}
