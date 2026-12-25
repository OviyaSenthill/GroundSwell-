"use client";

import { m } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  /** Seconds; use small steps to stagger siblings. */
  delay?: number;
  className?: string;
  as?: "div" | "li";
};

/** Fades and lifts its children into place once, as they enter the viewport. */
export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: RevealProps) {
  const Tag = as === "li" ? m.li : m.div;
  return (
    <Tag
      data-motion
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1, delay, ease: [0.22, 0.8, 0.24, 1] }}
    >
      {children}
    </Tag>
  );
}
