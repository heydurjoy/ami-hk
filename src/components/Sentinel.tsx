"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { motion } from "motion/react";

/**
 * SENTINEL — abstract guardian core for the AMI HK hero reel.
 * A robotic sentinel head/core built from raw WebGL particles plus
 * wireframe HUD rings (no three.js, no dependencies, no face — two
 * abstract sensor optics only), floating over the ShaderField colour
 * field. It persists across reel cards: colour and HUD mode morph per
 * capability while the geometry stays assembled.
 *
 * Interactions:
 *  - Entrance: particles assemble from scatter with per-particle
 *    stagger + overshoot easing (optics ignite last).
 *  - Gaze: head tilt + optic shift follow the reel pointer (shared
 *    pointerRef) through an under-damped spring, so it lags and
 *    overshoots; idle breathing/bob, periodic optic blink/pulse,
 *    HUD rings counter-rotate.
 *  - Scan: the centre button runs a radar pulse — expanding scan
 *    rings, a wavefront that pushes particles out and lets them
 *    reassemble, and a mono HUD status sequence (capability labels,
 *    no metrics). The button stops propagation so it never advances
 *    the reel; the status is announced via aria-live only on a
 *    manual scan.
 *  - Scroll: particles disperse/parallax as the hero scrolls away
 *    (passive scroll listener, no scroll trap).
 *
 * Fallbacks are structural: the canvas only fades in after a frame
 * draws, so no-WebGL / shader failure / context loss simply hides it
 * and the shader hero + HUD text remain (the scan button still
 * updates status text). Reduced motion renders one static assembled
 * frame — no gaze, bob, blink or scan animation — and a scan updates
 * the status text instantly. Pauses off-screen (IntersectionObserver)
 * and when the tab is hidden (parent `active`). DPR capped at 1.5;
 * particle count adapts (~900 desktop / ~450 small screens).
 * Canvas and HUD microcopy are aria-hidden; the button is labelled.
 */

type Props = {
  /** Card title, used in the scan-complete status. */
  title: string;
  /** Idle HUD label, e.g. "MODE · SOC / SIEM / SOR". */
  mode: string;
  /** Status sequence shown during a manual scan (labels, no metrics). */
  statuses: string[];
  /** Core/particle colour, [r,g,b] 0..1; lerped between cards. */
  color: [number, number, number];
  /** Hot colour optics/core/wavefront flash toward (white on dark
   *  cards, deep navy on the light outro). */
  hot: [number, number, number];
  /** Light background card: normal blending instead of additive. */
  light?: boolean;
  reduce: boolean;
  /** Tab visible (parent); off-screen pausing is handled internally. */
  active: boolean;
  /** Shared reel pointer, -1..1 with y up; written by the parent. */
  pointerRef: RefObject<{ x: number; y: number }>;
};

/* ------------------------------------------------------------------ */
/* Shaders                                                             */
/* ------------------------------------------------------------------ */

