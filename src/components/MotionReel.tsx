"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import ShaderField, { type ShaderPalette } from "./ShaderField";

/**
 * The taste demo: a web-native motion reel. One template repeated —
 * saturated colour field, cyclorama floor, chunky drawn object,
 * persistent header + counter, huge title bottom-left, mono footer.
 * Auto-plays on a two-beat cadence (2 × ~1.2s so copy stays readable),
 * click / tap / arrow keys advance, pauses on hover, focus and
 * interaction, resumes after a few idle seconds. Original CSS/SVG
 * shapes only. Transform/opacity throughout. The colour field is a
 * raw-WebGL fragment shader (ShaderField.tsx) that lerps its palette
 * per card and warps gently with the pointer; CSS gradient underneath
 * is the no-WebGL / reduced-motion fallback.
 */

const CADENCE_MS = 2400;

type Card = {
  title: string;
  sub: string;
  bg: string;
  floor: string;
  ink: string;
  motif: "spring" | "scrub" | "wave" | "grid" | "glass" | "stack" | "montage";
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
    title: "MOTION",
    sub: "Springs, not durations. Interfaces that settle like real objects.",
    bg: "radial-gradient(120% 90% at 50% 0%, #ff7a59 0%, #f43f2e 55%, #d92c1c 100%)",
    floor: "rgba(255,190,160,.45)",
    ink: "#fff7f2",
    motif: "spring",
    shader: { top: "#ff7a59", mid: "#f43f2e", bottom: "#c22418", glow: "#ffbea0" },
  },
  {
    title: "GSAP",
    sub: "Scroll choreography. Pin it, scrub it, split the type apart.",
    bg: "radial-gradient(120% 90% at 50% 0%, #4f7cff 0%, #2451e6 55%, #173aB8 100%)",
    floor: "rgba(170,200,255,.45)",
    ink: "#f2f6ff",
    motif: "scrub",
    shader: { top: "#4f7cff", mid: "#2451e6", bottom: "#14339e", glow: "#aac8ff" },
  },
  {
    title: "LENIS",
    sub: "Inertial scrolling. The page glides instead of stepping.",
    bg: "radial-gradient(120% 90% at 50% 0%, #2dd4bf 0%, #0d9488 55%, #0b6e63 100%)",
    floor: "rgba(170,255,240,.4)",
    ink: "#f0fdfa",
    motif: "wave",
    shader: { top: "#2dd4bf", mid: "#0d9488", bottom: "#0a5f55", glow: "#aafff0" },
  },
  {
    title: "TASTE",
    sub: "One system, one idea per screen. Restraint is the style.",
    bg: "radial-gradient(120% 90% at 50% 0%, #fbbf24 0%, #f59e0b 55%, #d97706 100%)",
    floor: "rgba(255,235,180,.5)",
    ink: "#fffbeb",
    motif: "grid",
    shader: { top: "#fbbf24", mid: "#f59e0b", bottom: "#c26704", glow: "#ffebb4" },
  },
  {
    title: "GLASS",
    sub: "A pill that morphs into a panel. Try it right below this.",
    bg: "radial-gradient(120% 90% at 50% 0%, #c084fc 0%, #9333ea 55%, #6d21b8 100%)",
    floor: "rgba(235,200,255,.45)",
    ink: "#faf5ff",
    motif: "glass",
    shader: { top: "#c084fc", mid: "#9333ea", bottom: "#5b1da3", glow: "#ebc8ff" },
  },
  {
    title: "STATIC",
    sub: "No server, no database. Plain files, instant everywhere.",
    bg: "radial-gradient(120% 90% at 50% 0%, #475569 0%, #1e293b 55%, #0f172a 100%)",
    floor: "rgba(180,200,230,.35)",
    ink: "#f8fafc",
    motif: "stack",
    shader: { top: "#475569", mid: "#1e293b", bottom: "#0b1220", glow: "#b4c8e6" },
  },
  {
    title: "ALL OF IT",
    sub: "Very, very motion — and it is only HTML, CSS and JavaScript.",
    bg: "radial-gradient(120% 90% at 50% 0%, #fdf4ff 0%, #f5d0fe 45%, #f9a8d4 100%)",
    floor: "rgba(255,255,255,.55)",
    ink: "#701a3d",
    motif: "montage",
    shader: { top: "#fdf4ff", mid: "#f5d0fe", bottom: "#f9a8d4", glow: "#ffffff" },
  },
];

