"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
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

const CADENCE_MS = 2400;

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
    bg: "radial-gradient(120% 90% at 50% 0%, #2f6fd0 0%, #17457f 55%, #0d2c54 100%)",
    floor: "rgba(160,200,255,.45)",
    ink: "#f2f7ff",
    sentinel: { mode: "MODE · ICT EPC", statuses: ["EPC READY", "ENGINEERING SYNCED", "PROCUREMENT LINKED", "CONSTRUCTION READY"], color: "#a0c8ff", hot: "#ffffff" },
    shader: { top: "#2f6fd0", mid: "#17457f", bottom: "#0a2447", glow: "#a0c8ff" },
  },
  {
    title: "CYBERSECURITY",
    kicker: "CAPABILITY — 02",
    sub: "SOC, SIEM and SOR capabilities — security by design, not bolted on.",
    bg: "radial-gradient(120% 90% at 50% 0%, #0e7490 0%, #155e75 55%, #083344 100%)",
    floor: "rgba(150,230,255,.4)",
    ink: "#ecfeff",
    sentinel: { mode: "MODE · SOC / SIEM / SOR", statuses: ["SOC ONLINE", "SIEM SYNCED", "SOR READY", "CYBER MODE LOCKED"], color: "#96e6ff", hot: "#ffffff" },
    shader: { top: "#0e7490", mid: "#155e75", bottom: "#062a3a", glow: "#96e6ff" },
  },
  {
    title: "DAS & TELECOM",
    kicker: "CAPABILITY — 03",
    sub: "Distributed antenna systems and telecom / RF for demanding environments.",
    bg: "radial-gradient(120% 90% at 50% 0%, #14b8a6 0%, #0f766e 55%, #0b4f4a 100%)",
    floor: "rgba(160,255,240,.4)",
    ink: "#f0fdfa",
    sentinel: { mode: "MODE · DAS & TELECOM", statuses: ["DAS LOCKED", "TELECOM LINKED", "ANTENNA ARRAY READY", "RF MODE LOCKED"], color: "#a0fff0", hot: "#ffffff" },
    shader: { top: "#14b8a6", mid: "#0f766e", bottom: "#08423e", glow: "#a0fff0" },
  },
  {
    title: "INTEGRATION",
    kicker: "CAPABILITY — 04",
    sub: "Systems integration across vendors — engineering-led and vendor-neutral.",
    bg: "radial-gradient(120% 90% at 50% 0%, #6366f1 0%, #4338ca 55%, #2a2480 100%)",
    floor: "rgba(195,200,255,.45)",
    ink: "#eef2ff",
    sentinel: { mode: "MODE · INTEGRATION", statuses: ["SYSTEMS LINKED", "INTERFACES SYNCED", "VENDOR-NEUTRAL", "INTEGRATION READY"], color: "#c3c8ff", hot: "#ffffff" },
    shader: { top: "#6366f1", mid: "#4338ca", bottom: "#221d6b", glow: "#c3c8ff" },
  },
  {
    title: "SOURCING",
    kicker: "CAPABILITY — 05",
    sub: "Specialised ICT sourcing, vendor-neutral and engineering-led.",
    bg: "radial-gradient(120% 90% at 50% 0%, #d97706 0%, #b45309 55%, #7c3a06 100%)",
    floor: "rgba(255,225,170,.45)",
    ink: "#fffbeb",
    sentinel: { mode: "MODE · SOURCING", statuses: ["SOURCING READY", "VENDOR-NEUTRAL", "SUPPLY LINKED", "PROCUREMENT READY"], color: "#ffe1aa", hot: "#ffffff" },
    shader: { top: "#d97706", mid: "#b45309", bottom: "#663005", glow: "#ffe1aa" },
  },
  {
    title: "SUPPORT",
    kicker: "CAPABILITY — 06",
    sub: "Lifecycle support that keeps critical systems operational.",
    bg: "radial-gradient(120% 90% at 50% 0%, #475569 0%, #1e293b 55%, #0f172a 100%)",
    floor: "rgba(180,200,230,.35)",
    ink: "#f8fafc",
    sentinel: { mode: "MODE · SUPPORT", statuses: ["SUPPORT READY", "LIFECYCLE SYNCED", "MAINTENANCE READY", "SUPPORT MODE LOCKED"], color: "#b4c8e6", hot: "#ffffff" },
    shader: { top: "#475569", mid: "#1e293b", bottom: "#0b1220", glow: "#b4c8e6" },
  },
  {
    title: "AMI HK",
    kicker: "HONG KONG · ASIA-PACIFIC",
    sub: "DESIGN · SOURCE · INTEGRATE · DELIVER",
    bg: "radial-gradient(120% 90% at 50% 0%, #f8fafc 0%, #dbeafe 45%, #a5c8f0 100%)",
    floor: "rgba(255,255,255,.55)",
    ink: "#0d2c54",
    sentinel: { mode: "DESIGN · SOURCE · INTEGRATE · DELIVER", statuses: ["DESIGN READY", "SOURCE READY", "INTEGRATE READY", "DELIVER READY"], color: "#17457f", hot: "#0d2c54", light: true },
    shader: { top: "#f8fafc", mid: "#dbeafe", bottom: "#a5c8f0", glow: "#ffffff" },
  },
];