// Particle kinds (a_meta.x): 0 body, 1 optic, 2 core, 3 orbit ring A,
// 4 orbit ring B, 5 HUD dial ticks, 6 scan ring, 7 ambient dust.
const VERT = `
attribute vec2 a_target;
attribute vec2 a_scatter;
attribute vec4 a_meta; // kind, seed, entrance delay, size
uniform float u_time;
uniform float u_entrance; // 0..1 overall assembly progress
uniform float u_scan;     // -1 inactive, else 0..1 scan progress
uniform float u_scroll;   // 0..1 scroll-away disperse
uniform float u_blink;    // 0..1 optic blink envelope
uniform float u_pulse;    // 0..1 core/optic pulse
uniform float u_dpr;
uniform float u_point_scale;
uniform float u_alpha_mul;
uniform vec2 u_pointer;   // gaze, spring-smoothed, -1..1 y up
uniform vec2 u_scale;     // aspect fit for the unit square
uniform vec3 u_color;
uniform vec3 u_hot;
varying vec4 v_color;

vec2 rot(vec2 p, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(p.x * c - p.y * s, p.x * s + p.y * c);
}

void main() {
  float kind = a_meta.x;
  float seed = a_meta.y;
  float delay = a_meta.z;
  float size = a_meta.w;
  vec2 p = a_target;
  float alpha = 0.95;
  float bright = 0.28;

  float is_head = step(kind, 2.5);
  float is_optic = step(0.5, kind) * step(kind, 1.5);
  float is_core = step(1.5, kind) * step(kind, 2.5);
  float is_scan = step(5.5, kind) * step(kind, 6.5);
  float is_dust = step(6.5, kind);

  if (kind > 2.5 && kind < 3.5) {
    // Orbit ring A: wide ellipse, clockwise.
    p = rot(p, u_time * 0.35);
    p = vec2(p.x * 0.94, p.y * 0.30 - 0.05);
    alpha = 0.8;
  } else if (kind > 3.5 && kind < 4.5) {
    // Orbit ring B: tighter tilted ellipse, counter-rotating.
    p = rot(p, -u_time * 0.22 + 1.3);
    p = vec2(p.x * 0.82, p.y * 0.42);
    p = rot(p, -0.28);
    alpha = 0.7;
  } else if (kind > 4.5 && kind < 5.5) {
    // HUD dial ticks: near-circular, very slow drift.
    p = rot(p, u_time * 0.05);
    alpha = 0.75;
  } else if (is_scan > 0.5) {
    // Two expanding radar rings (split by seed).
    float ring_r = u_scan * (seed < 0.5 ? 1.3 : 0.92);
    p = normalize(a_target) * ring_r;
    p.y *= 0.82;
    alpha = u_scan < 0.0 ? 0.0 : (1.0 - u_scan) * 0.9;
    bright = 0.65;
  } else if (is_dust > 0.5) {
    alpha = 0.35;
    bright = 0.0;
  }

  if (is_head > 0.5) {
    // Breathing + bob, then gaze tilt (rotation + shift).
    float breathe = 1.0 + sin(u_time * 1.4) * 0.008;
    p *= breathe;
    p = rot(p, u_pointer.x * 0.055);
    p += vec2(u_pointer.x * 0.035, u_pointer.y * 0.025);
    p.y += sin(u_time * 0.9) * 0.018;
  } else if (is_scan < 0.5) {
    p.y += sin(u_time * 0.9) * 0.007;
  }

  if (is_optic > 0.5) {
    // Optics shift further than the head (gaze), squash on blink.
    p += u_pointer * vec2(0.05, 0.035);
    p.y = mix(p.y, 0.08 + u_pointer.y * 0.06, u_blink * 0.85);
    alpha = 1.0;
    bright = 0.55 + u_pulse * 0.35;
  }
  if (is_core > 0.5) {
    vec2 centre = vec2(0.0, -0.34);
    p = centre + (p - centre) * (1.0 + u_pulse * 0.09);
    alpha = 1.0;
    bright = 0.3 + u_pulse * 0.55;
  }

  // Idle micro-drift (dust drifts most; rings stay clean).
  if (is_head > 0.5 || is_dust > 0.5) {
    float drift = is_dust > 0.5 ? 0.016 : 0.005;
    p += drift * vec2(sin(u_time * 1.3 + seed * 43.0),
                      cos(u_time * 1.1 + seed * 37.0));
  }

  // Entrance assembly: scatter -> target, staggered, overshoot ease.
  float lt = clamp((u_entrance - delay * 0.55) / 0.45, 0.0, 1.0);
  float d = lt - 1.0;
  float ease = 1.0 + 2.4 * d * d * d + 1.4 * d * d;
  p = mix(a_scatter, p, ease);
  alpha *= smoothstep(0.0, 0.25, lt);

  // Scan wavefront: radial impulse + flash as the front passes,
  // plus a gentle burst-and-reassemble swell.
  if (u_scan >= 0.0 && is_scan < 0.5) {
    float dist = length(p);
    vec2 dir = dist > 0.001 ? p / dist
                             : vec2(cos(seed * 6.283), sin(seed * 6.283));
    float wave_d = (dist - u_scan * 1.35) * 5.5;
    float wave = exp(-wave_d * wave_d);
    p += dir * (wave * 0.14 + sin(3.14159 * u_scan) * 0.05 * (0.5 + seed));
    bright += wave * 0.7;
  }

  // Scroll-away disperse + parallax lift.
  if (u_scroll > 0.0) {
    vec2 radial = normalize(p + vec2(0.0001));
    vec2 seeded = vec2(cos(seed * 6.283), sin(seed * 6.283));
    vec2 dir = normalize(mix(seeded, radial, 0.6));
    p += dir * u_scroll * u_scroll * (0.35 + seed * 0.75);
    p.y += u_scroll * 0.18;
    alpha *= 1.0 - u_scroll * 0.8;
  }

  vec3 col = mix(u_color, u_hot, clamp(bright, 0.0, 1.0));
  v_color = vec4(col, alpha * u_alpha_mul);

  float ps = size * u_point_scale * u_dpr * (0.6 + 0.4 * lt);
  ps *= 1.0 + (is_optic + is_core) * u_pulse * 0.22;
  gl_PointSize = clamp(ps, 1.0, 64.0);
  gl_Position = vec4(p * u_scale * 0.94, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;
varying vec4 v_color;
uniform float u_is_point;
void main() {
  float a = v_color.a;
  if (u_is_point > 0.5) {
    float d = length(gl_PointCoord - 0.5);
    a *= 1.0 - smoothstep(0.1, 0.5, d);
    a += v_color.a * (1.0 - smoothstep(0.0, 0.18, d)) * 0.6;
  }
  gl_FragColor = vec4(v_color.rgb, a);
}
`;

