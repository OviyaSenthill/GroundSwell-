"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { watchVisibility } from "@/lib/visibility";

/** Back to front. Drawn by scripts/build-wave.mjs. */
const LAYERS = ["back", "wave", "front"];

/**
 * The great wave. The SVG layers are the first paint, the no-WebGL fallback
 * and the reduced-motion pose; WebGL animates the same layers on top.
 */
export function HeroWave() {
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
      const images = [...root.querySelectorAll("img")];
      const [{ createWaveRenderer }] = await Promise.all([
        import("@/lib/wave-gl"),
        ...images.map((image) => image.decode()),
      ]);
      if (cancelled) return;

      let gaveUp = false;
      const renderer = createWaveRenderer(canvas, images, () => {
        gaveUp = true;
        setLive(false);
      });
      if (!renderer) return;

      const unwatch = watchVisibility(root, (visible) => {
        if (visible && !gaveUp) renderer.start();
        else renderer.stop();
      });
      let resizeTimer = 0;
      const resizer = new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(renderer.resize, 120);
      });
      resizer.observe(root);

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const box = root.getBoundingClientRect();
        const y = e.clientY - box.top;
        renderer.point(y <= box.height ? { x: e.clientX - box.left, y } : null);
      };
      const onLeave = () => renderer.point(null);
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      setLive(true);

      teardown = () => {
        clearTimeout(resizeTimer);
        unwatch();
        resizer.disconnect();
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        renderer.destroy();
        setLive(false);
      };
    };

    // The static picture already looks right, so let the page settle first.
    // If an image fails to load there is simply nothing to animate.
    const timer = setTimeout(() => init().catch(() => {}), 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      teardown();
    };
  }, [reduced]);

  return (
    <div ref={rootRef} aria-hidden="true" className="hero-art absolute inset-0 -z-20">
      {LAYERS.map((name) => (
        // Plain <img>: static SVGs that next/image has nothing to optimise.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={name}
          src={`/wave/${name}.svg`}
          alt=""
          width={3100}
          height={1160}
          className={live ? "invisible" : ""}
        />
      ))}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 size-full ${live ? "" : "invisible"}`}
      />
    </div>
  );
}
