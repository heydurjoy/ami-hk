"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

/**
 * Hero panel: Florence colour cards inside the Swiss grid + a living
 * blueprint you can poke. One saturated card per capability flips in
 * with springy overshoot; colour stays contained in the hairline
 * frame while the page remains white Swiss. Inside the card, a
 * mission-critical site diagram (profile terms only) — nodes pulse,
 * pop, drag and spring back; tapping reroutes the signal highlight
 * and updates the status line. The Sentinel is the central core:
 * two optics that follow the pointer, integrated into the diagram
 * rather than a mask. SSR renders the first card immediately;
 * reduced motion gets a static card + diagram with manual switching.
 */

type NodeDef = { id: string; label: string; status: string; x: number; y: number };
const NODES: NodeDef[] = [
  { id: "soc", label: "SOC", status: "SOC · MONITORING", x: 16, y: 20 },
  { id: "siem", label: "SIEM", status: "SIEM · CORRELATING", x: 84, y: 20 },
  { id: "das", label: "DAS / RF", status: "DAS · COVERAGE LOCKED", x: 13, y: 76 },
  { id: "dc", label: "DATA CENTRE", status: "DATA CENTRE · AVAILABLE", x: 85, y: 76 },
  { id: "comms", label: "SECURE COMMS", status: "SECURE COMMS · LINKED", x: 50, y: 10 },
  { id: "c2", label: "C2 / C3", status: "C2 · IN COMMAND", x: 50, y: 90 },
  { id: "res", label: "RESILIENCE", status: "RESILIENCE · REDUNDANT", x: 16, y: 48 },
  { id: "sor", label: "SOR", status: "SOR · READY TO RESPOND", x: 85, y: 48 },
];
const CORE = { x: 50, y: 50 };

type CardSkin = {
  bg: string; ink: string; soft: string; chip: string;
  highlight: string[]; motif: number;
};
const SKINS: CardSkin[] = [
  { bg: "linear-gradient(150deg,#1a5cff,#0037c8 70%)", ink: "#ffffff", soft: "rgba(255,255,255,.82)", chip: "rgba(255,255,255,.16)", highlight: ["dc", "comms", "res"], motif: 0 },
  { bg: "linear-gradient(150deg,#e63a24,#b81d0e 72%)", ink: "#ffffff", soft: "rgba(255,255,255,.85)", chip: "rgba(255,255,255,.16)", highlight: ["soc", "siem", "sor"], motif: 1 },
  { bg: "linear-gradient(150deg,#00917c,#00594c 72%)", ink: "#ffffff", soft: "rgba(255,255,255,.85)", chip: "rgba(255,255,255,.16)", highlight: ["das", "comms", "c2"], motif: 2 },
  { bg: "linear-gradient(150deg,#6d3df0,#3d14b8 72%)", ink: "#ffffff", soft: "rgba(255,255,255,.85)", chip: "rgba(255,255,255,.16)", highlight: ["soc", "dc", "comms", "das"], motif: 3 },
  { bg: "linear-gradient(150deg,#ffc21f,#f59e00 75%)", ink: "#1a1200", soft: "rgba(26,18,0,.78)", chip: "rgba(26,18,0,.12)", highlight: ["dc", "res", "das"], motif: 4 },
  { bg: "linear-gradient(150deg,#0d9a54,#046c38 72%)", ink: "#ffffff", soft: "rgba(255,255,255,.85)", chip: "rgba(255,255,255,.16)", highlight: ["soc", "res", "dc"], motif: 5 },
  { bg: "linear-gradient(150deg,#17181c,#000000 75%)", ink: "#ffffff", soft: "rgba(255,255,255,.8)", chip: "rgba(255,255,255,.14)", highlight: ["soc", "siem", "das", "dc", "comms", "c2"], motif: 6 },
];