/* ------------------------------------------------------------------ */
/* Geometry: sentinel silhouette sampled into particles + wireframe    */
/* ------------------------------------------------------------------ */

// Angular helmet/shield outline, y up, roughly -0.9..0.8.
const HEAD: [number, number][] = [
  [-0.52, 0.18], [-0.48, 0.52], [-0.3, 0.72], [0, 0.8], [0.3, 0.72],
  [0.48, 0.52], [0.52, 0.18], [0.4, -0.28], [0.18, -0.55], [0, -0.66],
  [-0.18, -0.55], [-0.4, -0.28],
];
const INNER: [number, number][] = HEAD.map(([x, y]) => [x * 0.8, y * 0.82 + 0.03]);
const COLLAR: [number, number][] = [
  [-0.3, -0.76], [0.3, -0.76], [0.2, -0.9], [-0.2, -0.9],
];
const OPTIC_Y = 0.08;
const CORE: [number, number] = [0, -0.34];

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Particle = {
  x: number; y: number; sx: number; sy: number;
  kind: number; seed: number; delay: number; size: number;
};

function buildParticles(count: number): Float32Array {
  const rand = mulberry32(0x5eed);
  const out: Particle[] = [];
  const scatter = (): [number, number] => {
    const a = rand() * Math.PI * 2;
    const r = 0.75 + rand() * 0.85;
    return [Math.cos(a) * r, Math.sin(a) * r * 0.85];
  };
  const push = (
    x: number, y: number, kind: number, delay: number, size: number,
    fixedScatter = false, seedOverride?: number,
  ) => {
    const [sx, sy] = fixedScatter ? [x, y] : scatter();
    out.push({
      x, y, sx, sy, kind,
      seed: seedOverride ?? rand(),
      delay,
      size: size * (0.8 + rand() * 0.45),
    });
  };
  const jitter = (amt: number) => (rand() + rand() - 1) * amt;

  const samplePolygon = (pts: [number, number][], n: number, kind: number,
    delay: () => number, size: number, jit: number) => {
    const segs: { a: [number, number]; b: [number, number]; len: number }[] = [];
    let total = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segs.push({ a, b, len });
      total += len;
    }
    for (let i = 0; i < n; i++) {
      let pick = rand() * total;
      let seg = segs[segs.length - 1];
      for (const s of segs) {
        if (pick <= s.len) { seg = s; break; }
        pick -= s.len;
      }
      const t = rand();
      push(
        seg.a[0] + (seg.b[0] - seg.a[0]) * t + jitter(jit),
        seg.a[1] + (seg.b[1] - seg.a[1]) * t + jitter(jit),
        kind, delay(), size,
      );
    }
  };
  const sampleSegment = (a: [number, number], b: [number, number],
    kind: number, delay: number, size: number, jit = 0.004) => {
    const t = rand();
    push(a[0] + (b[0] - a[0]) * t + jitter(jit),
         a[1] + (b[1] - a[1]) * t + jitter(jit), kind, delay, size);
  };

  const n = (frac: number) => Math.round(count * frac);

  // Head outline + inner faceplate.
  samplePolygon(HEAD, n(0.2), 0, () => 0.05 + rand() * 0.4, 2.4, 0.006);
  samplePolygon(INNER, n(0.1), 0, () => 0.2 + rand() * 0.35, 2.0, 0.005);

  // Structural detail: brow, ridge, vents, ear modules, collar, crest.
  for (let i = 0, total = n(0.12); i < total; i++) {
    const pick = rand();
    const delay = 0.25 + rand() * 0.35;
    const side = rand() < 0.5 ? -1 : 1;
    if (pick < 0.18) {
      // Brow arc (quadratic bezier).
      const t = rand();
      const x = (1 - t) * (1 - t) * -0.4 + t * t * 0.4;
      const y = (1 - t) * (1 - t) * 0.3 + 2 * (1 - t) * t * 0.38 + t * t * 0.3;
      push(x + jitter(0.004), y + jitter(0.004), 0, delay, 2.1);
    } else if (pick < 0.32) {
      sampleSegment([0, 0.76], [0, -0.6], 0, delay, 1.9, 0.003);
    } else if (pick < 0.5) {
      const off = rand() < 0.5 ? 0 : 0.09;
      sampleSegment([side * 0.4, -0.1 - off], [side * 0.22, -0.4 - off], 0, delay, 2.0);
    } else if (pick < 0.64) {
      const x = side * (rand() < 0.5 ? 0.56 : 0.61);
      sampleSegment([x, -0.1], [x, 0.24], 0, delay, 2.1, 0.003);
    } else if (pick < 0.82) {
      samplePolygon(COLLAR, 1, 0, () => delay, 2.1, 0.004);
    } else if (pick < 0.92) {
      // Crest ticks above the dome.
      const a = ((55 + Math.floor(rand() * 8) * 10) * Math.PI) / 180;
      const k = 0.96 + rand() * 0.1;
      push(Math.cos(a) * 0.58 * k, Math.sin(a) * 0.88 * k, 0, delay, 2.2);
    } else {
      sampleSegment([side * 0.44, 0.18], [side * 0.34, -0.3], 0, delay, 1.9);
    }
  }

  // Sensor optics: ring + dense disc per side; ignite last.
  for (let i = 0, total = n(0.1); i < total; i++) {
    const cx = (i % 2 === 0 ? -1 : 1) * 0.21;
    const a = rand() * Math.PI * 2;
    if (rand() < 0.55) {
      const r = 0.085 + jitter(0.006);
      push(cx + Math.cos(a) * r, OPTIC_Y + Math.sin(a) * r, 1,
        0.55 + rand() * 0.3, 2.8);
    } else {
      const r = 0.08 * Math.sqrt(rand());
      push(cx + Math.cos(a) * r, OPTIC_Y + Math.sin(a) * r, 1,
        0.55 + rand() * 0.3, 3.4);
    }
  }

  // Core: concentric diamonds + hot centre + cardinal ticks.
  for (let i = 0, total = n(0.1); i < total; i++) {
    const pick = rand();
    const delay = 0.45 + rand() * 0.35;
    if (pick < 0.65) {
      const r = pick < 0.25 ? 0.17 : pick < 0.45 ? 0.12 : 0.07;
      const edge = Math.floor(rand() * 4);
      const verts: [number, number][] = [[0, r * 1.15], [r, 0], [0, -r * 1.15], [-r, 0]];
      const a = verts[edge];
      const b = verts[(edge + 1) % 4];
      const t = rand();
      push(CORE[0] + a[0] + (b[0] - a[0]) * t + jitter(0.004),
           CORE[1] + a[1] + (b[1] - a[1]) * t + jitter(0.004), 2, delay, 2.7);
    } else if (pick < 0.9) {
      const a = rand() * Math.PI * 2;
      const r = 0.04 * Math.sqrt(rand());
      push(CORE[0] + Math.cos(a) * r, CORE[1] + Math.sin(a) * r, 2, delay, 3.4);
    } else {
      const a = Math.floor(rand() * 4) * (Math.PI / 2);
      const r = 0.2 + rand() * 0.05;
      push(CORE[0] + Math.cos(a) * r, CORE[1] + Math.sin(a) * r * 1.15, 2, delay, 2.4);
    }
  }

  // HUD orbit rings (unit circle; shader rotates + tilts them).
  for (let i = 0, total = n(0.2); i < total; i++) {
    const a = rand() * Math.PI * 2;
    const r = 1 + jitter(0.01);
    push(Math.cos(a) * r, Math.sin(a) * r, i % 20 < 11 ? 3 : 4,
      0.3 + rand() * 0.4, 1.9);
  }

  // HUD dial ticks.
  for (let i = 0, total = n(0.05); i < total; i++) {
    const a = (Math.floor(rand() * 36) * 10 + jitter(0.6)) * (Math.PI / 180);
    const r = 0.93 + rand() * 0.06;
    push(Math.cos(a) * r, Math.sin(a) * r, 5, 0.35 + rand() * 0.35, 2.2);
  }

  // Scan-ring particles (invisible until a scan runs).
  for (let i = 0, total = n(0.07); i < total; i++) {
    const a = (i / total) * Math.PI * 2;
    push(Math.cos(a), Math.sin(a), 6, 0, 2.8, true,
      (i % 2 === 0 ? 0.25 : 0.75) + rand() * 0.1);
  }

  // Ambient dust.
  for (let i = 0, total = n(0.06); i < total; i++) {
    const a = rand() * Math.PI * 2;
    const r = 0.5 + rand() * 0.6;
    push(Math.cos(a) * r, Math.sin(a) * r * 0.9, 7, rand() * 0.5, 1.6);
  }

  const data = new Float32Array(out.length * 8);
  out.forEach((p, i) => {
    data.set([p.x, p.y, p.sx, p.sy, p.kind, p.seed, p.delay, p.size], i * 8);
  });
  return data;
}

