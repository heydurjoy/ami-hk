"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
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
    "relative z-10 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:border-ink/40 active:scale-95";

  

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
      }}
      onFocus={(e) => {
        if (e.target instanceof HTMLElement && e.target.matches(":focus-visible")) setFocusPaused(true);
      }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocusPaused(false); }}
      className="relative flex min-h-[100svh] w-full select-none flex-col overflow-hidden bg-[#fafafa] pb-6 pt-24 text-ink sm:pt-28"
    >
      <div aria-hidden className="hero-grid absolute inset-0" />
      <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(55% 45% at 82% 30%, rgba(10,77,255,.07), transparent 70%)" }} />

      <div className="shell relative z-10 flex flex-1 flex-col">
        <div className="grid flex-1 items-center gap-10 py-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <motion.div
            initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 140, damping: 20 }}
          >
            <p className="font-mono text-[0.68rem] tracking-[0.3em] text-accent">
              AMI HK PTY LTD — HONG KONG
            </p>
            <h1 className="mt-5 max-w-[14ch] text-[clamp(2.8rem,6vw,5rem)] font-light leading-[1.02] tracking-[-0.03em]">
              Engineering the infrastructure behind mission-critical operations.
            </h1>
            <p className="mt-6 max-w-xl text-lg font-light leading-relaxed text-muted">
              ICT EPC and systems integration for defence, government, transport
              and critical infrastructure — cybersecurity, DAS &amp; telecom,
              specialised sourcing and lifecycle support.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[0.68rem] tracking-[0.24em] text-soft">
              {["DESIGN", "SOURCE", "INTEGRATE", "DELIVER"].map((w, i) => (
                <span key={w} className="flex items-center gap-3">
                  {i > 0 && <span aria-hidden className="h-px w-6 bg-line" />}
                  {w}
                </span>
              ))}
            </div>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#enquiry" className="inline-flex min-h-12 items-center rounded-full bg-ink px-7 text-sm text-white transition-transform hover:scale-[1.03] active:scale-95">
                Start a project
              </a>
              <a href="#capabilities" className="inline-flex min-h-12 items-center rounded-full border border-ink/20 bg-white px-7 text-sm text-ink transition-colors hover:border-ink/50">
                Capabilities
              </a>
            </div>
          </motion.div>

          {/* Sentinel instrument panel */}
          <motion.figure
            className="mx-auto w-full max-w-[32rem]"
            initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.12 }}
          >
            <motion.div className="relative" style={{ x: orbX, y: orbY }}>
              <div className="orb-frame relative aspect-square w-full overflow-hidden rounded-[1.5rem]">
                <span aria-hidden className="absolute left-4 top-4 z-20 font-mono text-[0.6rem] tracking-[0.24em] text-muted">
                  FIG. 01 — SENTINEL
                </span>
                <span aria-hidden className="absolute right-4 top-4 z-20 flex items-center gap-2 font-mono text-[0.6rem] tracking-[0.24em] text-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  LIVE
                </span>
                <div className="absolute inset-[5%] z-10">
                  <Sentinel
                    title={card.title}
                    mode={card.sentinel.mode}
                    statuses={card.sentinel.statuses}
                    color={[0.04, 0.3, 1]}
                    hot={[0.04, 0.05, 0.12]}
                    light
                    reduce={reduce}
                    active={visible}
                    pointerRef={pointerRef}
                  />
                </div>
                <span aria-hidden className="absolute bottom-4 left-4 z-20 font-mono text-[0.6rem] tracking-[0.24em] text-muted">
                  TAP TO SCAN
                </span>
                <span aria-hidden className="absolute bottom-4 right-4 z-20 font-mono text-[0.6rem] tracking-[0.24em] text-muted">
                  HK → APAC
                </span>
              </div>
            </motion.div>
            <figcaption className="mt-3 flex items-baseline justify-between gap-4 text-sm text-muted">
              <span>{card.title} — {card.sub}</span>
              <span className="shrink-0 font-mono text-xs tabular-nums" aria-hidden>
                {String(index + 1).padStart(2, "0")} / {String(CARDS.length).padStart(2, "0")}
              </span>
            </figcaption>
          </motion.figure>
        </div>

        {/* Capability index strip */}
        <div className="relative border-t border-line">
          <div aria-hidden className="absolute -top-px left-0 h-[2px] bg-accent transition-[width] duration-100" style={{ width: `${((index + (reduce || !autoplay ? 1 : progress)) / CARDS.length) * 100}%` }} />
          <ol className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7">
            {CARDS.map((c, i) => (
              <li key={c.title} className="border-r border-line last:border-r-0 max-lg:[&:nth-child(4)]:border-r-0 max-sm:[&:nth-child(2)]:border-r-0 max-sm:[&:nth-child(4)]:border-r-0 max-sm:[&:nth-child(6)]:border-r-0">
                <button
                  type="button"
                  aria-label={`Go to ${c.title}`}
                  aria-current={i === index || undefined}
                  onClick={() => goTo(i, true)}
                  className={`flex min-h-16 w-full cursor-pointer flex-col justify-center gap-1 px-4 py-3 text-left transition-colors hover:bg-white ${i === index ? "bg-white" : ""}`}
                >
                  <span className={`font-mono text-[0.62rem] tracking-[0.22em] ${i === index ? "text-accent" : "text-faint"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={`text-[0.82rem] leading-tight ${i === index ? "font-medium text-ink" : "text-muted"}`}>
                    {c.title}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="flex items-center justify-between border-t border-line py-2">
            <p className="font-mono text-[0.62rem] tracking-[0.24em] text-faint">
              {card.kicker}
            </p>
            <div className="flex gap-2">
              <button type="button" aria-label="Previous capability" className={controlBtn} onClick={() => goTo(index - 1, true)}>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5 L8 12 L15 19" /></svg>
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
              <button type="button" aria-label="Next capability" className={controlBtn} onClick={() => goTo(index + 1, true)}>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5 L16 12 L9 19" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <p className="sr-only" role="status">{announce}</p>
    </section>
  );
}
