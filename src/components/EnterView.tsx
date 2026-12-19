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
  const Element = elements[as];

  return (
    <Element
      id={id}
      className={className}
      data-enter-view
      initial={reducedMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: reducedMotion ? 0 : 0.48, delay: reducedMotion ? 0 : delay, ease: "easeOut" }}
    >
      {children}
    </Element>
  );
}
