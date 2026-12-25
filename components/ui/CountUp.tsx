"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

/**
 * Counts from 0 to `value` once. The server renders the final number, and
 * screen readers always get the final number.
 */
export function CountUp({
  value,
  prefix = "",
}: {
  value: number;
  prefix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView || reduced || value === 0) return;
    const controls = animate(0, value, {
      duration: 1.2,
      ease: [0.3, 0.4, 0.5, 1],
      onUpdate: (v) => {
        el.textContent = `${prefix}${Math.round(v)}`;
      },
    });
    return () => {
      controls.stop();
      el.textContent = `${prefix}${value}`;
    };
  }, [inView, reduced, value, prefix]);

  return (
    <>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {`${prefix}${value}`}
      </span>
      <span className="sr-only">{`${prefix}${value}`}</span>
    </>
  );
}
