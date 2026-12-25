"use client";

import { m } from "framer-motion";

/**
 * The name, sized to fill its container. Letters surface in sequence, and the
 * ones in the middle travel furthest, like a swell passing through.
 */
export function Wordmark({ id, children }: { id: string; children: string }) {
  const letters = [...children];
  const middle = (letters.length - 1) / 2;
  return (
    <div className="@container">
      <h2
        id={id}
        aria-label={children}
        className="-ml-[0.045em] flex whitespace-nowrap text-[18.9cqw] font-medium leading-[1.12] tracking-[-0.055em]"
      >
        {letters.map((letter, i) => {
          const crest = 1 - Math.abs(i - middle) / (middle + 1);
          return (
            <m.span
              key={i}
              aria-hidden="true"
              data-motion
              initial={{ opacity: 0, y: `${12 + 34 * crest}%` }}
              whileInView={{ opacity: 1, y: "0%" }}
              viewport={{ once: true, margin: "0px 0px 20% 0px" }}
              transition={{ duration: 1.5, delay: 0.05 * i, ease: [0.22, 0.8, 0.24, 1] }}
            >
              {letter}
            </m.span>
          );
        })}
      </h2>
    </div>
  );
}
