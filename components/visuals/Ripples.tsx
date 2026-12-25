"use client";

import { m } from "framer-motion";
import { useEffect, useRef } from "react";
import { watchVisibility } from "@/lib/visibility";

const SIZE = 600;
const CENTER = SIZE / 2;
const INNER = 58;
const OUTER = 286;
const TRAVELLING = [0, 1, 2];

/** One ring per year, with slow ripples passing outward through them. */
export function Ripples({ rings }: { rings: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const step = rings.length > 1 ? (OUTER - INNER) / (rings.length - 1) : 0;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return watchVisibility(el, (visible) => {
      el.dataset.paused = String(!visible);
    });
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-paused="true"
      className="mx-auto w-full max-w-[36rem]"
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} fill="none" className="w-full overflow-visible">
        {TRAVELLING.map((i) => (
          <circle
            key={i}
            cx={CENTER}
            cy={CENTER}
            r={OUTER}
            className="ripple stroke-accent"
            vectorEffect="non-scaling-stroke"
            style={{ animationDelay: `${i * -6}s` }}
          />
        ))}
        <circle cx={CENTER} cy={CENTER} r="4" className="fill-accent" />
        {rings.map((year, i) => {
          const r = INNER + i * step;
          return (
            <m.g
              key={year}
              data-motion
              initial={{ opacity: 0, scale: 0.72 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 2.4, delay: i * 0.28, ease: [0.22, 0.8, 0.24, 1] }}
            >
              <circle
                cx={CENTER}
                cy={CENTER}
                r={r}
                className="stroke-accent"
                strokeOpacity={0.85 - (0.6 * i) / Math.max(1, rings.length - 1)}
                strokeWidth="1.25"
              />
              {/* A thick stroke behind the label opens a gap in its ring. */}
              <text
                x={CENTER}
                y={CENTER - r}
                dy="0.35em"
                textAnchor="middle"
                strokeWidth="16"
                className="fill-muted stroke-surface font-display text-[22px] tabular-nums [paint-order:stroke] sm:text-[15px]"
              >
                {year}
              </text>
            </m.g>
          );
        })}
      </svg>
    </div>
  );
}