const overshoot = { type: "spring", stiffness: 240, damping: 15, mass: 0.9 } as const;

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
      resumeTimer.current = setTimeout(() => setInteractPaused(false), 5000);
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
    "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-current/40 bg-black/10 backdrop-blur-sm transition-colors hover:bg-black/20";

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
      onPointerLeave={() => { setHoverPaused(false); pointerRef.current = { x: 0, y: 0 }; }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: ((e.clientX - r.left) / r.width) * 2 - 1,
          y: -(((e.clientY - r.top) / r.height) * 2 - 1),
        };
      }}
      onFocus={(e) => {
        // Pause for keyboard focus only; a mouse click focusing the stage
        // should not freeze auto-play forever.
        if (e.target instanceof HTMLElement && e.target.matches(":focus-visible")) setFocusPaused(true);
      }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocusPaused(false); }}
      onClick={() => goTo(index + 1, true)}
      className="relative h-[calc(100svh-4.5rem)] min-h-[36rem] w-full cursor-pointer select-none overflow-hidden"
      style={{ color: card.ink }}
    >
      {/* Colour field + cyclorama floor */}
      <AnimatePresence initial={false}>
        <motion.div
          key={index}
          aria-hidden
          className="absolute inset-0"
          style={{ background: card.bg }}
          initial={{ opacity: reduce ? 1 : 0, scale: reduce ? 1 : 1.07 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="absolute inset-x-[-20%] bottom-[-38%] h-[62%] rounded-[50%]"
            style={{ background: `radial-gradient(50% 50% at 50% 50%, ${card.floor} 0%, transparent 70%)` }}
          />
          <div className="absolute inset-x-0 bottom-[21%] h-px bg-white/25" />
        </motion.div>
      </AnimatePresence>

      {/* WebGL living colour field over the CSS field (fallback below).
          Reduced motion / no WebGL → canvas stays transparent. */}
      <ShaderField
        palette={toPalette(card)}
        active={!reduce && inView && visible}
        pointerRef={pointerRef}
      />

      {/* Sentinel guardian core: persistent across cards (outside the
          per-card camera push so it never remounts/reassembles);
          colour + HUD mode morph per capability. */}
      <div className="absolute left-1/2 top-[10.25rem] h-[min(40svh,23rem)] w-[min(88vw,23rem)] -translate-x-1/2 sm:top-40">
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

      {/* Slow camera push */}
      <motion.div
        key={`cam-${index}`}
        className="absolute inset-0"
        initial={{ scale: 1 }}
        animate={{ scale: reduce ? 1 : 1.045 }}
        transition={{ duration: CADENCE_MS / 1000, ease: "linear" }}
      >
        {/* Huge title bottom-left + one-line subtitle */}
        <div className="absolute bottom-[13%] left-0 px-6 sm:px-10">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={index}
              exit={{ opacity: 0, y: reduce ? 0 : -26, transition: { duration: 0.18 } }}
            >
              <motion.p
                className="mb-3 font-mono text-xs tracking-[0.3em] opacity-80"
                initial={{ opacity: reduce ? 0.8 : 0, y: reduce ? 0 : 12 }}
                animate={{ opacity: 0.8, y: 0 }}
                transition={{ ...overshoot, delay: 0.02 }}
              >
                {card.kicker}
              </motion.p>
              <h1
                className="flex overflow-hidden whitespace-nowrap font-semibold leading-[0.95] tracking-tight"
                style={{
                  fontSize:
                    card.title.length > 11
                      ? "clamp(2.4rem,8.4vw,5.75rem)"
                      : card.title.length > 8
                        ? "clamp(2.8rem,10vw,6.5rem)"
                        : "clamp(3.4rem,13vw,7.5rem)",
                }}
                aria-label={card.title}
              >
                {card.title.split("").map((ch, i) => (
                  <motion.span
                    key={i}
                    aria-hidden
                    className="inline-block"
                    initial={{ y: reduce ? 0 : "112%", rotate: reduce ? 0 : 7 }}
                    animate={{ y: 0, rotate: 0 }}
                    transition={{ ...overshoot, delay: 0.06 + i * 0.035 }}
                  >
                    {ch === " " ? "\u00A0" : ch}
                  </motion.span>
                ))}
              </h1>
              <motion.p
                className="mt-3 max-w-md text-base font-light leading-relaxed opacity-90 sm:text-lg"
                initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 18 }}
                animate={{ opacity: 0.92, y: 0 }}
                transition={{ ...overshoot, delay: 0.28 }}
              >
                {card.sub}
              </motion.p>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Persistent header + counter */}
      <div className="absolute inset-x-0 top-0 px-6 pt-5 sm:px-10">
        <div className="flex items-center justify-between gap-4">
          <p className="font-mono text-xs tracking-[0.3em]">AMI HK PTY LTD</p>
        <p className="font-mono text-sm tabular-nums" aria-hidden>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={index}
              className="inline-block"
              initial={{ y: reduce ? 0 : 14, opacity: reduce ? 1 : 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: reduce ? 0 : -14, opacity: 0 }}
              transition={overshoot}
            >
              {String(index + 1).padStart(2, "0")}
            </motion.span>
          </AnimatePresence>
          {" / "}{String(CARDS.length).padStart(2, "0")}
          </p>
        </div>
        <p className="mt-2 max-w-[34rem] text-sm font-light leading-snug opacity-90 sm:text-base">
          Engineering the Infrastructure Behind Mission-Critical Operations
        </p>
      </div>

      {/* Progress segments (also jump controls) */}
      <div
        className="absolute inset-x-0 top-[7.25rem] flex gap-1.5 px-6 sm:top-28 sm:px-10"
        onClick={(e) => e.stopPropagation()}
      >
        {CARDS.map((c, i) => (
          <button
            key={c.title}
            type="button"
            aria-label={`Go to card ${i + 1}: ${c.title}`}
            aria-current={i === index || undefined}
            onClick={() => goTo(i, true)}
            className="flex h-11 flex-1 cursor-pointer items-center"
          >
            <span className="relative h-1 w-full overflow-hidden rounded-full bg-current/25">
              <span
                className="absolute inset-0 origin-left rounded-full bg-current"
                style={{
                  transform: `scaleX(${i < index ? 1 : i === index ? (reduce || !autoplay ? 1 : Math.max(progress, 0.04)) : 0})`,
                }}
              />
            </span>
          </button>
        ))}
      </div>

      {/* Mono footer + controls */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 px-6 pb-5 sm:px-10">
        <p className="hidden font-mono text-[0.65rem] leading-relaxed tracking-[0.22em] opacity-80 sm:block">
          AMI HK PTY LTD · HONG KONG — ASIA-PACIFIC
          <br />
          TAP / ARROW KEYS TO EXPLORE CAPABILITIES
        </p>
        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
          <button type="button" aria-label="Previous card" className={controlBtn} onClick={() => goTo(index - 1, true)}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5 L8 12 L15 19" /></svg>
          </button>
          <button
            type="button"
            aria-label={autoplay && !reduce ? "Pause auto-play" : "Play auto-play"}
            aria-pressed={autoplay && !reduce}
            className={controlBtn}
            onClick={() => {
              setAutoplay((a) => !a);
              setHoverPaused(false);
              setInteractPaused(false);
              elapsed.current = 0;
              setProgress(0);
            }}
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

      {/* Announce manual changes only; auto-advance stays silent. */}
      <p className="sr-only" role="status">{announce}</p>
    </section>
  );
}
