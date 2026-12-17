"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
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
    bg: "radial-gradient(120% 90% at 50% 0%, #1d4ed8 0%, #172554 55%, #050b24 100%)",
    floor: "rgba(147,197,253,.45)",
    ink: "#eff6ff",
    sentinel: { mode: "DESIGN · SOURCE · INTEGRATE · DELIVER", statuses: ["DESIGN READY", "SOURCE READY", "INTEGRATE READY", "DELIVER READY"], color: "#93c5fd", hot: "#ffffff" },
    shader: { top: "#1d4ed8", mid: "#172554", bottom: "#04091f", glow: "#93c5fd" },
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
  const mvx = useMotionValue(0);
  const mvy = useMotionValue(0);
  const px = useSpring(mvx, { stiffness: 55, damping: 16, mass: 0.7 });
  const py = useSpring(mvy, { stiffness: 55, damping: 16, mass: 0.7 });
  const orbX = useTransform(px, (v) => v * 16);
  const orbY = useTransform(py, (v) => v * -12);
  const typeX = useTransform(px, (v) => v * -26);
  const chipX = useTransform(px, (v) => v * 30);
  const chipY = useTransform(py, (v) => v * -20);
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start start", "end start"] });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 0.93]);
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 0.25]);
  const heroY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90]);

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
      onClick={() => goTo(index + 1, true)}
      className="relative h-[100svh] min-h-[42rem] w-full cursor-pointer select-none overflow-hidden bg-[#04091a]"
      style={{ color: card.ink }}
    >
      {/* Full-bleed colour field */}
      <AnimatePresence initial={false}>
        <motion.div
          key={index}
          aria-hidden
          className="absolute inset-0"
          style={{ background: card.bg }}
          initial={{ opacity: reduce ? 1 : 0, scale: reduce ? 1 : 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </AnimatePresence>
      <ShaderField
        palette={toPalette(card)}
        active={!reduce && inView && visible}
        pointerRef={pointerRef}
      />
      <div aria-hidden className="hero-grid absolute inset-0" />
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(75% 60% at 72% 38%, transparent 40%, rgba(2,6,20,.55) 100%), linear-gradient(180deg, rgba(2,6,20,.45), transparent 26%, transparent 62%, rgba(2,6,20,.72))",
        }}
      />

      <motion.div
        className="absolute inset-0"
        style={{ scale: heroScale, opacity: heroOpacity, y: heroY }}
      >
        {/* Giant outlined type behind the glass */}
        <motion.p
          aria-hidden
          className="text-outline pointer-events-none absolute left-[-1%] top-[13%] whitespace-nowrap text-[27vw] font-bold leading-none tracking-[-0.04em] lg:text-[19vw]"
          style={{ x: typeX }}
        >
          AMI HK
        </motion.p>
        <motion.p
          aria-hidden
          className="pointer-events-none absolute bottom-[24%] right-[-2%] hidden whitespace-nowrap text-[7.5vw] font-extralight leading-none tracking-[0.08em] text-white/10 lg:block"
          style={{ x: chipX }}
        >
          MISSION-CRITICAL
        </motion.p>

        {/* Tagline glass panel, top-left under floating nav */}
        <motion.div
          className="liquid-glass liquid-refract absolute left-3 top-[5.5rem] z-20 max-w-[min(30rem,calc(100vw-1.5rem))] rounded-[1.75rem] px-5 py-4 sm:left-5 sm:px-6 sm:py-5"
          initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : -28, scale: reduce ? 1 : 0.94, filter: reduce ? "none" : "blur(14px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          transition={{ type: "spring", stiffness: 160, damping: 20, delay: 0.1 }}
          onClick={(e) => e.stopPropagation()}
        >
          <p className="relative z-10 font-mono text-[0.65rem] tracking-[0.32em] text-cyan-200">
            AMI HK PTY LTD · HONG KONG — ASIA-PACIFIC
          </p>
          <p className="relative z-10 mt-2 text-xl font-extralight leading-tight text-white sm:text-[1.7rem]">
            Engineering the Infrastructure Behind{" "}
            <span className="font-normal">Mission-Critical Operations</span>
          </p>
          <p className="relative z-10 mt-2.5 hidden font-mono text-[0.62rem] tracking-[0.26em] text-white/70 sm:block">
            DESIGN · SOURCE · INTEGRATE · DELIVER
          </p>
        </motion.div>

        {/* Floating HUD chips */}
        <motion.div
          aria-hidden
          className="absolute right-5 top-[5.5rem] z-20 hidden flex-col items-end gap-2 lg:flex"
          style={{ x: chipX, y: chipY }}
        >
          {chips.map((chip, i) => (
            <motion.span
              key={chip}
              className="glass-chip rounded-full px-4 py-2 font-mono text-[0.62rem] tracking-[0.26em] text-white"
              initial={{ opacity: reduce ? 1 : 0, x: reduce ? 0 : 40, scale: reduce ? 1 : 0.85 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 17, delay: 0.35 + i * 0.12 }}
            >
              <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-cyan-300 align-middle shadow-[0_0_10px_2px_rgba(103,232,249,.9)]" />
              {chip}
            </motion.span>
          ))}
        </motion.div>

        {/* Sentinel inside a huge liquid-glass orb */}
        <div className="absolute left-1/2 top-[29%] z-10 aspect-square w-[min(80vw,23rem)] -translate-x-1/2 sm:top-[26%] lg:left-auto lg:right-[4%] lg:top-[14%] lg:w-[min(42vw,35rem)] lg:translate-x-0">
        <motion.div className="absolute inset-0" style={{ x: orbX, y: orbY }}>
          <motion.div
            className="liquid-glass liquid-glass-strong liquid-refract absolute inset-0 rounded-[38%]"
            initial={{ opacity: reduce ? 1 : 0, scale: reduce ? 1 : 0.82, filter: reduce ? "none" : "blur(18px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ type: "spring", stiffness: 120, damping: 16, delay: 0.2 }}
          >
            <div
              aria-hidden
              className="absolute inset-[7%] rounded-[38%] border border-white/25"
              style={{ boxShadow: "inset 0 0 60px rgba(103,232,249,.18), inset 0 1px 0 rgba(255,255,255,.7)" }}
            />
            <div className="absolute inset-[3%]">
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
          </motion.div>
          {/* Orbiting glass satellites */}
          <motion.span
            aria-hidden
            className="glass-chip absolute -left-3 top-[16%] z-20 hidden rounded-full px-3.5 py-2 font-mono text-[0.6rem] tracking-[0.24em] text-white md:block"
            animate={reduce ? undefined : { y: [0, -10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            SENTINEL · LIVE
          </motion.span>
          <motion.span
            aria-hidden
            className="glass-chip absolute -right-2 bottom-[14%] z-20 hidden rounded-full px-3.5 py-2 font-mono text-[0.6rem] tracking-[0.24em] text-white md:block"
            animate={reduce ? undefined : { y: [0, 10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          >
            TAP TO SCAN
          </motion.span>
        </motion.div>
        </div>

        {/* Capability dock: floating liquid glass */}
        <motion.div
          className="liquid-glass liquid-glass-strong liquid-refract absolute inset-x-3 bottom-3 z-20 rounded-[2rem] px-5 pb-4 pt-3 sm:inset-x-5 sm:px-7 sm:pb-5"
          initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 70, scale: reduce ? 1 : 0.96, filter: reduce ? "none" : "blur(16px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          transition={{ type: "spring", stiffness: 150, damping: 19, delay: 0.45 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Progress segments */}
          <div className="relative z-10 flex gap-1.5">
            {CARDS.map((c, i) => (
              <button
                key={c.title}
                type="button"
                aria-label={`Go to card ${i + 1}: ${c.title}`}
                aria-current={i === index || undefined}
                onClick={() => goTo(i, true)}
                className="-my-2 flex h-11 flex-1 cursor-pointer items-center"
              >
                <span className="relative h-1 w-full overflow-hidden rounded-full bg-white/25">
                  <span
                    className="absolute inset-0 origin-left rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,.8)]"
                    style={{
                      transform: `scaleX(${i < index ? 1 : i === index ? (reduce || !autoplay ? 1 : Math.max(progress, 0.04)) : 0})`,
                    }}
                  />
                </span>
              </button>
            ))}
          </div>

          <div className="relative z-10 flex items-end justify-between gap-4">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={index}
                className="min-w-0"
                exit={{ opacity: 0, y: reduce ? 0 : -22, filter: reduce ? "none" : "blur(8px)", transition: { duration: 0.18 } }}
              >
                <motion.p
                  className="font-mono text-[0.65rem] tracking-[0.32em] text-cyan-200"
                  initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...overshoot, delay: 0.02 }}
                >
                  {card.kicker}
                </motion.p>
                <h1
                  className="flex overflow-hidden whitespace-nowrap font-semibold leading-[0.95] tracking-tight text-white"
                  style={{
                    fontSize:
                      card.title.length > 11
                        ? "clamp(2rem,7.6vw,5rem)"
                        : card.title.length > 8
                          ? "clamp(2.3rem,9vw,5.75rem)"
                          : "clamp(2.8rem,11.5vw,6.75rem)",
                    textShadow: "0 6px 40px rgba(0,0,20,.45)",
                  }}
                  aria-label={card.title}
                >
                  {card.title.split("").map((ch, i) => (
                    <motion.span
                      key={i}
                      aria-hidden
                      className="inline-block"
                      initial={{ y: reduce ? 0 : "112%", rotate: reduce ? 0 : 7, filter: reduce ? "none" : "blur(6px)" }}
                      animate={{ y: 0, rotate: 0, filter: "blur(0px)" }}
                      transition={{ ...overshoot, delay: 0.06 + i * 0.035 }}
                    >
                      {ch === " " ? "\u00A0" : ch}
                    </motion.span>
                  ))}
                </h1>
                <motion.p
                  className="mt-1.5 max-w-xl text-sm font-light leading-snug text-white/90 sm:text-base"
                  initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...overshoot, delay: 0.26 }}
                >
                  {card.sub}
                </motion.p>
              </motion.div>
            </AnimatePresence>

            <div className="flex shrink-0 flex-col items-end gap-2.5">
              <p className="font-mono text-sm tabular-nums text-white" aria-hidden>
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
                <span className="text-white/60">{" / "}{String(CARDS.length).padStart(2, "0")}</span>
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
          </div>
        </motion.div>
      </motion.div>

      <p className="sr-only" role="status">{announce}</p>
    </section>
  );
}
