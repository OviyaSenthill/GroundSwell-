"use client";

import { m, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const surfaces = {
  foam: { bg: "bg-foam", fill: "fill-foam" },
  tide: { bg: "bg-tide", fill: "fill-tide" },
  sand: { bg: "bg-sand", fill: "fill-sand" },
  deep: { bg: "bg-deep", fill: "fill-deep" },
};

/** Crest lines in a 1200 x 120 box; each fills down to the next section. */
const shapes = [
  "M0 78C150 78 230 30 420 30S700 92 860 92 1080 58 1200 58",
  "M0 50C130 50 240 88 400 88S640 26 800 26 1060 74 1200 74",
  "M0 88C200 88 300 62 470 62S720 22 880 22 1090 70 1200 70",
  "M0 44C120 44 200 24 340 24S640 90 820 90 1080 46 1200 46",
];

type WaveDividerProps = {
  /** Backgrounds of the sections above and below. */
  from: keyof typeof surfaces;
  to: keyof typeof surfaces;
  shape: number;
};

/** Flat, layered swells between sections that drift a little on scroll. */
export function WaveDivider({ from, to, shape }: WaveDividerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const x = useTransform(scrollYProgress, [0, 1], ["-3%", "3%"]);
  const crest = shapes[shape % shapes.length];

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`relative -mb-px h-20 overflow-hidden sm:h-28 lg:h-36 ${surfaces[from].bg}`}
    >
      <m.div data-motion style={{ x }} className="absolute -inset-x-[5%] inset-y-0">
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          fill="none"
          className="size-full"
        >
          <path d={`${shapes[(shape + 2) % 4]}V121H0Z`} className="fill-lagoon" opacity=".28" />
          <path
            d={`${crest}V140H0Z`}
            transform="translate(0 -11)"
            className="fill-lagoon"
            opacity=".5"
          />
          <path d={`${crest}V121H0Z`} className={surfaces[to].fill} />
          <path
            d={crest}
            className="stroke-foam"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </m.div>
    </div>
  );
}
