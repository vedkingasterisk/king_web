import { useRef, type ReactNode, type MouseEvent, type CSSProperties } from "react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  spotColor?: string;
  style?: CSSProperties;
}

export function SpotlightCard({
  children,
  className = "",
  spotColor = "rgba(101, 183, 234, 0.14)",
  style,
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      className={`spotlight-surface ${className}`}
      style={{ "--spot-color": spotColor, ...style } as CSSProperties}
    >
      {children}
    </div>
  );
}
