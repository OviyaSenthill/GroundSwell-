/**
 * Brings the hero illustration to life. Each SVG layer is rasterised once, at
 * screen resolution, into a texture; the shader then bends the layers slowly.
 * That is three texture reads per pixel, so frames stay cheap.
 */

const VERTEX = /* glsl */ `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uBack, uWave, uFront;
uniform vec2 uRes;      // css px
uniform vec2 uPad;      // css px of spare image around the canvas
uniform float uUnit;    // css px per 1000 artboard units
uniform float uTime, uBuild;
uniform vec3 uMouse;    // css px, and strength

vec4 layer(sampler2D image, vec2 px, vec2 offset) {
  return texture2D(image, (px - offset + uPad) / (uRes + 2.0 * uPad));
}

void main() {
  vec2 px = vUv * uRes;
  // Artboard coordinates, measured from the bottom right.
  vec2 art = (px - uRes) / uUnit * 1000.0;
  float height = clamp(-art.y / 900.0, 0.0, 1.0);
  float t = uTime;

  // The wave gathers: it leans toward the shore and draws back, while
  // slow ripples run up the face. Movement grows with height.
  vec2 wave = vec2(
    -13.0 * sin(t * 0.42) * height * height + 5.0 * sin(art.y * 0.011 + t * 0.8) * height,
    -8.0 * sin(t * 0.42 + 0.9) * height + 4.0 * sin(art.x * 0.012 - t * 0.7)
  );
  // The lip nods a little more than the body.
  float lip = exp(-dot(art - vec2(-520.0, -590.0), art - vec2(-520.0, -590.0)) / 32000.0);
  wave += lip * vec2(-5.0 * sin(t * 0.6), 9.0 * sin(t * 0.6 + 0.5));

  vec2 front = vec2(30.0 * sin(t * 0.21), 8.0 * sin(art.x * 0.0062 + t * 0.62) + 3.0 * sin(t * 0.5));
  vec2 back = vec2(14.0 * sin(t * 0.16 + 1.0), 4.0 * sin(art.x * 0.008 - t * 0.4) * step(-260.0, art.y));

  // Cursor: parallax by depth, and the water lifts softly beneath it.
  vec2 lean = (uMouse.xy / uRes - 0.5) * uMouse.z;
  vec2 d = (px - uMouse.xy) / uUnit * 1000.0;
  float lift = -13.0 * uMouse.z * exp(-dot(d, d) / 26000.0);

  float k = uUnit / 1000.0;
  vec4 c = layer(uBack, px, (back * uBuild + lean * 7.0) * k);
  vec4 w = layer(uWave, px, (wave * uBuild + lean * -12.0 + vec2(0.0, lift)) * k);
  vec4 f = layer(uFront, px, (front * uBuild + lean * -24.0 + vec2(0.0, lift * 0.7)) * k);
  c = w + c * (1.0 - w.a);
  gl_FragColor = f + c * (1.0 - f.a);
}
`;

/** Spare image, in artboard units, so moving layers never show an edge. */
const PAD = 70;

/** Some browsers ignore failIfMajorPerformanceCaveat, so check by name too. */
function isSoftwareRendered(gl: WebGLRenderingContext) {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(name));
}

export type WaveRenderer = {
  start(): void;
  stop(): void;
  /** Re-rasterises the layers for the current size. */
  resize(): void;
  /** Position in css px within the hero; null eases the effect away. */
  point(position: { x: number; y: number } | null): void;
  destroy(): void;
};

/**
 * Returns null when WebGL is missing or software-only. `onGiveUp` fires if the
 * context is lost or the device can't keep up; the caller then shows the SVGs.
 */
export function createWaveRenderer(
  canvas: HTMLCanvasElement,
  layers: HTMLImageElement[],
  onGiveUp: () => void,
): WaveRenderer | null {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl || isSoftwareRendered(gl)) return null;

  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    res: u("uRes"),
    pad: u("uPad"),
    unit: u("uUnit"),
    time: u("uTime"),
    build: u("uBuild"),
    mouse: u("uMouse"),
  };

  const textures = ["uBack", "uWave", "uFront"].map((name, i) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(u(name), i);
    return texture;
  });
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const maxTexture = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;

  let maxDpr = 2;
  let drawnAt = "";
  let time = 0;
  let frame = 0;
  let last = 0;
  let slowTime = 0;
  let sampled = 0;
  const mouse = { x: 0, y: 0, strength: 0 };
  const target = { ...mouse };

  function resize() {
    const box = canvas.getBoundingClientRect();
    const key = `${box.width}x${box.height}@${window.devicePixelRatio}/${maxDpr}`;
    if (!box.width || !box.height || key === drawnAt) return;
    drawnAt = key;

    // The <img> elements are already placed by CSS; copy that placement.
    const place = layers[0].getBoundingClientRect();
    const unit = place.height / 1.16;
    const pad = (PAD * unit) / 1000;
    const w = box.width + 2 * pad;
    const h = box.height + 2 * pad;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr, maxTexture / w, maxTexture / h);

    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    const sheet = document.createElement("canvas");
    sheet.width = Math.round(w * dpr);
    sheet.height = Math.round(h * dpr);
    const ctx = sheet.getContext("2d");
    if (!ctx) return;
    layers.forEach((image, i) => {
      ctx.clearRect(0, 0, sheet.width, sheet.height);
      ctx.drawImage(
        image,
        (place.left - box.left + pad) * dpr,
        (place.top - box.top + pad) * dpr,
        place.width * dpr,
        place.height * dpr,
      );
      gl!.activeTexture(gl!.TEXTURE0 + i);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, sheet);
    });
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.uniform2f(uniforms.res, box.width, box.height);
    gl!.uniform2f(uniforms.pad, pad, pad);
    gl!.uniform1f(uniforms.unit, unit);
    draw();
  }

  function draw() {
    gl!.uniform1f(uniforms.time, time);
    // Starts exactly on the static picture, then gathers over six seconds.
    const k = Math.min(1, time / 6);
    gl!.uniform1f(uniforms.build, k * k * (3 - 2 * k));
    gl!.uniform3f(uniforms.mouse, mouse.x, mouse.y, mouse.strength);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  /** Every 30 frames: too slow means fewer pixels, then the static picture. */
  function watchFrameRate(ms: number) {
    slowTime += ms;
    if (++sampled < 30) return;
    const average = slowTime / sampled;
    slowTime = sampled = 0;
    if (average < 24) return;
    if (maxDpr > 1) {
      maxDpr = 1;
      resize();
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

  resize();

  return {
    start,
    stop,
    resize,
    point(position) {
      target.strength = position ? 1 : 0;
      if (!position) return;
      Object.assign(target, position);
      // Coming from rest, begin at the cursor instead of sweeping over.
      if (mouse.strength < 0.02) Object.assign(mouse, position);
    },
    destroy() {
      stop();
      canvas.removeEventListener("webglcontextlost", onLost);
      textures.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
