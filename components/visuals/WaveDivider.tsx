"use client";

import { m, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const surfaces = {
  ink: { from: "bg-panel", fill: "fill-ink" },
  panel: { from: "bg-ink", fill: "fill-panel" },
};

/** Crest lines in a 1200 x 120 box; each fills down to the next section. */
const shapes = [
  "M0 78C150 78 230 30 420 30S700 92 860 92 1080 58 1200 58",
  "M0 50C130 50 240 88 400 88S640 26 800 26 1060 74 1200 74",
  "M0 88C200 88 300 62 470 62S720 22 880 22 1090 70 1200 70",
  "M0 44C120 44 200 24 340 24S640 90 820 90 1080 46 1200 46",
];

type WaveDividerProps = {
  /** Background of the section below; the one above is the other surface. */
  to: keyof typeof surfaces;
  shape: number;
};

/** A soft swell between sections that drifts sideways a little on scroll. */
export function WaveDivider({ to, shape }: WaveDividerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const x = useTransform(scrollYProgress, [0, 1], ["-3%", "3%"]);
  const crest = shapes[shape % shapes.length];
  const { from, fill } = surfaces[to];

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`relative -mb-px h-20 overflow-hidden sm:h-28 lg:h-36 ${from}`}
    >
      <m.div data-motion style={{ x }} className="absolute -inset-x-[5%] inset-y-0">
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          fill="none"
          className="size-full"
        >
          <path d={`${crest}V121H0Z`} className={fill} />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={crest}
              transform={`translate(0 ${i * 9}) `}
              className="stroke-glass"
              strokeOpacity={[0.4, 0.18, 0.08][i]}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      </m.div>
    </div>
  );
}
