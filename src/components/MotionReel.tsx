"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import ShaderField, { type ShaderPalette } from "./ShaderField";
import Sentinel from "./Sentinel";

/**
 * AMI HK PTY LTD hero reel: one template repeated per capability —
 * saturated colour field, cyclorama floor, Sentinel guardian core,
 * persistent header (company + tagline) + counter, huge title
 * bottom-left, mono footer. Auto-plays on a two-beat cadence
 * (2 × ~1.2s so copy stays readable), click / tap / arrow keys
 * advance, pauses on hover, focus and interaction, resumes after a
 * few idle seconds. Transform/opacity throughout. The colour field is a raw-WebGL fragment shader
 * (ShaderField.tsx) that lerps its palette per card and warps gently
 * with the pointer; CSS gradient underneath is the no-WebGL /
 * reduced-motion fallback. The hero object is the Sentinel
 * (Sentinel.tsx): a persistent particle/wireframe guardian core
 * whose colour and HUD mode morph per card; tapping it runs a
 * systems scan instead of advancing the reel.
 */

const CADENCE_MS = 4500;

type Card = {
  title: string;
  kicker: string;
  sub: string;
  bg: string;
  floor: string;
  ink: string;
  /** Sentinel HUD mode, scan status labels, core + hot colours. */
  sentinel: { mode: string; statuses: string[]; color: string; hot: string; light?: boolean };
  /** WebGL colour-field stops (top/mid/bottom/glow), matching `bg`. */
  shader: { top: string; mid: string; bottom: string; glow: string };
};

const hex = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16) / 255,
  parseInt(h.slice(3, 5), 16) / 255,
  parseInt(h.slice(5, 7), 16) / 255,
];
const toPalette = (c: Card): ShaderPalette => ({
  top: hex(c.shader.top),
  mid: hex(c.shader.mid),
  bottom: hex(c.shader.bottom),
  glow: hex(c.shader.glow),
});

