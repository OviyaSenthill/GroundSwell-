"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { watchVisibility } from "@/lib/visibility";

const W = 1440;
const H = 300;
const FONT_SIZE = 108;
const TRACKING = -1.5;
/**
 * Left edge of each letter of "groundswell", then the end of the word, in
 * Geist 600 at 100px. Letters are placed one by one so they can bob; measure
 * these again (canvas measureText) if the word or typeface changes.
 */
const WORD = "groundswell";
const EDGES = [0, 62, 102.9, 159.2, 217.9, 278, 338.8, 393.1, 474.2, 530.6, 559.8, 588.5];

const scale = FONT_SIZE / 100;
const wordWidth = EDGES[WORD.length] * scale + TRACKING * (WORD.length - 1);
const start = (W - wordWidth) / 2;
const letters = [...WORD].map((char, i) => ({
  char,
  x: start + ((EDGES[i] + EDGES[i + 1]) / 2) * scale + TRACKING * i,
}));

const STRANDS = [
  { color: "#6cc7cf", width: 4 },
  { color: "#e3d6c4", width: 3 },
  { color: "#259faf", width: 5 },
];
/** The rest stay behind the word, so it is never cut too often to read. */
const WINDING = STRANDS.slice(0, 2);

/** The slow swell that both the letters and the strands ride on. */
const swell = (x: number, t: number) =>
  168 + 12 * Math.sin(x / 165 - t * 0.55) + 4 * Math.sin(x / 67 - t * 0.4 + 1);

/** Turn of strand `k` around the word: it is in front while cos > 0. */
const turn = (x: number, k: number, t: number) =>
  x / 104 - t * 0.45 + [0.4, 0.4 + Math.PI, 2][k];

function strandPoint(x: number, k: number, t: number) {
  // Wound tightly around the word, looser where the strands run off to sea.
  const away = Math.min(1, Math.max(0, (Math.abs(x - W / 2) - wordWidth / 2) / 330));
  const radius = 37 + 22 * Math.sin(Math.PI * away) - 14 * away;
  return swell(x, t) - 28 + radius * Math.sin(turn(x, k, t));
}

const STEP = 12;

function strandPath(k: number, t: number) {
  let d = "";
  for (let x = -STEP; x <= W + STEP; x += STEP) {
    d += `${d ? "L" : "M"}${x} ${strandPoint(x, k, t).toFixed(1)}`;
  }
  return d;
}

/** Only the parts of the strand that pass in front of the word. */
function frontPath(k: number, t: number) {
  let d = "";
  let drawing = false;
  for (let x = start - 40; x <= start + wordWidth + 40; x += 6) {
    const inFront = Math.cos(turn(x, k, t)) > 0;
    if (inFront) d += `${drawing ? "L" : "M"}${x.toFixed(0)} ${strandPoint(x, k, t).toFixed(1)}`;
    drawing = inFront;
  }
  return d;
}

function letterTransform(x: number, t: number) {
  const slope = (swell(x + 14, t) - swell(x - 14, t)) / 28;
  const angle = (Math.atan(slope) * 180) / Math.PI;
  return `translate(${x.toFixed(1)} ${swell(x, t).toFixed(1)}) rotate(${(angle * 0.8).toFixed(1)})`;
}

/** Decorative: give the section a real heading alongside it. */
export function EntwinedWordmark({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const svg = ref.current;
    if (!svg || reduced) return;
    const glyphs = svg.querySelectorAll("text");
    const backs = svg.querySelectorAll("[data-back]");
    const halos = svg.querySelectorAll("[data-halo]");
    const fronts = svg.querySelectorAll("[data-front]");
    let time = 0;
    let last = 0;
    let frame = 0;

    const tick = (now: number) => {
      time += last ? Math.min(now - last, 50) / 1000 : 0;
      last = now;
      glyphs.forEach((el, i) => el.setAttribute("transform", letterTransform(letters[i].x, time)));
      backs.forEach((el, k) => el.setAttribute("d", strandPath(k, time)));
      WINDING.forEach((_, k) => {
        const front = frontPath(k, time);
        halos[k].setAttribute("d", front);
        fronts[k].setAttribute("d", front);
      });
      frame = requestAnimationFrame(tick);
    };
    const unwatch = watchVisibility(svg, (visible) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible) frame = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(frame);
      unwatch();
    };
  }, [reduced]);

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {STRANDS.map(({ color, width }, k) => (
        <path key={color} data-back d={strandPath(k, 0)} stroke={color} strokeWidth={width} />
      ))}
      <g
        className="fill-fg font-display font-semibold"
        fontSize={FONT_SIZE}
        textAnchor="middle"
      >
        {letters.map(({ char, x }, i) => (
          <text key={i} transform={letterTransform(x, 0)}>
            {char}
          </text>
        ))}
      </g>
      {WINDING.map(({ color, width }, k) => (
        <g key={color}>
          {/* A band of background colour lifts the strand off the letters. */}
          <path data-halo d={frontPath(k, 0)} className="stroke-surface" strokeWidth={width + 5} />
          <path
            data-front
            d={frontPath(k, 0)}
            stroke={color}
            strokeWidth={width}
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
}
