/**
 * The shape of the swell, shared by the static SVG and the WebGL shader.
 *
 * `swellHeight` (JS) and `SWELL_GLSL` (shader) are the same formula. If you
 * tune one, tune the other, or the SVG-to-WebGL handover will visibly jump.
 */

export type SwellParams = {
  /** Number of lines, back (t = 0) to front (t = 1). */
  lines: number;
  /** Crest height as a fraction of the hero's height. */
  amp: number;
  /** Horizontal frequency: lower gives broader waves. */
  freq: number;
};

export const SWELL: Record<"desktop" | "mobile", SwellParams> = {
  desktop: { lines: 28, amp: 0.2, freq: 1 },
  mobile: { lines: 14, amp: 0.1, freq: 0.72 },
};

/** Matches the CSS breakpoint used to swap the static SVGs. */
export const MOBILE_QUERY = "(width < 48rem)";

/** Seconds into the motion at which the lines sit in a good resting pose. */
export const REST_TIME = 40;

/** Resting height of line `t`, as a fraction from the top of the hero. */
export const baseline = (t: number) => 0.3 + 0.68 * Math.pow(t, 1.12);

/** Upward displacement of line `t` at `x` (-1 to 1), as a height fraction. */
export function swellHeight(
  x: number,
  t: number,
  time: number,
  { amp, freq }: SwellParams,
) {
  const envelope = 0.05 + 0.95 * Math.exp(-2.6 * x * x);
  const lineAmp = amp * (0.3 + 0.7 * Math.sin(Math.PI * t));
  const u = x * freq;
  return (
    envelope *
    lineAmp *
    (0.5 +
      0.62 * Math.sin(2.3 * u - 0.15 * time + 2.6 * t) +
      0.34 * Math.sin(4.1 * u + 0.1 * time - 4.2 * t + 1.3) +
      0.15 * Math.sin(7.2 * u - 0.18 * time + 7.5 * t))
  );
}

export const SWELL_GLSL = /* glsl */ `
float baseline(float t) { return 0.3 + 0.68 * pow(t, 1.12); }

float swellHeight(float x, float t, float time, float amp, float freq) {
  float envelope = 0.05 + 0.95 * exp(-2.6 * x * x);
  float lineAmp = amp * (0.3 + 0.7 * sin(3.14159265 * t));
  float u = x * freq;
  return envelope * lineAmp * (0.5
    + 0.62 * sin(2.3 * u - 0.15 * time + 2.6 * t)
    + 0.34 * sin(4.1 * u + 0.10 * time - 4.2 * t + 1.3)
    + 0.15 * sin(7.2 * u - 0.18 * time + 7.5 * t));
}
`;

/** Like a topographic map, every fifth contour is drawn heavier. */
export function lineStyle(index: number, lines: number) {
  const t = index / (lines - 1);
  const isIndexContour = index % 5 === 2;
  const presence = Math.pow(Math.sin(Math.PI * (0.08 + 0.84 * t)), 1.2);
  return {
    t,
    alpha: (isIndexContour ? 0.92 : 0.5) * (0.3 + 0.7 * presence),
    width: isIndexContour ? 1.5 : 1,
  };
}

/** Smooth SVG path for one line, in a 1000 x 1000 viewBox. */
export function swellPath(t: number, params: SwellParams, points = 36) {
  const pts = Array.from({ length: points + 1 }, (_, i) => {
    const x = -1.03 + (2.06 * i) / points;
    const y = baseline(t) - swellHeight(x, t, REST_TIME, params);
    return [(x + 1) * 500, y * 1000];
  });
  let d = `M${pts[0][0].toFixed(0)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    d += `Q${x.toFixed(0)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(0)} ${((y + ny) / 2).toFixed(1)}`;
  }
  return d;
}