const CARDS: Card[] = [
  {
    title: "ICT EPC",
    kicker: "CAPABILITY — 01",
    sub: "Engineering, procurement and construction for mission-critical ICT infrastructure.",
    bg: "radial-gradient(110% 85% at 78% 8%, #123a75 0%, #0a1f45 52%, #04091a 100%)",
    floor: "rgba(160,200,255,.45)",
    ink: "#f2f7ff",
    sentinel: { mode: "MODE · ICT EPC", statuses: ["EPC READY", "ENGINEERING SYNCED", "PROCUREMENT LINKED", "CONSTRUCTION READY"], color: "#a0c8ff", hot: "#ffffff" },
    shader: { top: "#102f63", mid: "#081a3d", bottom: "#030816", glow: "#a0c8ff" },
  },
  {
    title: "CYBERSECURITY",
    kicker: "CAPABILITY — 02",
    sub: "SOC, SIEM and SOR capabilities — security by design, not bolted on.",
    bg: "radial-gradient(110% 85% at 78% 8%, #123a75 0%, #0a1f45 52%, #04091a 100%)",
    floor: "rgba(150,230,255,.4)",
    ink: "#ecfeff",
    sentinel: { mode: "MODE · SOC / SIEM / SOR", statuses: ["SOC ONLINE", "SIEM SYNCED", "SOR READY", "CYBER MODE LOCKED"], color: "#96e6ff", hot: "#ffffff" },
    shader: { top: "#102f63", mid: "#081a3d", bottom: "#030816", glow: "#96e6ff" },
  },
  {
    title: "DAS & TELECOM",
    kicker: "CAPABILITY — 03",
    sub: "Distributed antenna systems and telecom / RF for demanding environments.",
    bg: "radial-gradient(110% 85% at 78% 8%, #123a75 0%, #0a1f45 52%, #04091a 100%)",
    floor: "rgba(160,255,240,.4)",
    ink: "#f0fdfa",
    sentinel: { mode: "MODE · DAS & TELECOM", statuses: ["DAS LOCKED", "TELECOM LINKED", "ANTENNA ARRAY READY", "RF MODE LOCKED"], color: "#a0fff0", hot: "#ffffff" },
    shader: { top: "#102f63", mid: "#081a3d", bottom: "#030816", glow: "#a0fff0" },
  },
  {
    title: "INTEGRATION",
    kicker: "CAPABILITY — 04",
    sub: "Systems integration across vendors — engineering-led and vendor-neutral.",
    bg: "radial-gradient(110% 85% at 78% 8%, #123a75 0%, #0a1f45 52%, #04091a 100%)",
    floor: "rgba(195,200,255,.45)",
    ink: "#eef2ff",
    sentinel: { mode: "MODE · INTEGRATION", statuses: ["SYSTEMS LINKED", "INTERFACES SYNCED", "VENDOR-NEUTRAL", "INTEGRATION READY"], color: "#c3c8ff", hot: "#ffffff" },
    shader: { top: "#102f63", mid: "#081a3d", bottom: "#030816", glow: "#c3c8ff" },
  },
  {
    title: "SOURCING",
    kicker: "CAPABILITY — 05",
    sub: "Specialised ICT sourcing, vendor-neutral and engineering-led.",
    bg: "radial-gradient(110% 85% at 78% 8%, #123a75 0%, #0a1f45 52%, #04091a 100%)",
    floor: "rgba(255,225,170,.45)",
    ink: "#fffbeb",
    sentinel: { mode: "MODE · SOURCING", statuses: ["SOURCING READY", "VENDOR-NEUTRAL", "SUPPLY LINKED", "PROCUREMENT READY"], color: "#ffe1aa", hot: "#ffffff" },
    shader: { top: "#102f63", mid: "#081a3d", bottom: "#030816", glow: "#ffe1aa" },
  },
  {
    title: "SUPPORT",
    kicker: "CAPABILITY — 06",
    sub: "Lifecycle support that keeps critical systems operational.",
    bg: "radial-gradient(110% 85% at 78% 8%, #123a75 0%, #0a1f45 52%, #04091a 100%)",
    floor: "rgba(180,200,230,.35)",
    ink: "#f8fafc",
    sentinel: { mode: "MODE · SUPPORT", statuses: ["SUPPORT READY", "LIFECYCLE SYNCED", "MAINTENANCE READY", "SUPPORT MODE LOCKED"], color: "#b4c8e6", hot: "#ffffff" },
    shader: { top: "#102f63", mid: "#081a3d", bottom: "#030816", glow: "#b4c8e6" },
  },
  {
    title: "AMI HK",
    kicker: "HONG KONG · ASIA-PACIFIC",
    sub: "DESIGN · SOURCE · INTEGRATE · DELIVER",
    bg: "radial-gradient(110% 85% at 78% 8%, #123a75 0%, #0a1f45 52%, #04091a 100%)",
    floor: "rgba(147,197,253,.45)",
    ink: "#eff6ff",
    sentinel: { mode: "DESIGN · SOURCE · INTEGRATE · DELIVER", statuses: ["DESIGN READY", "SOURCE READY", "INTEGRATE READY", "DELIVER READY"], color: "#93c5fd", hot: "#ffffff" },
    shader: { top: "#102f63", mid: "#081a3d", bottom: "#030816", glow: "#93c5fd" },
  },
];

const overshoot = { type: "spring", stiffness: 210, damping: 22, mass: 0.9 } as const;

