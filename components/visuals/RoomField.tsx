"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { watchVisibility } from "@/lib/visibility";

const GROUPS = 5;
const PER_GROUP = 16; // 5 x 16 = 80 dots, one per guest
const COUNT = GROUPS * PER_GROUP;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const TEAL = "1, 101, 108";
/** Dot colour per group; keep in step with GroupMark. */
const COLORS = ["1, 86, 92", "13, 43, 54", "37, 159, 175", TEAL, "13, 43, 54"];
const HOLLOW = "#eef4f5";

/** Where each dot starts (its own group) and ends (mixed), in -1..1 space. */
const dots = Array.from({ length: COUNT }, (_, i) => {
  const group = Math.floor(i / PER_GROUP);
  const n = i % PER_GROUP;
  const homeAngle = (group / GROUPS) * Math.PI * 2 - Math.PI / 2;
  const homeRadius = 0.055 * Math.sqrt(n + 0.5);
  // 80 and 33 share no factors, so this scatters groups evenly over the disc.
  const slot = (i * 33) % COUNT;
  const mixedRadius = 0.92 * Math.sqrt((slot + 0.5) / COUNT);
  return {
    group,
    homeX: 0.7 * Math.cos(homeAngle) + homeRadius * Math.cos(n * GOLDEN_ANGLE),
    homeY: 0.7 * Math.sin(homeAngle) + homeRadius * Math.sin(n * GOLDEN_ANGLE),
    mixedX: mixedRadius * Math.cos(slot * GOLDEN_ANGLE),
    mixedY: mixedRadius * Math.sin(slot * GOLDEN_ANGLE),
    delay: ((i * 37) % COUNT) / COUNT,
    phase: i * 1.7,
  };
});

const easeInOut = (v: number) => v * v * (3 - 2 * v);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Eighty dots leave their five groups and settle into one connected room. */
export function RoomField({ active }: { active: number | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const redrawRef = useRef(() => {});
  const reduced = useReducedMotion();

  useEffect(() => {
    activeRef.current = active;
    redrawRef.current();
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let size = 0;
    let frame = 0;
    let last = 0;
    let time = reduced ? 30 : 0;
    const emphasis = Array.from({ length: GROUPS }, () => 1);
    const points = dots.map(() => ({ x: 0, y: 0, mix: 0 }));

    const draw = () => {
      const half = size / 2;
      const scale = half * 0.94;
      ctx.clearRect(0, 0, size, size);

      dots.forEach((dot, i) => {
        const mix = easeInOut(clamp((time - 0.6 - dot.delay * 2.5) / 4.5));
        const drift = 0.018;
        const x = dot.homeX + (dot.mixedX - dot.homeX) * mix;
        const y = dot.homeY + (dot.mixedY - dot.homeY) * mix;
        points[i].x = half + scale * (x + drift * Math.sin(time * 0.4 + dot.phase));
        points[i].y = half + scale * (y + drift * Math.cos(time * 0.33 + dot.phase * 1.3));
        points[i].mix = mix;
      });

      // Lines join neighbours from different groups only.
      const reach = size * 0.125;
      ctx.lineWidth = 1;
      for (let i = 0; i < COUNT; i++) {
        for (let j = i + 1; j < COUNT; j++) {
          if (dots[i].group === dots[j].group) continue;
          const distance = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
          if (distance > reach) continue;
          const strength = Math.max(emphasis[dots[i].group], emphasis[dots[j].group]);
          const alpha =
            0.55 * (1 - distance / reach) * points[i].mix * points[j].mix * strength;
          if (alpha < 0.01) continue;
          ctx.strokeStyle = `rgba(${TEAL}, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(points[i].x, points[i].y);
          ctx.lineTo(points[j].x, points[j].y);
          ctx.stroke();
        }
      }

      const r = Math.max(3, size * 0.0085);
      dots.forEach(({ group }, i) => {
        const { x, y } = points[i];
        const color = `rgba(${COLORS[group]}, ${0.2 + 0.8 * emphasis[group]})`;
        const circle = (radius: number) => {
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
        };
        ctx.lineWidth = 1.5;
        ctx.fillStyle = ctx.strokeStyle = color;
        if (group === 0 || group === 2) {
          circle(r);
          ctx.fill();
          return;
        }
        // Ring marks are hollow: clear the lines behind them first.
        circle(group === 4 ? r * 1.25 : r);
        ctx.fillStyle = HOLLOW;
        ctx.fill();
        ctx.stroke();
        if (group === 4) {
          circle(r * 0.45);
          ctx.fillStyle = color;
          ctx.fill();
        }
      });
    };

    const settleEmphasis = (k: number) => {
      const current = activeRef.current;
      for (let g = 0; g < GROUPS; g++) {
        const goal = current === null || current === g ? 1 : 0.12;
        emphasis[g] += (goal - emphasis[g]) * k;
      }
    };

    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 50) / 1000 : 0;
      last = now;
      time += dt;
      settleEmphasis(1 - Math.exp(-dt * 6));
      draw();
      frame = requestAnimationFrame(tick);
    };

    const resizer = new ResizeObserver(() => {
      size = canvas.clientWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    });
    resizer.observe(canvas);

    if (reduced) {
      redrawRef.current = () => {
        settleEmphasis(1);
        draw();
      };
      return () => {
        redrawRef.current = () => {};
        resizer.disconnect();
      };
    }

    const unwatch = watchVisibility(canvas, (visible) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible) frame = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(frame);
      unwatch();
      resizer.disconnect();
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="mx-auto aspect-square w-full max-w-[34rem]"
    />
  );
}