const overshoot = { type: "spring", stiffness: 240, damping: 15, mass: 0.9 } as const;

function Motif({ kind, reduce }: { kind: Card["motif"]; reduce: boolean }) {
  const loop = reduce ? undefined : Infinity;
  const box = "relative h-full w-full";
  switch (kind) {
    case "spring":
      return (
        <div className={box} aria-hidden>
          <svg viewBox="0 0 200 200" className="h-full w-full drop-shadow-[0_24px_24px_rgba(0,0,0,.25)]">
            <motion.path
              d="M100 18 L138 48 L62 78 L138 108 L62 138 L100 168"
              fill="none" stroke="#fff7f2" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"
              initial={{ pathLength: reduce ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: reduce ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <motion.div
            className="absolute left-1/2 top-[6%] h-12 w-12 -translate-x-1/2 rounded-full bg-white shadow-[inset_-8px_-10px_18px_rgba(217,44,28,.45),0_18px_28px_rgba(0,0,0,.3)]"
            animate={reduce ? undefined : { y: [0, 26, 0], scaleY: [1, 0.88, 1] }}
            transition={{ duration: 0.9, repeat: loop, ease: "easeInOut" }}
          />
        </div>
      );
    case "scrub":
      return (
        <div className={`${box} flex flex-col items-center justify-center gap-4`} aria-hidden>
          {[0.95, 0.7, 0.85, 0.55].map((w, i) => (
            <motion.div
              key={i}
              className="h-7 origin-left rounded-full bg-white/90 shadow-[0_14px_24px_rgba(0,0,0,.25)]"
              style={{ width: `${w * 100}%` }}
              initial={{ scaleX: reduce ? 1 : 0 }}
              animate={{ scaleX: 1 }}
              transition={{ ...overshoot, delay: 0.1 + i * 0.09 }}
            />
          ))}
          <motion.div
            className="absolute top-[12%] h-[76%] w-1.5 rounded bg-amber-300 shadow-[0_0_18px_rgba(252,211,77,.9)]"
            animate={reduce ? undefined : { x: [-90, 90, -90] }}
            transition={{ duration: 2.2, repeat: loop, ease: "easeInOut" }}
          />
        </div>
      );
    case "wave":
      return (
        <div className={box} aria-hidden>
          <svg viewBox="0 0 220 200" className="h-full w-full drop-shadow-[0_20px_24px_rgba(0,0,0,.22)]">
            {[45, 95, 145].map((y, i) => (
              <motion.path
                key={y}
                d={`M-40 ${y} Q 15 ${y - 34} 70 ${y} T 180 ${y} T 290 ${y}`}
                fill="none" stroke={i === 1 ? "#ffffff" : "rgba(255,255,255,.55)"}
                strokeWidth={i === 1 ? 14 : 9} strokeLinecap="round"
                animate={reduce ? undefined : { x: [0, -55, 0] }}
                transition={{ duration: 2.4 + i * 0.5, repeat: loop, ease: "easeInOut" }}
              />
            ))}
          </svg>
          <motion.div
            className="absolute right-[14%] top-[16%] h-10 w-10 rounded-full bg-white shadow-[inset_-6px_-8px_14px_rgba(13,148,136,.5),0_14px_22px_rgba(0,0,0,.25)]"
            animate={reduce ? undefined : { y: [0, -16, 0], x: [0, -10, 0] }}
            transition={{ duration: 1.8, repeat: loop, ease: "easeInOut" }}
          />
        </div>
      );
    case "grid":
      return (
        <div className={`${box} grid grid-cols-3 place-items-center p-6`} aria-hidden>
          {Array.from({ length: 9 }).map((_, i) =>
            i === 4 ? (
              <motion.div
                key={i}
                className="h-16 w-16 rounded-full bg-white shadow-[inset_-8px_-10px_18px_rgba(217,119,6,.45),0_18px_28px_rgba(0,0,0,.28)]"
                initial={{ scale: reduce ? 1 : 0 }}
                animate={reduce ? { scale: 1 } : { scale: [0, 1.15, 1, 1.08, 1] }}
                transition={{ duration: 1.6, delay: 0.25, repeat: loop, repeatDelay: 0.6 }}
              />
            ) : (
              <motion.div
                key={i}
                className="h-12 w-12 rounded-2xl border-2 border-white/70 bg-white/15"
                initial={{ opacity: reduce ? 1 : 0, scale: reduce ? 1 : 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ ...overshoot, delay: i * 0.05 }}
              />
            ),
          )}
        </div>
      );
    case "glass":
      return (
        <div className={`${box} flex items-center justify-center`} aria-hidden>
          <motion.div
            className="relative flex h-44 w-64 flex-col justify-center gap-3 overflow-hidden rounded-[2rem] border border-white/60 bg-white/25 px-6 shadow-[inset_0_1px_0_rgba(255,255,255,.9),0_30px_50px_rgba(0,0,0,.3)] backdrop-blur-md"
            animate={reduce ? undefined : { rotate: [-2, 2, -2], y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: loop, ease: "easeInOut" }}
          >
            <motion.div
              className="h-9 rounded-full bg-white/80"
              animate={reduce ? undefined : { width: ["42%", "78%", "42%"] }}
              transition={{ duration: 2.2, repeat: loop, ease: "easeInOut" }}
            />
            <div className="h-3 w-3/4 rounded-full bg-white/50" />
            <div className="h-3 w-1/2 rounded-full bg-white/40" />
            <motion.div
              className="absolute inset-y-0 w-16 -skew-x-12 bg-white/35 blur-md"
              animate={reduce ? undefined : { x: [-120, 340] }}
              transition={{ duration: 1.8, repeat: loop, repeatDelay: 0.7, ease: "easeInOut" }}
            />
          </motion.div>
        </div>
      );
    case "stack":
      return (
        <div className={`${box} flex items-center justify-center`} aria-hidden>
          {[-14, 0, 14].map((r, i) => (
            <motion.div
              key={r}
              className="absolute h-44 w-36 rounded-3xl border border-white/40 bg-white/90 shadow-[0_26px_44px_rgba(0,0,0,.4)]"
              initial={{ rotate: 0, y: reduce ? 0 : 60, opacity: reduce ? 1 : 0 }}
              animate={
                reduce
                  ? { rotate: r, x: r * 2.2, opacity: 1 }
                  : { rotate: [0, r * 1.25, r], x: r * 2.2, y: [60, -8, 0], opacity: 1 }
              }
              transition={{ ...overshoot, delay: i * 0.09 }}
            >
              <div className="mx-5 mt-6 space-y-2.5">
                <div className="h-2.5 w-2/3 rounded bg-slate-300" />
                <div className="h-2.5 w-full rounded bg-slate-200" />
                <div className="h-2.5 w-1/2 rounded bg-slate-200" />
              </div>
              {i === 1 && (
                <svg viewBox="0 0 24 24" className="mx-auto mt-7 h-10 w-10">
                  <motion.path
                    d="M4 12.5 L9.5 18 L20 6"
                    fill="none" stroke="#0d9488" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
                    initial={{ pathLength: reduce ? 1 : 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.55, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
              )}
            </motion.div>
          ))}
        </div>
      );
    case "montage": {
      const shapes = [
        "rounded-full bg-[#f43f2e]",
        "rounded-2xl bg-[#2451e6]",
        "rounded-full border-[10px] border-[#0d9488] bg-transparent",
        "rounded-[2rem] bg-[#f59e0b]",
        "rounded-full bg-[#9333ea]",
        "rounded-2xl bg-[#1e293b]",
      ];
      return (
        <div className={`${box} grid grid-cols-3 place-items-center gap-2 p-4`} aria-hidden>
          {shapes.map((s, i) => (
            <motion.div
              key={i}
              className={`h-16 w-16 shadow-[0_18px_30px_rgba(112,26,61,.3)] ${s}`}
              initial={{ scale: reduce ? 1 : 0, rotate: reduce ? 0 : -30 }}
              animate={
                reduce
                  ? { scale: 1 }
                  : { scale: [0, 1.18, 1, 1.07, 1], rotate: [-30, 8, 0, -4, 0], y: [0, -6, 0] }
              }
              transition={{ duration: 1.7, delay: i * 0.09, repeat: loop, repeatDelay: 0.5 }}
            />
          ))}
        </div>
      );
    }
  }
}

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
    "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/50 bg-black/15 text-white backdrop-blur-sm transition-colors hover:bg-black/30";

  return (
    <section
      ref={stageRef}
      aria-roledescription="carousel"
      aria-label="Motion taste demo"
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

      {/* Slow camera push */}
      <motion.div
        key={`cam-${index}`}
        className="absolute inset-0"
        initial={{ scale: 1 }}
        animate={{ scale: reduce ? 1 : 1.045 }}
        transition={{ duration: CADENCE_MS / 1000, ease: "linear" }}
      >
        {/* Chunky hero object + glossy floor shadow */}
        <div className="absolute left-1/2 top-[17%] h-[min(42svh,21rem)] w-[min(72vw,21rem)] -translate-x-1/2 sm:top-[13%]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={index}
              className="h-full w-full"
              initial={{ opacity: reduce ? 1 : 0, y: reduce ? 0 : 90, rotate: reduce ? 0 : -7, scale: reduce ? 1 : 0.82 }}
              animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, y: reduce ? 0 : -70, rotate: reduce ? 0 : 6, scale: reduce ? 1 : 0.9, transition: { duration: 0.22 } }}
              transition={overshoot}
            >
              <Motif kind={card.motif} reduce={reduce} />
            </motion.div>
          </AnimatePresence>
          <motion.div
            aria-hidden
            className="mx-auto mt-1 h-5 w-3/5 rounded-[50%] bg-black/30 blur-md"
            animate={reduce ? undefined : { scaleX: [1, 0.82, 1], opacity: [0.55, 0.35, 0.55] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        {/* Huge title bottom-left + one-line subtitle */}
        <div className="absolute bottom-[13%] left-0 px-6 sm:px-10">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={index}
              exit={{ opacity: 0, y: reduce ? 0 : -26, transition: { duration: 0.18 } }}
            >
              <h1
                className="flex overflow-hidden text-[clamp(3.4rem,13vw,7.5rem)] font-semibold leading-[0.95] tracking-tight"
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
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-6 pt-5 sm:px-10">
        <p className="font-mono text-xs tracking-[0.3em]">TURHAN — MOTION TASTE</p>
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

      {/* Progress segments (also jump controls) */}
      <div
        className="absolute inset-x-0 top-14 flex gap-1.5 px-6 sm:px-10"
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
            <span className="relative h-1 w-full overflow-hidden rounded-full bg-white/35">
              <span
                className="absolute inset-0 origin-left rounded-full bg-white"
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
          WEBGL SHADER FIELD · STATIC EXPORT
          <br />
          TAP / ARROW KEYS TO ADVANCE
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
