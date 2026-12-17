"use client";
import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { duration, spring, stagger } from "@/lib/motion";

/**
 * Quiet Motion demos. The hero is the entrance; the dealt moments live
 * elsewhere (glass pill, pinned GSAP). Everything here uses the shared
 * tokens in src/lib/motion.ts — same springs, same stagger rhythm.
 */

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.15]);
  const words = ["The", "smoothest", "static", "site."];
  return (
    <section ref={ref} className="stage relative overflow-hidden">
      <motion.div
        aria-hidden
        style={{ y }}
        className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-teal-100/70 blur-2xl"
      />
      <motion.div style={{ opacity }} className="shell relative">
        <p className="eyebrow mb-6">Motion · staggered spring entrance + parallax</p>
        <h1 className="text-5xl font-extralight leading-[1.05] tracking-tight text-ink sm:text-7xl">
          {words.map((w, i) => (
            <span key={w} className="inline-block overflow-hidden pb-2 align-bottom">
              <motion.span
                className="inline-block"
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{ ...spring.gentle, delay: stagger.standard * i }}
              >
                {w}&nbsp;
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring.gentle, delay: 0.45 }}
          className="lede mt-6 max-w-md"
        >
          Completely static files. No server, no database — just inertial
          scrolling and spring physics making it feel alive.
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: duration.expressive }}
          className="mt-16 text-sm text-faint"
        >
          Scroll ↓
        </motion.p>
      </motion.div>
    </section>
  );
}

export function MagneticButton({ children, href }: { children: string; href: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, spring.follow);
  const y = useSpring(my, spring.follow);
  return (
    <motion.a
      ref={ref}
      href={href}
      style={{ x, y }}
      className="inline-block rounded-full border border-line px-6 py-3 text-sm text-soft transition-colors duration-[var(--duration-micro)] hover:border-accent hover:text-accent"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        mx.set((e.clientX - (r.left + r.width / 2)) * 0.25);
        my.set((e.clientY - (r.top + r.height / 2)) * 0.25);
      }}
      onPointerLeave={() => { mx.set(0); my.set(0); }}
      whileTap={{ scale: 0.96 }}
      transition={spring.snappy}
    >
      {children}
    </motion.a>
  );
}

const initialItems = ["Springs, not durations", "Transform + opacity only", "One RAF loop"];

export function LayoutDemo() {
  const [items, setItems] = useState(initialItems);
  const [note, setNote] = useState(true);
  return (
    <div>
      <ul className="space-y-3">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.li
              key={item}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -24, transition: { duration: duration.standard * 0.7 } }}
              transition={spring.gentle}
              className="flex items-center justify-between rounded-card border border-line bg-white px-5 py-4 text-soft"
            >
              {item}
              <button
                type="button"
                aria-label={`Remove ${item}`}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-faint transition-colors duration-[var(--duration-micro)] hover:text-ink"
                onClick={() => setItems(items.filter((i) => i !== item))}
              >
                ×
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <div className="mt-5 flex flex-wrap gap-3">
        <motion.button type="button" whileTap={{ scale: 0.97 }} transition={spring.snappy}
          className="cursor-pointer rounded-full bg-ink px-5 py-2.5 text-sm text-white transition-colors duration-[var(--duration-micro)] hover:bg-accent"
          onClick={() => setItems([...items].reverse())}>
          Reverse order (layout animation)
        </motion.button>
        <motion.button type="button" whileTap={{ scale: 0.97 }} transition={spring.snappy}
          className="cursor-pointer rounded-full border border-line px-5 py-2.5 text-sm transition-colors duration-[var(--duration-micro)] hover:border-accent hover:text-accent"
          onClick={() => { setItems(initialItems); setNote(!note); }}>
          Reset + toggle note
        </motion.button>
      </div>
      <AnimatePresence>
        {note && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0, transition: { duration: duration.standard * 0.7 } }}
            transition={spring.gentle}
            className="overflow-hidden pt-4 text-sm text-faint"
          >
            This note enters and exits with AnimatePresence — nothing just pops.
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export function DragDemo() {
  const bounds = useRef<HTMLDivElement>(null);
  const [reset, setReset] = useState(0);
  return (
    <div>
      <div ref={bounds} className="relative h-48 rounded-panel border border-dashed border-line bg-white/60">
        <motion.div
          key={reset}
          drag
          dragConstraints={bounds}
          dragElastic={0.12}
          dragMomentum
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97, cursor: "grabbing" }}
          transition={spring.gentle}
          role="img"
          aria-label="Draggable card — drag it and throw it"
          className="absolute left-6 top-6 flex h-28 w-40 cursor-grab touch-none select-none items-center justify-center rounded-card border border-teal-100 bg-white px-4 text-center text-sm text-accent shadow-[0_8px_30px_rgba(15,118,110,0.10)]"
        >
          Drag me. Throw me.
        </motion.div>
      </div>
      <button type="button" onClick={() => setReset(reset + 1)}
        className="mt-4 cursor-pointer text-sm text-faint underline-offset-4 transition-colors duration-[var(--duration-micro)] hover:text-ink hover:underline">
        Reset card
      </button>
    </div>
  );
}

export function RevealLines() {
  const lines = ["Reveals trigger once,", "rise gently,", "and never replay."];
  return (
    <div className="space-y-2 text-3xl font-extralight text-ink sm:text-4xl">
      {lines.map((line, i) => (
        <motion.p
          key={line}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ ...spring.gentle, delay: i * stagger.relaxed }}
        >
          {line}
        </motion.p>
      ))}
    </div>
  );
}