function Motif({ kind, ink }: { kind: number; ink: string }) {
  const common = "pointer-events-none absolute -right-8 -top-8 h-44 w-44 opacity-[0.22]";
  const gloss = <ellipse cx="34" cy="26" rx="26" ry="12" fill="#ffffff" opacity="0.5" transform="rotate(-24 34 26)" />;
  if (kind === 0) return (<svg viewBox="0 0 120 120" className={common} aria-hidden>{gloss}<rect x="18" y="58" width="38" height="38" rx="7" fill={ink}/><rect x="60" y="34" width="38" height="38" rx="7" fill={ink}/><rect x="60" y="76" width="38" height="30" rx="7" fill={ink}/></svg>);
  if (kind === 1) return (<svg viewBox="0 0 120 120" className={common} aria-hidden>{gloss}<path d="M60 10 L104 26 V58 C104 86 84 102 60 112 C36 102 16 86 16 58 V26 Z" fill={ink}/><circle cx="60" cy="56" r="17" fill="#000" opacity="0.28"/><circle cx="60" cy="56" r="7" fill="#fff"/></svg>);
  if (kind === 2) return (<svg viewBox="0 0 120 120" className={common} aria-hidden>{gloss}<path d="M60 112 L44 44 H76 Z" fill={ink}/><path d="M30 34 a42 42 0 0 1 60 0" fill="none" stroke={ink} strokeWidth="10" strokeLinecap="round"/><path d="M16 20 a62 62 0 0 1 88 0" fill="none" stroke={ink} strokeWidth="10" strokeLinecap="round" opacity="0.65"/></svg>);
  if (kind === 3) return (<svg viewBox="0 0 120 120" className={common} aria-hidden>{gloss}<circle cx="44" cy="60" r="34" fill={ink}/><circle cx="80" cy="60" r="34" fill={ink} opacity="0.65"/></svg>);
  if (kind === 4) return (<svg viewBox="0 0 120 120" className={common} aria-hidden>{gloss}<circle cx="60" cy="60" r="20" fill={ink}/><ellipse cx="60" cy="60" rx="52" ry="20" fill="none" stroke={ink} strokeWidth="9" transform="rotate(-22 60 60)"/></svg>);
  if (kind === 5) return (<svg viewBox="0 0 120 120" className={common} aria-hidden>{gloss}<path d="M28 60 a32 32 0 0 1 54-22" fill="none" stroke={ink} strokeWidth="11" strokeLinecap="round"/><path d="M92 60 a32 32 0 0 1-54 22" fill="none" stroke={ink} strokeWidth="11" strokeLinecap="round" opacity="0.65"/><path d="M84 22 L86 44 L64 38 Z" fill={ink}/><path d="M36 98 L34 76 L56 82 Z" fill={ink}/></svg>);
  return (<svg viewBox="0 0 120 120" className={common} aria-hidden>{gloss}<path d="M22 112 V62 a38 38 0 0 1 76 0 V112 H76 V62 a16 16 0 0 0-32 0 V112 Z" fill={ink}/></svg>);
}