type LineRange = { mode: "loop" | "strip" | "lines"; start: number; count: number };

function buildLines(): { data: Float32Array; ranges: LineRange[] } {
  const verts: number[] = [];
  const ranges: LineRange[] = [];
  const add = (mode: LineRange["mode"], pts: [number, number][], kind: number) => {
    const start = verts.length / 8;
    pts.forEach(([x, y], i) => {
      // Scatter = target (lines fade in); seed varies smoothly along the
      // primitive so scroll-disperse moves it coherently.
      verts.push(x, y, x, y, kind, pts.length > 1 ? i / (pts.length - 1) : 0, 0, 1);
    });
    ranges.push({ mode, start, count: pts.length });
  };
  const circle = (r: number, seg: number, cx = 0, cy = 0): [number, number][] =>
    Array.from({ length: seg }, (_, i) => {
      const a = (i / seg) * Math.PI * 2;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    });
  const diamond = (r: number): [number, number][] => [
    [CORE[0], CORE[1] + r * 1.15], [CORE[0] + r, CORE[1]],
    [CORE[0], CORE[1] - r * 1.15], [CORE[0] - r, CORE[1]],
  ];

  add("loop", HEAD, 0);
  add("loop", INNER, 0);
  add("loop", COLLAR, 0);
  // Brow arc + centre ridge + cheek vents + ear modules.
  add("strip", Array.from({ length: 17 }, (_, i) => {
    const t = i / 16;
    return [
      (1 - t) * (1 - t) * -0.4 + t * t * 0.4,
      (1 - t) * (1 - t) * 0.3 + 2 * (1 - t) * t * 0.38 + t * t * 0.3,
    ] as [number, number];
  }), 0);
  add("strip", [[0, 0.76], [0, -0.6]], 0);
  for (const side of [-1, 1]) {
    add("strip", [[side * 0.4, -0.1], [side * 0.22, -0.4]], 0);
    add("strip", [[side * 0.4, -0.19], [side * 0.22, -0.49]], 0);
    add("strip", [[side * 0.56, -0.1], [side * 0.56, 0.24]], 0);
    add("strip", [[side * 0.61, -0.1], [side * 0.61, 0.24]], 0);
    add("loop", circle(0.095, 40, side * 0.21, OPTIC_Y), 1);
  }
  add("loop", diamond(0.17), 2);
  add("loop", diamond(0.12), 2);
  // Orbit rings + dashed HUD dial.
  add("loop", circle(1, 140), 3);
  add("loop", circle(1, 140), 4);
  const dial: [number, number][] = [];
  for (let i = 0; i < 60; i++) {
    const a0 = (i / 60) * Math.PI * 2;
    const a1 = a0 + (Math.PI * 2) / 60 / 2;
    dial.push([Math.cos(a0) * 0.965, Math.sin(a0) * 0.965]);
    dial.push([Math.cos(a1) * 0.965, Math.sin(a1) * 0.965]);
  }
  add("lines", dial, 5);

  return { data: new Float32Array(verts), ranges };
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export default function Sentinel(props: Props) {
  const { title, mode, statuses, color, reduce } = props;
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef(props);
  propsRef.current = props;
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [live, setLive] = useState("");
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  // Shared with the GL loop: accumulated active time + scan start.
  const activeTimeRef = useRef(0);
  const scanStartRef = useRef<number | null>(null);
  const scrollTargetRef = useRef(0);
  const inViewRef = useRef(true);
  const dirtyRef = useRef(true); // reduced-motion redraw flag

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  // Card change: cancel any scan sequence, revert HUD to the new mode.
  // The aria-live region is deliberately untouched (no announcement).
  useEffect(() => {
    clearTimers();
    scanStartRef.current = null;
    setStatus(null);
    dirtyRef.current = true;
  }, [title]);

  useEffect(() => {
    dirtyRef.current = true;
  }, [props.light, reduce]);

  // Scroll-away progress (passive; Lenis still emits native scroll).
  useEffect(() => {
    const update = () => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      scrollTargetRef.current =
        rect.top < 0
          ? Math.min(1, -rect.top / Math.max(rect.height * 0.9, 1))
          : 0;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // Pause off-screen; redraw static frame when returning (reduce).
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        inViewRef.current = e.isIntersecting;
        if (e.isIntersecting) dirtyRef.current = true;
      },
      { threshold: 0.02 },
    );
    io.observe(el);
    const ro = new ResizeObserver(() => {
      dirtyRef.current = true;
    });
    ro.observe(el);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  // WebGL loop (mount once; props flow through refs).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    }) as WebGLRenderingContext | null;
    if (!gl) return; // No WebGL → HUD text + shader hero remain.

    const small =
      window.innerWidth < 640 ||
      (window.matchMedia("(pointer: coarse)").matches && window.innerWidth < 900);
    let particleCount = small ? 1500 : 2800;
    if ((navigator.hardwareConcurrency || 8) <= 4) {
      particleCount = Math.min(particleCount, 1800);
    }
    const particleData = buildParticles(particleCount);
    const lineData = buildLines();

    let raf = 0;
    let disposed = false;
    let readyDrawn = false;
    let program: WebGLProgram | null = null;
    let pointBuffer: WebGLBuffer | null = null;
    let lineBuffer: WebGLBuffer | null = null;
    let attribs = { target: -1, scatter: -1, meta: -1 };
    let uniforms: Record<string, WebGLUniformLocation | null> = {};
    const curColor: [number, number, number] = [...propsRef.current.color];
    const curHot: [number, number, number] = [...propsRef.current.hot];
    const gaze = { x: 0, y: 0, vx: 0, vy: 0 };
    let scrollCur = 0;
    let nextBlink = 2.8;
    let blinkStart = -10;
    let last = performance.now();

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

    const makeBuffer = (data: Float32Array) => {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return buf;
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
      pointBuffer = makeBuffer(particleData);
      lineBuffer = makeBuffer(lineData.data);
      attribs = {
        target: gl.getAttribLocation(program, "a_target"),
        scatter: gl.getAttribLocation(program, "a_scatter"),
        meta: gl.getAttribLocation(program, "a_meta"),
      };
      uniforms = {};
      for (const name of [
        "u_time", "u_entrance", "u_scan", "u_scroll", "u_blink", "u_pulse",
        "u_dpr", "u_point_scale", "u_alpha_mul", "u_is_point",
        "u_pointer", "u_scale", "u_color", "u_hot",
      ]) {
        uniforms[name] = gl.getUniformLocation(program, name);
      }
      return attribs.target >= 0 && attribs.scatter >= 0 && attribs.meta >= 0;
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return false;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cw = Math.max(1, Math.round(w * dpr));
      const ch = Math.max(1, Math.round(h * dpr));
      const changed = canvas.width !== cw || canvas.height !== ch;
      if (changed) {
        canvas.width = cw;
        canvas.height = ch;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      return changed;
    };

    const bind = (buf: WebGLBuffer | null) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(attribs.target);
      gl.vertexAttribPointer(attribs.target, 2, gl.FLOAT, false, 32, 0);
      gl.enableVertexAttribArray(attribs.scatter);
      gl.vertexAttribPointer(attribs.scatter, 2, gl.FLOAT, false, 32, 8);
      gl.enableVertexAttribArray(attribs.meta);
      gl.vertexAttribPointer(attribs.meta, 4, gl.FLOAT, false, 32, 16);
    };

    const lerp3 = (a: [number, number, number], b: [number, number, number], k: number) => {
      a[0] += (b[0] - a[0]) * k;
      a[1] += (b[1] - a[1]) * k;
      a[2] += (b[2] - a[2]) * k;
    };

    const draw = (opts: {
      time: number; entrance: number; scan: number; scroll: number;
      blink: number; pulse: number; pointer: { x: number; y: number };
    }) => {
      const parent = canvas.parentElement;
      const cssW = parent?.clientWidth || 1;
      const cssH = parent?.clientHeight || 1;
      const aspect = cssW / Math.max(cssH, 1);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      if (propsRef.current.light) {
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      } else {
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE); // additive glow on dark cards
      }
      gl.uniform1f(uniforms.u_time, opts.time);
      gl.uniform1f(uniforms.u_entrance, opts.entrance);
      gl.uniform1f(uniforms.u_scan, opts.scan);
      gl.uniform1f(uniforms.u_scroll, opts.scroll);
      gl.uniform1f(uniforms.u_blink, opts.blink);
      gl.uniform1f(uniforms.u_pulse, opts.pulse);
      gl.uniform1f(uniforms.u_dpr, canvas.width / cssW);
      gl.uniform1f(uniforms.u_point_scale,
        Math.min(2.4, Math.max(1.5, cssH / 210)));
      gl.uniform2f(uniforms.u_pointer, opts.pointer.x, opts.pointer.y);
      gl.uniform2f(uniforms.u_scale,
        Math.min(1, 1 / aspect), Math.min(1, aspect));
      gl.uniform3fv(uniforms.u_color, curColor);
      gl.uniform3fv(uniforms.u_hot, curHot);

      // Wireframe HUD geometry first, particles over it.
      gl.uniform1f(uniforms.u_is_point, 0);
      gl.uniform1f(uniforms.u_alpha_mul, 0.95);
      bind(lineBuffer);
      for (const range of lineData.ranges) {
        const mode =
          range.mode === "loop" ? gl.LINE_LOOP
          : range.mode === "strip" ? gl.LINE_STRIP
          : gl.LINES;
        gl.drawArrays(mode, range.start, range.count);
      }
      gl.uniform1f(uniforms.u_is_point, 1);
      gl.uniform1f(uniforms.u_alpha_mul, 1);
      bind(pointBuffer);
      gl.drawArrays(gl.POINTS, 0, particleData.length / 8);

      if (!readyDrawn) {
        readyDrawn = true;
        setReady(true);
      }
    };

    const frame = (now: number) => {
      if (disposed) return;
      raf = requestAnimationFrame(frame);
      const p = propsRef.current;
      const running =
        p.active && inViewRef.current &&
        document.visibilityState === "visible" && program;
      if (!running) {
        last = now;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const sizeChanged = resize();

      if (p.reduce) {
        // Static assembled sentinel; redraw only when something changed.
        const colourChanged =
          curColor.some((c, i) => Math.abs(c - p.color[i]) > 0.001) ||
          curHot.some((c, i) => Math.abs(c - p.hot[i]) > 0.001);
        if (!dirtyRef.current && !sizeChanged && !colourChanged) return;
        dirtyRef.current = false;
        curColor.splice(0, 3, ...p.color);
        curHot.splice(0, 3, ...p.hot);
        draw({
          time: 0.9, entrance: 1, scan: -1, scroll: 0,
          blink: 0, pulse: 0.5, pointer: { x: 0, y: 0 },
        });
        return;
      }

      activeTimeRef.current += dt;
      const t = activeTimeRef.current;

      // Gaze spring: under-damped, so it lags and overshoots.
      const tx = Math.max(-1, Math.min(1, p.pointerRef.current.x));
      const ty = Math.max(-1, Math.min(1, p.pointerRef.current.y));
      gaze.vx += ((tx - gaze.x) * 30 - gaze.vx * 7) * dt;
      gaze.vy += ((ty - gaze.y) * 30 - gaze.vy * 7) * dt;
      gaze.x = Math.max(-1.2, Math.min(1.2, gaze.x + gaze.vx * dt));
      gaze.y = Math.max(-1.2, Math.min(1.2, gaze.y + gaze.vy * dt));

      // Palette morph toward the current card.
      const k = 1 - Math.exp(-dt * 3.2);
      lerp3(curColor, p.color, k);
      lerp3(curHot, p.hot, k);

      scrollCur += (scrollTargetRef.current - scrollCur) *
        (1 - Math.exp(-dt * 5));

      // Occasional optic blink.
      if (t >= nextBlink) {
        blinkStart = t;
        nextBlink = t + 3.2 + Math.random() * 2.6;
      }
      const blinkPhase = (t - blinkStart) / 0.22;
      const blink = blinkPhase < 1 ? Math.sin(Math.PI * blinkPhase) : 0;

      let scan = -1;
      if (scanStartRef.current !== null) {
        scan = (t - scanStartRef.current) / 1.9;
        if (scan >= 1) {
          scan = -1;
          scanStartRef.current = null;
        }
      }

      draw({
        time: t,
        entrance: Math.min(t / 1.7, 1),
        scan,
        scroll: scrollCur,
        blink,
        pulse: 0.5 + 0.5 * Math.sin(t * 2.3),
        pointer: gaze,
      });
    };

    const onLost = (e: Event) => {
      e.preventDefault(); // Allow restore; HUD + shader hero remain.
      cancelAnimationFrame(raf);
      readyDrawn = false;
      setReady(false);
    };
    const onRestored = () => {
      if (disposed) return;
      if (init()) {
        dirtyRef.current = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    const cleanup = () => {
      disposed = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      if (pointBuffer) gl.deleteBuffer(pointBuffer);
      if (lineBuffer) gl.deleteBuffer(lineBuffer);
      if (program) gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };

    if (!init()) return cleanup; // Shader failed → HUD-only fallback.
    resize();
    raf = requestAnimationFrame(frame);
    return cleanup;
    // Mount once; props/active/pointer flow through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Timers die with the component.
  useEffect(() => clearTimers, []);

  const runScan = () => {
    clearTimers();
    const complete = `SCAN COMPLETE · ${title}`;
    const summary = `${title} scan complete. ${statuses.join(", ")}.`;
    if (reduce) {
      // No animation; status text updates instantly.
      setStatus(complete);
      setLive(summary);
      timersRef.current = [setTimeout(() => setStatus(null), 4200)];
      return;
    }
    scanStartRef.current = activeTimeRef.current;
    setLive("Running systems scan.");
    timersRef.current = statuses.map((s, i) =>
      setTimeout(() => setStatus(s), i * 480),
    );
    timersRef.current.push(
      setTimeout(() => {
        setStatus(complete);
        setLive(summary);
      }, statuses.length * 480),
      setTimeout(() => setStatus(null), statuses.length * 480 + 3600),
    );
  };

  const dot = `rgb(${color.map((c) => Math.round(c * 255)).join(",")})`;

  return (
    <div
      ref={rootRef}
      className="relative h-full w-full"
      onPointerDown={(e) => {
        // Tap gaze: point the optics at the touch (parent pointer-move
        // handling takes over for mouse movement).
        const r = e.currentTarget.getBoundingClientRect();
        props.pointerRef.current = {
          x: Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)),
          y: Math.max(-1, Math.min(1, -(((e.clientY - r.top) / r.height) * 2 - 1))),
        };
      }}
    >
      {/* Soft gloss shadow beneath the floating core */}
      <motion.div
        aria-hidden
        className="absolute bottom-[7%] left-[20%] h-5 w-3/5 rounded-[50%] bg-black/10 blur-md"
        animate={reduce ? undefined : { scaleX: [1, 0.86, 1], opacity: [0.5, 0.32, 0.5] }}
        transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Designed fallback: visible until WebGL draws, and if it never can */}
      <svg aria-hidden viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" style={{ opacity: ready ? 0 : 1, transition: "opacity 500ms ease", color: dot }}>
        <circle cx="100" cy="100" r="86" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3 6" />
        <ellipse cx="100" cy="104" rx="92" ry="30" fill="none" stroke="currentColor" strokeOpacity="0.55" />
        <ellipse cx="100" cy="100" rx="80" ry="42" fill="none" stroke="currentColor" strokeOpacity="0.4" transform="rotate(-16 100 100)" />
        <polygon points="48,62 68,34 100,26 132,34 152,62 140,116 118,146 100,156 82,146 60,116" fill="rgba(10,77,255,.05)" stroke="currentColor" strokeOpacity="0.9" strokeWidth="1.6" />
        <polygon points="60,68 76,46 100,40 124,46 140,68 130,110 112,134 100,142 88,134 70,110" fill="none" stroke="currentColor" strokeOpacity="0.5" />
        <circle cx="79" cy="86" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="121" cy="86" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
        <circle cx="79" cy="86" r="4.5" fill="#0a0a0b" />
        <circle cx="121" cy="86" r="4.5" fill="#0a0a0b" />
        <polygon points="100,104 114,122 100,140 86,122" fill="none" stroke="#0a0a0b" strokeOpacity="0.85" strokeWidth="1.8" />
        <circle cx="100" cy="122" r="4" fill="#0a4dff" />
      </svg>

      <canvas
        ref={canvasRef}
        aria-hidden
        data-webgl="sentinel"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        style={{ opacity: ready ? 1 : 0, transition: "opacity 700ms ease" }}
      />

      {/* HUD frame corners */}
      <div aria-hidden className="pointer-events-none absolute inset-1 opacity-40">
        <span className="absolute left-0 top-0 h-4 w-4 border-l border-t border-current" />
        <span className="absolute right-0 top-0 h-4 w-4 border-r border-t border-current" />
        <span className="absolute bottom-0 left-0 h-4 w-4 border-b border-l border-current" />
        <span className="absolute bottom-0 right-0 h-4 w-4 border-b border-r border-current" />
      </div>

      <p
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1 -translate-x-1/2 whitespace-nowrap z-20 rounded-full border border-line bg-white/90 px-3 py-1 font-mono text-[0.6rem] tracking-[0.25em] text-muted backdrop-blur-sm"
      >
        SENTINEL · MISSION-CRITICAL SYSTEMS
      </p>

      {/* Scan hit area over the core; never advances the reel. */}
      <button
        type="button"
        aria-label="Run systems scan"
        onClick={(e) => {
          e.stopPropagation();
          runScan();
        }}
        className="absolute left-1/2 top-1/2 z-10 aspect-square h-[46%] min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full transition-shadow hover:ring-1 hover:ring-current/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
      />

      {/* HUD mode / scan status pill (visual; announced via live region) */}
      <p
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-white/92 px-3.5 py-1.5 text-ink shadow-sm font-mono text-[0.62rem] tracking-[0.22em] backdrop-blur-md"
      >
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: dot, transition: "background-color 600ms ease" }}
        />
        {status ?? mode}
      </p>

      {/* Manual-scan announcements only. */}
      <p className="sr-only" aria-live="polite">{live}</p>
    </div>
  );
}
