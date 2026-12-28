import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

const elements = { div: motion.div, section: motion.section, figure: motion.figure, li: motion.li };

export function EnterView({
  as = "div", className, children, id, delay = 0,
}: {
  as?: keyof typeof elements;
  className?: string;
  children: ReactNode;
  id?: string;
  delay?: number;
}) {
  const reducedMotion = useReducedMotion();
  const card = as === "figure" || as === "li" || className?.includes("flex flex-col");
  const Element = elements[as];

  return (
    <Element
      id={id}
      className={className}
      data-enter-view
      initial={reducedMotion || typeof location === "undefined" || location.hash ? false : { opacity: .1, y: card ? 32 : 14, scale: card ? .955 : 1 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some", margin: "0px 0px -60px 0px" }}
      transition={{ duration: reducedMotion ? 0 : card ? .75 : .55, delay: reducedMotion ? 0 : delay, ease: [.22, 1, .36, 1] }}
    >
      {children}
    </Element>
  );
}
