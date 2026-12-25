/**
 * Draws the hero wave and writes three transparent SVG layers to public/wave.
 * Run `npm run wave` after changing anything here.
 *
 * Artboard: the hero shows x 0..1600, y 0..1000. The viewBox is larger so the
 * layers can extend left on wide screens and shift about without gaps.
 */
import { mkdirSync, writeFileSync } from "node:fs";

const VIEW = { x: -1400, y: -60, w: 3100, h: 1160 };
const INK = "#044553";
const FOAM = "#f5f9f9";
const FOAM_SHADE = "#bbd6de";
const FOAM_DEEP = "#8fbfca";
/** Must match --color-deep in globals.css: the sea runs into the next section. */
const DEEP = "#01656c";

let seed = 11;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const between = (a, b) => a + (b - a) * rand();
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];

/** Catmull-Rom through `pts`, with u in 0..1. */
function spline(pts) {
  return (u) => {
    const f = clamp(u) * (pts.length - 1);
    const i = Math.min(Math.floor(f), pts.length - 2);
    const k = f - i;
    const at = (n) => pts[clamp(n, 0, pts.length - 1)];
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return [0, 1].map(
      (n) =>
        0.5 *
        (2 * b[n] +
          (c[n] - a[n]) * k +
          (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * k * k +
          (3 * b[n] - a[n] - 3 * c[n] + d[n]) * k * k * k),
    );
  };
}
/** Piecewise-linear lookup: [[s, value], ...]. */
const ramp = (stops) => (s) => {
  for (let i = 1; i < stops.length; i++) {
    const [a, va] = stops[i - 1];
    const [b, vb] = stops[i];
    if (s <= b) {
      const k = clamp((s - a) / (b - a));
      return lerp(va, vb, k * k * (3 - 2 * k));
    }
  }
  return stops.at(-1)[1];
};
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
const n1 = (v) => String(Math.round(v * 10) / 10);

/** Smooth path through points (quadratics via midpoints). */
function path(pts, close = true) {
  let d = `M${n1(pts[0][0])} ${n1(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [mx, my] = mix(pts[i], pts[i + 1], 0.5);
    d += `Q${n1(pts[i][0])} ${n1(pts[i][1])} ${n1(mx)} ${n1(my)}`;
  }
  const end = pts.at(-1);
  return `${d}L${n1(end[0])} ${n1(end[1])}${close ? "Z" : ""}`;
}
const fill = (d, color, extra = "") => `<path d="${d}" fill="${color}"${extra}/>`;
const line = (d, color, width, extra = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;

/* ---------------------------------------------------------------- foam --- */

/** A tapered finger that leaves the edge along `angle` and curls over. */
function claw([x, y], angle, size, turn) {
  const steps = 13;
  const left = [];
  const right = [];
  let a = angle;
  let p = [x - Math.cos(angle) * size * 0.35, y - Math.sin(angle) * size * 0.35];
  for (let i = 0; i <= steps; i++) {
    const k = i / steps;
    const w = size * (0.3 * (1 - k) ** 0.8 + 0.085);
    const normal = a + Math.PI / 2;
    left.push([p[0] + Math.cos(normal) * w, p[1] + Math.sin(normal) * w]);
    right.push([p[0] - Math.cos(normal) * w, p[1] - Math.sin(normal) * w]);
    const step = size * 0.17 * (1 - k * 0.45);
    p = [p[0] + Math.cos(a) * step, p[1] + Math.sin(a) * step];
    a += turn * (0.06 + 0.5 * k);
  }
  const tip = [p[0], p[1]];
  return path([...left, tip, ...right.reverse()]);
}
const blob = ([x, y], r) =>
  `M${n1(x - r)} ${n1(y)}a${n1(r)} ${n1(r)} 0 1 0 ${n1(2 * r)} 0a${n1(r)} ${n1(r)} 0 1 0 ${n1(-2 * r)} 0Z`;

/** Walks an edge, placing bumps and claws on its left-hand side. */
function fringe(edge, { size, gap, side = 1, lean = 0, reach = 1 }) {
  const shapes = [];
  let walked = 0;
  let next = 0;
  const total = edge.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - edge[i][0], p[1] - edge[i][1]), 0);
  let count = 0;
  for (let i = 1; i < edge.length; i++) {
    const [a, b] = [edge[i - 1], edge[i]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    walked += len;
    if (walked < next) continue;
    const k = walked / total;
    const scale = (typeof size === "function" ? size(k) : size) * between(0.72, 1.22);
    const out = Math.atan2(b[1] - a[1], b[0] - a[0]) - (Math.PI / 2) * side;
    shapes.push(blob(b, scale * between(0.36, 0.5)));
    const turn = (count++ % 4 === 3 ? -1 : 1) * side;
    shapes.push(claw(b, out + lean * side + between(-0.25, 0.25), scale * reach, turn));
    next = walked + scale * gap;
  }
  return shapes.join("");
}
/** One outline around the union: stroke everything, then fill on top. */
const outlined = (d, color, width = 3.2) =>
  `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${width * 2}" stroke-linejoin="round"/>${fill(d, color)}`;

/** Billowing spray: overlapping puffs with claws around the top. */
function spray(cx, cy, w, h, count) {
  const puffs = Array.from({ length: count }, (_, i) => {
    const k = (i + 0.5) / count;
    const arch = Math.sin(Math.PI * k);
    return [cx + (k - 0.5) * w, cy - arch * h * between(0.65, 1), between(0.55, 0.85) * h * (0.35 + 0.45 * arch)];
  });
  const body = puffs.map(([x, y, r]) => blob([x, y], r)).join("");
  const claws = puffs
    .flatMap(([x, y, r]) =>
      [-2.5, -1.9, -1.2, -0.6].map((a) => {
        const angle = a + between(-0.2, 0.2);
        return claw([x + Math.cos(angle) * r * 0.9, y + Math.sin(angle) * r * 0.9], angle, r * between(0.45, 0.7), angle < -1.57 ? -1 : 1);
      }),
    )
    .join("");
  const base = path([[cx - w / 2, cy + h * 0.2], [cx - w * 0.3, cy - h * 0.3], [cx, cy - h * 0.7], [cx + w * 0.3, cy - h * 0.3], [cx + w / 2, cy + h * 0.2], [cx, cy + h * 0.7]]);
  const shade = puffs.map(([x, y, r]) => blob([x + r * 0.22, y + r * 0.38], r * 0.72)).join("");
  const light = puffs.map(([x, y, r]) => blob([x - r * 0.02, y + r * 0.12], r * 0.7)).join("");
  return outlined(body + claws + base, FOAM) + fill(shade, FOAM_SHADE) + fill(light, FOAM);
}

/* ---------------------------------------------------------- the big wave --- */

// Matching stations along the barrel's edge and the wave's back, from the tip
// of the lip, over the crest, down the face and out along the trough.
const inner = spline([
  [1092, 478], [1118, 424], [1172, 380], [1244, 364], [1322, 396], [1378, 470], [1394, 565],
  [1362, 664], [1272, 748], [1130, 806], [940, 842], [690, 884], [380, 940],
]);
const outer = spline([
  [1062, 462], [1046, 372], [1084, 268], [1172, 168], [1300, 102], [1452, 98], [1590, 172],
  [1692, 330], [1748, 540], [1770, 760], [1740, 1000], [1560, 1160], [1100, 1240],
]);
/** s: 0 at the lip to 1 in the trough. t: 0 at the barrel to 1 at the back. */
const P = (s, t) => mix(inner(s), outer(s), t);
const along = (t, a, b, n) => range(a, b, n).map((s) => P(s, typeof t === "function" ? t(s) : t));

function bigWave() {
  const out = [];
  const silhouette = [...along(0, 0, 1, 90), ...along(1, 0, 1, 90).reverse()];
  out.push(`<path d="${path(silhouette)}" fill="${INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`);

  // Flat colour bands, darkest inside the barrel, brightest on the back.
  const bands = ["#013f47", "#01505a", "#01656c", "#02727d", "#0a8390", "#1b95a4", "#2ba3b2", "#45b0bb", "#63bcc3"];
  bands.forEach((color, i) => {
    const edge = (s) => clamp(i / bands.length + (i ? 0.018 * Math.sin(s * 17 + i * 1.9) : 0));
    out.push(fill(path([...along(edge, 0, 1, 70), ...along(1, 0, 1, 70).reverse()]), color));
  });

  // Water drawn up the face: long leaves, broad near the crest.
  const leaf = (t, s0, s1, w, color, belly = 0.3) => {
    const half = (s) => {
      const k = clamp((s - s0) / (s1 - s0));
      return k < belly ? w * Math.sin((k / belly) * (Math.PI / 2)) ** 0.7 : w * (1 - ((k - belly) / (1 - belly)) ** 1.5);
    };
    const mid = (s) => t + 0.02 * Math.sin(s * 9 + t * 21);
    return fill(path([...along((s) => mid(s) - half(s), s0, s1, 40), ...along((s) => mid(s) + half(s), s0, s1, 40).reverse()]), color);
  };
  const streaks = [
    [0.13, 0.36, 0.74, 0.011], [0.235, 0.35, 0.86, 0.019], [0.34, 0.37, 0.8, 0.017], [0.45, 0.36, 0.93, 0.025],
    [0.565, 0.38, 0.84, 0.022], [0.68, 0.4, 0.95, 0.027], [0.8, 0.43, 0.86, 0.023], [0.905, 0.46, 0.92, 0.018],
  ];
  streaks.forEach(([t, a, b, w], i) => {
    out.push(leaf(t + 0.012, a, b + 0.02, w * 1.5, FOAM_DEEP));
    out.push(leaf(t, a, b, w, FOAM));
    out.push(leaf(t + 0.052, a + 0.1, b - 0.06, 0.012, i < 3 ? "#013f47" : "#01656c", 0.45));
    out.push(leaf(t - 0.04, a + 0.2 + 0.03 * (i % 3), Math.min(1, b + 0.05), 0.006, i < 3 ? "#57b8bc" : FOAM_SHADE, 0.5));
  });
  // Fine contour lines inside the barrel.
  [0.03, 0.06, 0.09].forEach((t, i) => out.push(line(path(along(t, 0.27 + i * 0.03, 0.66 - i * 0.03, 30), false), "#57b8bc", 1.6, ' opacity=".65"')));

  // The foam cap: covers the crest and curls over into the lip.
  const capEdge = ramp([[0, 0], [0.13, 0.02], [0.2, 0.2], [0.3, 0.46], [0.4, 0.7], [0.5, 0.88], [0.6, 1]]);
  const wob = (s) => clamp(capEdge(s) + 0.035 * Math.sin(s * 62) * (s > 0.12 ? 1 : 0));
  const capInner = along(wob, 0, 0.58, 110);
  const capBody = path([...capInner, ...along(1, 0, 0.58, 70).reverse()]);
  const shadeInner = along((s) => clamp(wob(s) - 0.06 * clamp((s - 0.1) * 12)), 0.1, 0.56, 90);

  // A darker second row of foam peeks out beneath the first.
  const under = fringe(shadeInner, { size: (k) => 40 - 16 * k, gap: 0.95, side: -1, lean: 0.5, reach: 1.1 });
  out.push(outlined(under, FOAM_DEEP, 2.4));

  const lipFront = [...along(1, 0.21, 0, 50), ...range(0, 1, 6).map((k) => P(0, 1 - k)), ...along(0, 0, 0.12, 22)];
  const claws =
    fringe(lipFront, { size: (k) => 30 + 30 * Math.sin(Math.PI * clamp(k * 1.05)), gap: 0.62, side: -1, lean: 0.45, reach: 1.2 }) +
    fringe(along(wob, 0.12, 0.57, 100), { size: (k) => 46 - 22 * k, gap: 0.82, side: -1, lean: 0.35, reach: 1.15 });
  out.push(outlined(capBody + claws, FOAM));

  // Shading inside the cap follows the same flow as the water.
  [[0.62, 0.16, 0.38, 0.05], [0.8, 0.1, 0.46, 0.055], [0.93, 0.17, 0.55, 0.03], [0.42, 0.1, 0.27, 0.05]].forEach(([t, a, b, w], i) =>
    out.push(leaf(t, a, b, w, i === 2 ? FOAM_DEEP : FOAM_SHADE, 0.5)),
  );

  // Loose drops thrown off the lip.
  const drops = Array.from({ length: 14 }, () => {
    const p = P(between(0, 0.2), 1);
    return blob([p[0] - between(52, 104), p[1] + between(-30, 90)], between(2.2, 7));
  }).join("");
  out.push(outlined(drops, FOAM, 2));
  return out.join("");
}

/* ------------------------------------------------------------- the sea --- */

const swellLine = (y, amp, len, phase) =>
  range(VIEW.x - 40, VIEW.x + VIEW.w + 40, 90).map((x) => [
    x,
    y - amp * (Math.sin(x / len + phase) + 0.45 * Math.sin(x / (len * 0.43) + phase * 2.1)),
  ]);
const sea = (pts, color) => {
  const floor = VIEW.y + VIEW.h + 20;
  return fill(path([[pts[0][0], floor], ...pts, [pts.at(-1)[0], floor]]), color);
};

function back() {
  return [
    `<circle cx="1250" cy="440" r="290" fill="#e4dbcf"/>`,
    sea(swellLine(800, 12, 190, 0.4), "#bbd6de"),
    line(path(swellLine(812, 12, 190, 0.45), false), "#f5f9f9", 3, ' opacity=".8"'),
    sea(swellLine(834, 13, 150, 2.1), "#8cc3cc"),
    line(path(swellLine(848, 13, 150, 2.15), false), "#dde7ec", 2.5, ' opacity=".7"'),
  ].join("");
}

function front() {
  const rows = [
    [890, 15, 210, 1.1, "#45b0bb"],
    [922, 14, 170, 3.4, "#1b95a4"],
    [950, 12, 230, 5.2, "#0a8390"],
    [976, 8, 180, 0.6, DEEP],
  ];
  const out = [];
  rows.forEach(([y, amp, len, phase, color], i) => {
    const crest = swellLine(y, amp, len, phase);
    if (i === 1) out.push(spray(1610, 905, 330, 92, 7), spray(1045, 915, 200, 38, 6));
    if (i === 2) out.push(spray(1330, 958, 260, 44, 7));
    out.push(sea(crest, INK), sea(crest.map(([x, v]) => [x, v + 3]), color));
    if (i < 3) {
      out.push(line(path(crest.map(([x, v]) => [x, v + 9]), false), FOAM, 4.5 - i, ` opacity="${0.95 - i * 0.2}"`));
      out.push(line(path(swellLine(y + 19, amp * 0.9, len, phase + 0.12), false), FOAM_SHADE, 1.6, ` stroke-dasharray="${150 + i * 40} ${70 + i * 30}" opacity=".7"`));
    }
  });
  return out.join("");
}

mkdirSync("public/wave", { recursive: true });
for (const [name, body] of Object.entries({ back: back(), wave: bigWave(), front: front() })) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${VIEW.w}" height="${VIEW.h}" viewBox="${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}">${body}</svg>`;
  writeFileSync(`public/wave/${name}.svg`, svg);
  console.log(`public/wave/${name}.svg ${(svg.length / 1024).toFixed(0)} KB`);
}