export default function HeroPanel({
  index, title, sub, pointerRef,
}: {
  index: number; title: string; sub: string;
  pointerRef: RefObject<{ x: number; y: number }>;
}) {
  const reduce = useReducedMotion() ?? false;
  const skin = SKINS[index % SKINS.length];
  const [active, setActive] = useState<string>(skin.highlight[0]);
  const [burst, setBurst] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setActive(SKINS[index % SKINS.length].highlight[0]); }, [index]);

  // Subtle tilt + shape parallax from the shared hero pointer.
  const mvx = useMotionValue(0); const mvy = useMotionValue(0);
  const sx = useSpring(mvx, { stiffness: 120, damping: 16 });
  const sy = useSpring(mvy, { stiffness: 120, damping: 16 });
  const rotateY = useTransform(sx, (v) => v * 4);
  const rotateX = useTransform(sy, (v) => v * -3);
  const shapeX = useTransform(sx, (v) => v * -10);
  const eyeX = useTransform(sx, (v) => v * 5);
  const eyeY = useTransform(sy, (v) => v * -4);

  const activeNode = NODES.find((n) => n.id === active) ?? NODES[0];

  const poke = (id: string) => { setActive(id); setBurst((b) => b + 1); };

  return (
    <div
      ref={cardRef}
      className="relative"
      style={{ perspective: 1100 }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mvx.set(((e.clientX - r.left) / r.width) * 2 - 1);
        mvy.set(-(((e.clientY - r.top) / r.height) * 2 - 1));
      }}
      onPointerLeave={() => { mvx.set(0); mvy.set(0); }}
    >
      {/* Swiss hairline frame; colour lives inside it */}
      <div className="rounded-xl border border-line bg-white p-2 shadow-[0_1px_2px_rgba(10,10,11,.05),0_24px_60px_rgba(10,10,11,.08)]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={index}
            initial={reduce ? false : { opacity: 0, y: 26, scale: 0.96, rotate: -1.2 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -18, scale: 0.97, rotate: 0.8, transition: { duration: 0.22 } }}
            transition={{ type: "spring", stiffness: 260, damping: 21, mass: 0.9 }}
            style={{ background: skin.bg, color: skin.ink, rotateX: reduce ? 0 : rotateX, rotateY: reduce ? 0 : rotateY, transformStyle: "preserve-3d" }}
            className="relative flex aspect-[0.94] flex-col overflow-hidden rounded-lg p-5 sm:p-6"
            onClick={() => setBurst((b) => b + 1)}
          >
            <motion.div aria-hidden style={{ x: reduce ? 0 : shapeX }} className="absolute inset-0">
              <Motif kind={skin.motif} ink={skin.ink} />
              <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full" style={{ background: "rgba(255,255,255,.14)" }} />
              <div className="absolute -bottom-10 -left-10 h-32 w-32 rounded-full" style={{ background: "rgba(255,255,255,.12)" }} />
            </motion.div>

            {/* Card header: huge number + title, staggered */}
            <div className="relative z-10 flex items-start justify-between gap-4">
              <div>
                <motion.p
                  initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05, type: "spring", stiffness: 300, damping: 22 }}
                  className="font-mono text-[0.65rem] tracking-[0.28em]" style={{ color: skin.soft }}
                >
                  CAPABILITY — {String(index + 1).padStart(2, "0")} / 07
                </motion.p>
                <motion.h2
                  initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, type: "spring", stiffness: 280, damping: 20 }}
                  className="mt-1 text-[clamp(1.7rem,4.5vw,2.5rem)] font-semibold leading-none tracking-[-0.02em]"
                >
                  {title}
                </motion.h2>
              </div>
              <span aria-hidden className="text-6xl font-extralight leading-none opacity-30">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>

            {/* Living blueprint */}
            <div className="relative z-10 mt-2 flex-1" role="group" aria-label="Mission-critical site diagram — select a node">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="absolute inset-0 h-full w-full">
                {NODES.map((n) => {
                  const hot = n.id === active;
                  const lit = skin.highlight.includes(n.id);
                  return (
                    <line key={n.id} x1={CORE.x} y1={CORE.y} x2={n.x} y2={n.y}
                      stroke={skin.ink} strokeWidth={hot ? 0.55 : 0.28}
                      strokeDasharray="1.6 2.2" className={reduce ? undefined : "soc-flow"}
                      opacity={hot ? 0.95 : lit ? 0.55 : 0.22} vectorEffect="non-scaling-stroke" />
                  );
                })}
                {NODES.map((n, i) => {
                  const m = NODES[(i + 1) % NODES.length];
                  return <line key={`ring-${n.id}`} x1={n.x} y1={n.y} x2={m.x} y2={m.y}
                    stroke={skin.ink} strokeWidth="0.18" opacity="0.16" vectorEffect="non-scaling-stroke" />;
                })}
                {!reduce && NODES.filter((n) => skin.highlight.includes(n.id)).slice(0, 3).map((n) => (
                  <circle key={`pulse-${n.id}`} r="1.1" fill={skin.ink}>
                    <animateMotion dur="2.6s" repeatCount="indefinite"
                      path={`M ${CORE.x} ${CORE.y} L ${n.x} ${n.y}`} />
                  </circle>
                ))}
              </svg>

              {/* Sentinel core: optics follow the pointer */}
              <button
                type="button" aria-label="Sentinel core — run a pulse"
                onClick={(e) => { e.stopPropagation(); setBurst((b) => b + 1); }}
                className="absolute z-20 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center gap-1 rounded-full border backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
                style={{ left: `${CORE.x}%`, top: `${CORE.y}%`, borderColor: skin.soft, background: skin.chip, color: skin.ink }}
              >
                <motion.span aria-hidden className="flex gap-2" style={{ x: reduce ? 0 : eyeX, y: reduce ? 0 : eyeY }}>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: skin.ink }} />
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: skin.ink }} />
                </motion.span>
                <span className="font-mono text-[0.5rem] tracking-[0.22em]">SENTINEL</span>
                {burst > 0 && !reduce && (
                  <motion.span key={burst} aria-hidden
                    initial={{ scale: 0.6, opacity: 0.8 }} animate={{ scale: 2.6, opacity: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="pointer-events-none absolute inset-0 rounded-full border-2" style={{ borderColor: skin.ink }} />
                )}
              </button>

              {NODES.map((n, i) => {
                const hot = n.id === active;
                const lit = skin.highlight.includes(n.id);
                return (
                  <motion.button
                    key={n.id} type="button"
                    aria-label={`${n.label} node`} aria-pressed={hot}
                    drag={!reduce} dragSnapToOrigin dragElastic={0.35}
                    initial={reduce ? false : { opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: hot ? 1.14 : 1 }}
                    transition={{ delay: reduce ? 0 : 0.14 + i * 0.045, type: "spring", stiffness: 380, damping: 17 }}
                    whileHover={reduce ? undefined : { scale: 1.18 }}
                    whileTap={{ scale: 0.9 }}
                    onHoverStart={() => setActive(n.id)}
                    onClick={(e) => { e.stopPropagation(); poke(n.id); }}
                    className="absolute z-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1.5 font-mono text-[0.58rem] tracking-[0.14em] backdrop-blur-sm"
                    style={{
                      left: `${n.x}%`, top: `${n.y}%`,
                      borderColor: hot ? skin.ink : skin.soft,
                      background: hot ? skin.ink : skin.chip,
                      color: hot ? (skin.ink === "#ffffff" ? "#111318" : "#ffffff") : skin.ink,
                      opacity: lit || hot ? 1 : 0.72,
                      boxShadow: hot ? "0 8px 24px rgba(0,0,0,.28)" : "none",
                    }}
                  >
                    {n.label}
                  </motion.button>
                );
              })}
            </div>

            {/* Card footer: descriptor + live status */}
            <div className="relative z-10 mt-2 flex flex-wrap items-end justify-between gap-3">
              <motion.p
                initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, type: "spring", stiffness: 280, damping: 22 }}
                className="max-w-[17rem] text-sm leading-snug" style={{ color: skin.soft }}
              >
                {sub}
              </motion.p>
              <p aria-live="polite" className="flex items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[0.6rem] tracking-[0.18em]"
                style={{ background: skin.chip, color: skin.ink }}>
                <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: skin.ink }} />
                {activeNode.status}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <p aria-hidden className="mt-2 flex justify-between font-mono text-[0.6rem] tracking-[0.24em] text-muted">
        <span>FIG. 01 — LIVING BLUEPRINT · POKE A NODE</span>
        <span>HK → APAC</span>
      </p>
    </div>
  );
}
