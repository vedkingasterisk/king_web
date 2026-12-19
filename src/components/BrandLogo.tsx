import { useEffect, useRef, useState } from "react";
import { SITE_META } from "../data/siteData";

interface BrandLogoProps {
  variant?: "dark" | "light";
  compact?: boolean;
}

export function BrandLogo({ variant = "dark", compact = false }: BrandLogoProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [imgStatus, setImgStatus] = useState<"loading" | "loaded" | "error">("loading");
  const isDark = variant === "dark";

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete) {
      setImgStatus(img.naturalWidth > 0 ? "loaded" : "error");
    }
  }, []);

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {imgStatus !== "error" && (
        <span
          className={
            imgStatus === "loaded"
              ? isDark
                ? "inline-flex items-center rounded-xl bg-white/95 px-2.5 py-1.5 shadow-sm ring-1 ring-white/25 transition-colors"
                : "inline-flex items-center"
              : "sr-only"
          }
        >
          <img
            ref={imgRef}
            src={SITE_META.logoUrl}
            alt="KingAsterisk Technologies"
            className={`${compact ? "h-7" : "h-8"} w-auto object-contain`}
            onLoad={() => setImgStatus("loaded")}
            onError={() => setImgStatus("error")}
          />
        </span>
      )}

      {imgStatus !== "loaded" && (
        <span className="inline-flex items-center gap-2.5">
          {/* Refined Crown + Asterisk emblem matching KingAsterisk identity */}
          <svg
            width={compact ? 32 : 36}
            height={compact ? 32 : 36}
            viewBox="0 0 40 40"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="1"
              y="1"
              width="38"
              height="38"
              rx="10"
              fill={isDark ? "#061D35" : "#041426"}
              stroke={isDark ? "rgba(101,183,234,0.35)" : "rgba(16,62,112,0.2)"}
              strokeWidth="1.2"
            />
            {/* Minimal Crown */}
            <path
              d="M11 14.5L13.5 9.5L17.5 12.2L20 8L22.5 12.2L26.5 9.5L29 14.5H11Z"
              fill="#FF850B"
            />
            {/* Precision Asterisk */}
            <path
              d="M20 18.2V31.2M14.37 21.45L25.63 27.95M25.63 21.45L14.37 27.95"
              stroke="#65B7EA"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <circle cx="20" cy="24.7" r="2.1" fill="#FFFFFF" />
          </svg>
          <span className="flex flex-col leading-none">
            <span
              className={`font-display ${compact ? "text-[17px]" : "text-[19px]"} font-extrabold tracking-tight ${
                isDark ? "text-white" : "text-[#041426]"
              }`}
            >
              King<span className="text-[#FF850B]">Asterisk</span>
            </span>
            <span
              className={`mt-1 text-[9px] font-semibold tracking-[0.26em] uppercase ${
                isDark ? "text-[#65B7EA]/90" : "text-[#103E70]"
              }`}
            >
              Technologies
            </span>
          </span>
        </span>
      )}
    </span>
  );
}
