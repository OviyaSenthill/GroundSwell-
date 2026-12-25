"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { lineStyle, MOBILE_QUERY, SWELL, swellPath } from "@/lib/swell";
import { watchVisibility } from "@/lib/visibility";

/** Server-rendered pose: first paint, no-WebGL fallback and reduced motion. */
function StaticSwell({ size }: { size: keyof typeof SWELL }) {
  const params = SWELL[size];
  const gradient = `swell-${size}`;
  return (
    <svg
      viewBox="0 0 1000 1000"
      preserveAspectRatio="none"
      fill="none"
      className={`absolute inset-0 size-full ${size === "mobile" ? "md:hidden" : "max-md:hidden"}`}
    >
      <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x2="1000">
        <stop stopColor="#8fdccf" stopOpacity=".45" />
        <stop offset=".5" stopColor="#8fdccf" />
        <stop offset="1" stopColor="#8fdccf" stopOpacity=".45" />
      </linearGradient>
      {Array.from({ length: params.lines }, (_, i) => {
        const { t, alpha, width } = lineStyle(i, params.lines);
        return (
          <path
            key={i}
            d={swellPath(t, params)}
            stroke={`url(#${gradient})`}
            strokeWidth={width}
            strokeOpacity={alpha.toFixed(2)}
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}

export function SwellField() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || reduced) return;

    let cancelled = false;
    let teardown = () => {};

    const init = async () => {
      const { createSwellRenderer } = await import("@/lib/swell-gl");
      if (cancelled) return;

      const mobile = window.matchMedia(MOBILE_QUERY);
      const params = () => (mobile.matches ? SWELL.mobile : SWELL.desktop);
      let gaveUp = false;
      const renderer = createSwellRenderer(canvas, params(), () => {
        gaveUp = true;
        setLive(false);
      });
      if (!renderer) return;

      const unwatch = watchVisibility(root, (visible) => {
        if (visible && !gaveUp) renderer.start();
        else renderer.stop();
      });
      const resizer = new ResizeObserver(() => renderer.resize(params()));
      resizer.observe(root);

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const box = root.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width;
        const y = (e.clientY - box.top) / box.height;
        renderer.point(y <= 1 ? { x, y } : null);
      };
      const onLeave = () => renderer.point(null);
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      setLive(true);

      teardown = () => {
        unwatch();
        resizer.disconnect();
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        renderer.destroy();
        setLive(false);
      };
    };

    // The SVG already looks right, so let the page settle first.
    const timer = setTimeout(init, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      teardown();
    };
  }, [reduced]);

  return (
    <div ref={rootRef} aria-hidden="true" className="absolute inset-0 -z-20">
      <div
        className={`absolute inset-0 transition-opacity duration-1000 ${live ? "opacity-0" : ""}`}
      >
        <StaticSwell size="desktop" />
        <StaticSwell size="mobile" />
      </div>
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 size-full transition-opacity duration-1000 ${live ? "" : "opacity-0"}`}
      />
    </div>
  );
}