export default function MotionReel() {
  const reduce = useReducedMotion() ?? false;
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [interactPaused, setInteractPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const [announce, setAnnounce] = useState("");
  const elapsed = useRef(0);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stageRef = useRef<HTMLElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const mvx = useMotionValue(0);
  const mvy = useMotionValue(0);
  const px = useSpring(mvx, { stiffness: 55, damping: 16, mass: 0.7 });
  const py = useSpring(mvy, { stiffness: 55, damping: 16, mass: 0.7 });
  const orbX = useTransform(px, (v) => v * 10);
  const orbY = useTransform(py, (v) => v * -8);

  const card = CARDS[index];
  const playing =
    autoplay && !reduce && !hoverPaused && !focusPaused && !interactPaused && inView && visible;

  const goTo = useCallback((next: number, manual: boolean) => {
    const wrapped = ((next % CARDS.length) + CARDS.length) % CARDS.length;
    setIndex(wrapped);
    elapsed.current = 0;
    setProgress(0);
    if (manual) {
      setAnnounce(`Card ${wrapped + 1} of ${CARDS.length}: ${CARDS[wrapped].title}. ${CARDS[wrapped].sub}`);
      setInteractPaused(true);
      if (resumeTimer.current) clearTimeout(resumeTimer.current);
      resumeTimer.current = setTimeout(() => setInteractPaused(false), 8000);
    }
  }, []);

  // Autoplay clock: 50ms ticks so pause truly freezes progress.
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      elapsed.current += 50;
      setProgress(Math.min(elapsed.current / CADENCE_MS, 1));
      if (elapsed.current >= CADENCE_MS) goTo(index + 1, false);
    }, 50);
    return () => clearInterval(id);
  }, [playing, index, goTo]);

  useEffect(() => {
    const onVis = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    const el = stageRef.current;
    const io = el
      ? new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
      : null;
    if (el && io) io.observe(el);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
      if (resumeTimer.current) clearTimeout(resumeTimer.current);
    };
  }, []);

  const controlBtn =
    "glass-chip relative z-10 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-white transition-transform hover:scale-105 active:scale-95";

  const chips = ["SOC ONLINE", "DAS LOCKED", "HK → APAC", "EPC READY"];

  return (
    <section
      ref={stageRef}
      aria-roledescription="carousel"
      aria-label="AMI HK PTY LTD capabilities"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); goTo(index + 1, true); }
        if (e.key === "ArrowLeft") { e.preventDefault(); goTo(index - 1, true); }
      }}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHoverPaused(true); }}
      onPointerLeave={() => { setHoverPaused(false); pointerRef.current = { x: 0, y: 0 }; mvx.set(0); mvy.set(0); }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
        pointerRef.current = { x: nx, y: ny };
        mvx.set(nx);
        mvy.set(ny);
        e.currentTarget.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
        e.currentTarget.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      }}
      onFocus={(e) => {
        if (e.target instanceof HTMLElement && e.target.matches(":focus-visible")) setFocusPaused(true);
      }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocusPaused(false); }}
      className="relative flex min-h-[100svh] w-full select-none flex-col overflow-hidden bg-[#04091a] pb-5 pt-24 text-white sm:pt-28"
    >
      {/* Stable brand field — accent glow shifts per capability, no repaint */}
      <div aria-hidden className="absolute inset-0" style={{ background: card.bg }} />
      <div className="absolute inset-0 opacity-55">
        <ShaderField palette={toPalette(card)} active={!reduce && inView && visible} pointerRef={pointerRef} />
      </div>
      <div aria-hidden className="hero-grid absolute inset-0 opacity-60" />
      <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(2,6,20,.5), transparent 30%, transparent 70%, rgba(2,6,20,.65))" }} />

      <div className="shell relative z-10 flex flex-1 flex-col">
        {/* Middle: headline left, Sentinel right — one shared grid */}
        <div className="grid flex-1 items-center gap-8 py-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:py-4">
          <motion.div
            initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 140, damping: 20 }}
          >
            <p className="font-mono text-[0.68rem] tracking-[0.34em] text-cyan-200">
              AMI HK PTY LTD · HONG KONG — ASIA-PACIFIC
            </p>
            <h1 className="mt-4 max-w-[13ch] text-[clamp(2.7rem,6.2vw,5.2rem)] font-extralight leading-[1.02] tracking-tight">
              Engineering the infrastructure behind{" "}
              <span className="font-normal text-cyan-100">mission-critical operations</span>
            </h1>
            <p className="mt-5 max-w-xl text-base font-light leading-relaxed text-slate-200 sm:text-lg">
              ICT EPC and systems integration for defence, government, transport
              and critical infrastructure — cybersecurity, DAS &amp; telecom,
              specialised sourcing and lifecycle support.
            </p>
            <p className="mt-6 font-mono text-[0.68rem] tracking-[0.3em] text-cyan-100/90">
              DESIGN · SOURCE · INTEGRATE · DELIVER
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#enquiry" className="glass-chip inline-flex min-h-12 items-center rounded-full px-6 text-sm font-normal text-white transition-transform hover:scale-[1.03] active:scale-95">
                Start a project
              </a>
              <a href="#capabilities" className="inline-flex min-h-12 items-center rounded-full border border-white/35 px-6 text-sm text-white transition-colors hover:bg-white/10">
                Explore capabilities
              </a>
            </div>
          </motion.div>

          {/* Sentinel orb panel — fully inside the grid */}
          <motion.div
            className="mx-auto w-full max-w-[34rem]"
            initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 30, scale: reduce ? 1 : 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.12 }}
          >
            <motion.div className="relative" style={{ x: orbX, y: orbY }}>
              <div className="liquid-glass orb-frame relative aspect-square w-full overflow-hidden rounded-full">
                <div aria-hidden className="absolute inset-[6%] rounded-full border border-cyan-200/25" />
                <div aria-hidden className="absolute inset-0 rounded-full" style={{ background: `radial-gradient(55% 55% at 50% 46%, ${card.sentinel.color}33, transparent 70%)`, transition: "background 700ms ease" }} />
                <div className="absolute inset-[4%] z-10">
                  <Sentinel
                    title={card.title}
                    mode={card.sentinel.mode}
                    statuses={card.sentinel.statuses}
                    color={hex(card.sentinel.color)}
                    hot={hex(card.sentinel.hot)}
                    light={card.sentinel.light}
                    reduce={reduce}
                    active={visible}
                    pointerRef={pointerRef}
                  />
                </div>
                <span aria-hidden className="glass-chip absolute left-[9%] top-[11%] z-20 rounded-full px-3 py-1.5 font-mono text-[0.58rem] tracking-[0.22em] text-white">
                  SENTINEL · LIVE
                </span>
                <span aria-hidden className="glass-chip absolute bottom-[11%] right-[9%] z-20 rounded-full px-3 py-1.5 font-mono text-[0.58rem] tracking-[0.22em] text-white">
                  TAP TO SCAN
                </span>
              </div>
            </motion.div>
            <ul aria-hidden className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {chips.map((chip) => (
                <li key={chip} className="glass-chip flex items-center justify-center gap-2 rounded-full px-3 py-2.5 text-center font-mono text-[0.58rem] tracking-[0.18em] text-white">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300 shadow-[0_0_10px_2px_rgba(103,232,249,.9)]" />
                  {chip}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Capability dock — its own row, never overlapping */}
        <motion.div
          className="liquid-glass relative z-10 rounded-[1.75rem] px-5 pb-5 pt-2 sm:px-7"
          initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 140, damping: 20, delay: 0.3 }}
        >
          <div className="relative z-10 flex gap-1.5">
            {CARDS.map((c, i) => (
              <button
                key={c.title}
                type="button"
                aria-label={`Go to card ${i + 1}: ${c.title}`}
                aria-current={i === index || undefined}
                onClick={() => goTo(i, true)}
                className="flex h-11 flex-1 cursor-pointer items-center"
              >
                <span className="relative h-1 w-full overflow-hidden rounded-full bg-white/20">
                  <span
                    className="absolute inset-0 origin-left rounded-full bg-cyan-200"
                    style={{ transform: `scaleX(${i < index ? 1 : i === index ? (reduce || !autoplay ? 1 : Math.max(progress, 0.04)) : 0})` }}
                  />
                </span>
              </button>
            ))}
          </div>

          <div className="relative z-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={index}
                className="min-w-0 flex-1 basis-64"
                initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduce ? 0 : -10, transition: { duration: 0.16 } }}
                transition={{ type: "spring", stiffness: 200, damping: 24 }}
              >
                <p className="font-mono text-[0.65rem] tracking-[0.32em] text-cyan-200">{card.kicker}</p>
                <h2 className="mt-1 text-[clamp(2.1rem,5.4vw,4.2rem)] font-light leading-none tracking-tight text-white">
                  {card.title}
                </h2>
                <p className="mt-2 max-w-xl text-sm font-light leading-snug text-slate-200 sm:text-base">{card.sub}</p>
              </motion.div>
            </AnimatePresence>

            <div className="flex shrink-0 items-center gap-4">
              <p className="font-mono text-sm tabular-nums text-white" aria-hidden>
                {String(index + 1).padStart(2, "0")}
                <span className="text-white/55">{" / "}{String(CARDS.length).padStart(2, "0")}</span>
              </p>
              <div className="flex gap-2">
                <button type="button" aria-label="Previous card" className={controlBtn} onClick={() => goTo(index - 1, true)}>
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5 L8 12 L15 19" /></svg>
                </button>
                <button
                  type="button"
                  aria-label={autoplay && !reduce ? "Pause auto-play" : "Play auto-play"}
                  aria-pressed={autoplay && !reduce}
                  className={controlBtn}
                  onClick={() => { setAutoplay((a) => !a); setHoverPaused(false); setInteractPaused(false); elapsed.current = 0; setProgress(0); }}
                >
                  {autoplay && !reduce ? (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2" /><rect x="14" y="5" width="4" height="14" rx="1.2" /></svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
                  )}
                </button>
                <button type="button" aria-label="Next card" className={controlBtn} onClick={() => goTo(index + 1, true)}>
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5 L16 12 L9 19" /></svg>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <p className="sr-only" role="status">{announce}</p>
    </section>
  );
}
