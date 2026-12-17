"use client";
import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * WebGL living background for the motion reel: a raw-WebGL (no three.js,
 * no dependencies) fullscreen fragment shader — flowing fbm noise /
 * aurora gradient over a soft cyclorama horizon glow. The palette lerps
 * smoothly to each card's colours as the reel advances, and the pointer
 * gently warps the field (parallax distortion).
 *
 * Fallbacks are structural: the canvas sits on top of the existing CSS
 * colour field and only fades in once a frame has drawn, so no-WebGL,
 * context loss, or prefers-reduced-motion (parent passes `active=false`
 * via `reduce`) simply leaves the CSS gradient. Canvas is aria-hidden
 * and pointer-events-none; the reel's controls are untouched.
 *
 * Tweak: palette per card lives in MotionReel.tsx (`shader` stops);
 * the look lives in FRAG below.
 */

export type ShaderPalette = {
  /** Gradient stops, top → middle → bottom, as [r,g,b] in 0..1. */
  top: [number, number, number];
  mid: [number, number, number];
  bottom: [number, number, number];
  /** Horizon glow colour. */
  glow: [number, number, number];
};

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_res;
uniform vec2 u_pointer;   // -1..1, smoothed, y up
uniform vec3 u_top;
uniform vec3 u_mid;
uniform vec3 u_bottom;
uniform vec3 u_glow;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.55;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y);

  // Pointer parallax: gentle warp strongest near the pointer.
  vec2 ptr = vec2((u_pointer.x * 0.5 + 0.5) * aspect, u_pointer.y * 0.5 + 0.5);
  float pd = length(p - ptr);
  float warp = exp(-pd * pd * 2.2) * 0.16;
  vec2 q = p + (p - ptr) * warp + u_pointer * vec2(0.03, 0.02);

  float t = u_time * 0.045;
  // Domain-warped fbm: slow aurora flow.
  vec2 flow = vec2(
    fbm(q * 1.6 + vec2(t, -t * 0.7)),
    fbm(q * 1.6 + vec2(-t * 0.8, t * 0.6) + 4.7)
  );
  float n = fbm(q * 1.9 + flow * 1.7 + vec2(0.0, -t));

  // Vertical colour field, displaced by the noise so bands breathe.
  float g = clamp(uv.y + (n - 0.5) * 0.55, 0.0, 1.0);
  vec3 col = mix(u_bottom, u_mid, smoothstep(0.0, 0.55, g));
  col = mix(col, u_top, smoothstep(0.5, 1.0, g));

  // Aurora sheen: brighten where the flow folds.
  float sheen = smoothstep(0.55, 0.95, n) * 0.28;
  col += u_glow * sheen;

  // Cyclorama horizon glow, aligned with the CSS floor line (~21% up).
  float horizon = exp(-abs(uv.y - 0.21) * 9.0);
  col += u_glow * horizon * 0.32;
  // Soft pool of light under the hero object.
  float pool = exp(-pow(length(vec2((uv.x - 0.5) * aspect, (uv.y - 0.24) * 2.6)), 2.0) * 2.4);
  col += u_glow * pool * 0.22;

  // Gentle vignette keeps edges calm and type readable.
  float vig = smoothstep(1.25, 0.45, length(uv - vec2(0.5, 0.55)));
  col *= mix(0.82, 1.0, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

type Props = {
  palette: ShaderPalette;
  /** Run the RAF loop (in view, tab visible, motion allowed). */
  active: boolean;
  /** Shared pointer position, -1..1 with y up; written by the parent. */
  pointerRef: RefObject<{ x: number; y: number }>;
};

export default function ShaderField({ palette, active, pointerRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paletteRef = useRef(palette);
  paletteRef.current = palette;
  const activeRef = useRef(active);
  activeRef.current = active;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    }) as WebGLRenderingContext | null;
    if (!gl) return; // No WebGL → CSS colour field underneath remains.

    let raf = 0;
    let disposed = false;
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let uniforms: Record<string, WebGLUniformLocation | null> = {};
    // Current (lerping) palette + pointer, seeded from the first card.
    const cur: ShaderPalette = {
      top: [...paletteRef.current.top],
      mid: [...paletteRef.current.mid],
      bottom: [...paletteRef.current.bottom],
      glow: [...paletteRef.current.glow],
    };
    const ptr = { x: 0, y: 0 };
    const start = performance.now();
    let last = start;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const init = () => {
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return false;
      program = gl.createProgram();
      if (!program) return false;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
      gl.useProgram(program);
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      // Fullscreen triangle.
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, "a_pos");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      uniforms = {};
      for (const name of ["u_time", "u_res", "u_pointer", "u_top", "u_mid", "u_bottom", "u_glow"]) {
        uniforms[name] = gl.getUniformLocation(program, name);
      }
      return true;
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      const cap = w < 640 ? 1.25 : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, cap);
      const cw = Math.max(1, Math.round(w * dpr));
      const ch = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const lerp3 = (a: [number, number, number], b: [number, number, number], k: number) => {
      a[0] += (b[0] - a[0]) * k;
      a[1] += (b[1] - a[1]) * k;
      a[2] += (b[2] - a[2]) * k;
    };

    const frame = (now: number) => {
      if (disposed) return;
      raf = requestAnimationFrame(frame);
      if (!activeRef.current || !program) {
        last = now;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      resize();
      // Frame-rate independent smoothing toward the card palette/pointer.
      const k = 1 - Math.exp(-dt * 2.6);
      const target = paletteRef.current;
      lerp3(cur.top, target.top, k);
      lerp3(cur.mid, target.mid, k);
      lerp3(cur.bottom, target.bottom, k);
      lerp3(cur.glow, target.glow, k);
      const pk = 1 - Math.exp(-dt * 3.5);
      ptr.x += (pointerRef.current.x - ptr.x) * pk;
      ptr.y += (pointerRef.current.y - ptr.y) * pk;

      gl.uniform1f(uniforms.u_time, (now - start) / 1000);
      gl.uniform2f(uniforms.u_res, canvas.width, canvas.height);
      gl.uniform2f(uniforms.u_pointer, ptr.x, ptr.y);
      gl.uniform3fv(uniforms.u_top, cur.top);
      gl.uniform3fv(uniforms.u_mid, cur.mid);
      gl.uniform3fv(uniforms.u_bottom, cur.bottom);
      gl.uniform3fv(uniforms.u_glow, cur.glow);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      setReady((r) => r || true);
    };

    const onLost = (e: Event) => {
      e.preventDefault(); // Allow restore; CSS field shows meanwhile.
      cancelAnimationFrame(raf);
      setReady(false);
    };
    const onRestored = () => {
      if (disposed) return;
      if (init()) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    if (!init()) return; // Shader failed → CSS fallback.
    resize();
    raf = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
    // Mount once; palette/active/pointer flow through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      data-webgl="shader-field"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ opacity: ready ? 1 : 0, transition: "opacity 700ms ease" }}
    />
  );
}
