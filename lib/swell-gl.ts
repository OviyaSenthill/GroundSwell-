import { baseline, lineStyle, REST_TIME, SWELL_GLSL, type SwellParams } from "./swell";

/**
 * Draws each swell line as a thin ribbon displaced in the vertex shader. Only
 * the pixels near a line are shaded, so it costs far less than a full-screen
 * fragment shader.
 */

const SEGMENTS = 180;
const RIBBON_HALF_WIDTH = 7; // px, leaves room for the glow

const VERTEX = /* glsl */ `
precision highp float;
attribute vec2 aPos; // x: -1..1 along the line, y: side of the ribbon
uniform vec2 uRes;
uniform float uT, uTime, uAmp, uFreq;
uniform vec3 uMouse; // x: -1..1, y: 0..1 from the top, z: strength
varying float vOffset;
varying float vX;
${SWELL_GLSL}

float lineY(float x) {
  float depth = 0.25 + uT; // front lines move more than back ones
  float px = x + uMouse.x * uMouse.z * 0.018 * depth;
  float y = baseline(uT) - swellHeight(px, uT, uTime, uAmp, uFreq);
  y += (uMouse.y - 0.5) * uMouse.z * 0.014 * depth;
  vec2 d = vec2((x - uMouse.x) * uRes.x * 0.5, (y - uMouse.y) * uRes.y);
  y -= uMouse.z * 24.0 / uRes.y * exp(-dot(d, d) / 48000.0);
  return y;
}

void main() {
  float e = 0.004;
  float x = aPos.x;
  float y = lineY(x);
  vec2 tangent = normalize(vec2(e * uRes.x, (lineY(x + e) - lineY(x - e)) * uRes.y));
  vec2 normal = vec2(-tangent.y, tangent.x);
  vec2 px = vec2((x * 0.5 + 0.5) * uRes.x, y * uRes.y)
    + normal * aPos.y * ${RIBBON_HALF_WIDTH.toFixed(1)};
  vOffset = aPos.y * ${RIBBON_HALF_WIDTH.toFixed(1)};
  vX = x;
  gl_Position = vec4(px.x / uRes.x * 2.0 - 1.0, 1.0 - px.y / uRes.y * 2.0, 0.0, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
precision mediump float;
uniform float uAlpha, uWidth, uDpr;
varying float vOffset;
varying float vX;

void main() {
  float d = abs(vOffset);
  float aa = 0.5 / uDpr;
  float core = 1.0 - smoothstep(uWidth * 0.5 - aa, uWidth * 0.5 + aa, d);
  float glow = 0.2 * exp(-d * d / 9.0) * (1.0 - smoothstep(5.0, 7.0, d));
  float edge = 0.4 + 0.6 * exp(-2.0 * vX * vX);
  float a = (core + glow) * uAlpha * edge;
  gl_FragColor = vec4(vec3(0.561, 0.863, 0.812) * a, a);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

export type SwellRenderer = {
  start(): void;
  stop(): void;
  resize(params: SwellParams): void;
  /** x and y are 0..1 within the hero; null eases the effect away. */
  point(position: { x: number; y: number } | null): void;
  destroy(): void;
};

/**
 * Returns null when WebGL is missing or software-only. `onGiveUp` fires if the
 * context is lost or the device can't keep up, so the caller can show the SVG.
 */
export function createSwellRenderer(
  canvas: HTMLCanvasElement,
  initialParams: SwellParams,
  onGiveUp: () => void,
): SwellRenderer | null {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;

  const program = gl.createProgram()!;
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const vertices = new Float32Array((SEGMENTS + 1) * 4);
  for (let i = 0; i <= SEGMENTS; i++) {
    const x = -1.03 + (2.06 * i) / SEGMENTS;
    vertices.set([x, -1, x, 1], i * 4);
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    res: u("uRes"),
    t: u("uT"),
    time: u("uTime"),
    amp: u("uAmp"),
    freq: u("uFreq"),
    mouse: u("uMouse"),
    alpha: u("uAlpha"),
    width: u("uWidth"),
    dpr: u("uDpr"),
  };

  let params = initialParams;
  let maxDpr = 2;
  let time = REST_TIME; // begins in the SVG's pose, so the handover is seamless
  let frame = 0;
  let last = 0;
  let slowTime = 0;
  let sampled = 0;
  const mouse = { x: 0, y: baseline(0.5), strength: 0 };
  const target = { ...mouse };

  function resize(next: SwellParams) {
    params = next;
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.uniform2f(uniforms.res, w, h);
    gl!.uniform1f(uniforms.dpr, dpr);
    gl!.uniform1f(uniforms.amp, params.amp);
    gl!.uniform1f(uniforms.freq, params.freq);
    draw();
  }

  function draw() {
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.uniform1f(uniforms.time, time);
    gl!.uniform3f(uniforms.mouse, mouse.x, mouse.y, mouse.strength);
    for (let i = 0; i < params.lines; i++) {
      const line = lineStyle(i, params.lines);
      gl!.uniform1f(uniforms.t, line.t);
      gl!.uniform1f(uniforms.alpha, line.alpha);
      gl!.uniform1f(uniforms.width, line.width);
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, (SEGMENTS + 1) * 2);
    }
  }

  /** Every 60 frames: too slow means fewer pixels, then the static SVG. */
  function watchFrameRate(ms: number) {
    slowTime += ms;
    if (++sampled < 60) return;
    const average = slowTime / sampled;
    slowTime = sampled = 0;
    if (average < 24) return;
    if (maxDpr > 1) {
      maxDpr = 1;
      resize(params);
    } else if (average > 45) {
      stop();
      onGiveUp();
    }
  }

  function tick(now: number) {
    const elapsed = last ? now - last : 16;
    last = now;
    watchFrameRate(elapsed);
    const dt = Math.min(elapsed, 50) / 1000;
    time += dt;
    const k = 1 - Math.exp(-dt * 2.2);
    mouse.x += (target.x - mouse.x) * k;
    mouse.y += (target.y - mouse.y) * k;
    mouse.strength += (target.strength - mouse.strength) * k;
    draw();
    if (frame) frame = requestAnimationFrame(tick);
  }

  function start() {
    if (frame) return;
    last = 0;
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function onLost() {
    stop();
    onGiveUp();
  }
  canvas.addEventListener("webglcontextlost", onLost);

  resize(params);

  return {
    start,
    stop,
    resize,
    point(position) {
      target.strength = position ? 1 : 0;
      if (!position) return;
      target.x = position.x * 2 - 1;
      target.y = position.y;
      // Coming from rest, begin where the cursor is instead of sweeping over.
      if (mouse.strength < 0.02) {
        mouse.x = target.x;
        mouse.y = target.y;
      }
    },
    destroy() {
      stop();
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
