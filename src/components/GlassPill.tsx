"use client";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { duration, spring, stagger } from "@/lib/motion";

/**
 * The dealt moment: a frosted-glass pill morphs open into a glass panel.
 * One object, two shapes — Motion shared-element layout (layoutId) carries
 * the shell; inner controls stagger in after it lands (staging). Fully
 * interactive: guest stepper + time chips + CTA stay in sync, and the
 * pill collapses back showing the chosen values. Inspired by the
 * Sean Galt reservation-pill concept shared by @guanmo_ai.
 */

const TIMES = ["19:00", "19:30", "20:00", "20:30", "21:00"] as const;

/** Animated value: springs to each new value, instant if reduced motion. */
function AnimatedNumber({ to }: { to: number }) {
  const reduce = useReducedMotion();
  const value = useMotionValue(reduce ? to : 0);
  const rounded = useTransform(value, (v) => String(Math.round(v)));
  useEffect(() => {
    if (reduce) {
      value.set(to);
      return;
    }
    const controls = animate(value, to, {
      duration: duration.expressive,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [reduce, to, value]);
  return <motion.span>{rounded}</motion.span>;
}

const rowVariants = {
  hidden: { opacity: 0, y: 10 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { ...spring.gentle, delay: 0.12 + i * stagger.standard },
  }),
  exit: { opacity: 0, transition: { duration: duration.micro } },
};

export default function GlassPill() {
  const [open, setOpen] = useState(false);
  const [guests, setGuests] = useState(2);
  const [time, setTime] = useState<(typeof TIMES)[number]>("20:30");
  const [confirmed, setConfirmed] = useState(false);
  const reduce = useReducedMotion();
  const pillRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Subtle 3D tilt: pointer-fine devices only, transform-only, springed.
  const rx = useSpring(useMotionValue(0), spring.follow);
  const ry = useSpring(useMotionValue(0), spring.follow);

  const close = () => {
    setOpen(false);
    // Return focus to the pill once it remounts.
    requestAnimationFrame(() => requestAnimationFrame(() => pillRef.current?.focus()));
  };

  useEffect(() => {
    if (!open) return;
    headingRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const changeGuests = (delta: number) => {
    setGuests((g) => Math.min(8, Math.max(1, g + delta)));
    setConfirmed(false);
  };
  const changeTime = (t: (typeof TIMES)[number]) => {
    setTime(t);
    setConfirmed(false);
  };

  const morphTransition = reduce ? { duration: 0 } : spring.morph;
  const guestWord = guests === 1 ? "guest" : "guests";

  return (
    <div
      className="relative flex min-h-[30rem] items-center justify-center overflow-hidden rounded-panel px-6 py-16"
      style={{ perspective: 900 }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 6);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 6);
      }}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      {/* Warm blurred backdrop so the glass has something to refract. */}
      <div aria-hidden className="absolute inset-0 bg-[#f3ede4]" />
      <div aria-hidden className="absolute -left-16 top-6 h-56 w-56 rounded-full bg-teal-200/60 blur-3xl" />
      <div aria-hidden className="absolute -right-10 bottom-0 h-64 w-64 rounded-full bg-amber-200/70 blur-3xl" />
      <motion.div
        aria-hidden
        className="absolute left-1/3 top-10 h-32 w-32 rounded-full bg-rose-200/50 blur-3xl"
        animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 24, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="relative"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {!open ? (
            <motion.button
              key="pill"
              ref={pillRef}
              type="button"
              layoutId="glass-shell"
              aria-expanded={false}
              aria-controls="glass-panel"
              aria-label={`Table for ${guests} at ${time}. Open reservation details`}
              onClick={() => setOpen(true)}
              transition={morphTransition}
              style={{ borderRadius: 999 }}
              whileHover={reduce ? undefined : { scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              className="glass flex min-h-12 cursor-pointer items-center gap-3 px-6 py-3 text-left text-stone-800"
            >
              <motion.span layout="position" className="text-base">
                Table for {guests} <span className="text-stone-400">·</span> {time}
                {confirmed && <span className="text-teal-700"> · reserved</span>}
              </motion.span>
              <motion.span
                layout="position"
                aria-hidden
                className="text-teal-700"
                animate={reduce ? undefined : { x: [0, 4, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              >
                →
              </motion.span>
            </motion.button>
          ) : (
            <motion.div
              key="panel"
              id="glass-panel"
              role="region"
              aria-label="Reservation details"
              layoutId="glass-shell"
              transition={morphTransition}
              style={{ borderRadius: 28 }}
              className="glass w-[min(23rem,calc(100vw-4rem))] p-7 text-stone-800"
            >
              <motion.div initial="hidden" animate="show" exit="exit" className="space-y-5">
                <motion.div custom={0} variants={rowVariants} className="flex items-start justify-between gap-4">
                  <h3 ref={headingRef} tabIndex={-1} className="text-2xl font-extralight outline-none">
                    Tonight, {time}
                  </h3>
                  <button
                    type="button"
                    onClick={close}
                    aria-label="Close reservation details"
                    className="-mr-1 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-lg text-stone-500 transition-colors duration-[var(--duration-micro)] hover:bg-white/60 hover:text-stone-900"
                  >
                    ×
                  </button>
                </motion.div>

                {/* Guest stepper */}
                <motion.div custom={1} variants={rowVariants} className="flex items-center justify-between">
                  <span id="guest-label" className="text-stone-500">Guests</span>
                  <div className="flex items-center gap-2" role="group" aria-labelledby="guest-label">
                    <motion.button
                      type="button"
                      aria-label="One fewer guest"
                      disabled={guests <= 1}
                      onClick={() => changeGuests(-1)}
                      whileTap={{ scale: 0.9 }}
                      transition={spring.snappy}
                      className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/70 bg-white/50 text-lg disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      −
                    </motion.button>
                    <span className="w-16 text-center tabular-nums" aria-live="polite">
                      <AnimatedNumber to={guests} /> {guestWord}
                    </span>
                    <motion.button
                      type="button"
                      aria-label="One more guest"
                      disabled={guests >= 8}
                      onClick={() => changeGuests(1)}
                      whileTap={{ scale: 0.9 }}
                      transition={spring.snappy}
                      className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/70 bg-white/50 text-lg disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      +
                    </motion.button>
                  </div>
                </motion.div>

                {/* Time chips */}
                <motion.div custom={2} variants={rowVariants}>
                  <p id="time-label" className="mb-2 text-stone-500">Time</p>
                  <div className="flex flex-wrap gap-2" role="group" aria-labelledby="time-label">
                    {TIMES.map((t) => {
                      const active = t === time;
                      return (
                        <motion.button
                          key={t}
                          type="button"
                          aria-pressed={active}
                          onClick={() => changeTime(t)}
                          whileTap={{ scale: 0.93 }}
                          transition={spring.snappy}
                          className={`relative min-h-11 cursor-pointer rounded-full px-4 py-2 text-sm tabular-nums transition-colors duration-[var(--duration-micro)] ${
                            active ? "text-white" : "border border-white/70 bg-white/45 text-stone-700 hover:bg-white/70"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="time-chip"
                              transition={reduce ? { duration: 0 } : spring.snappy}
                              className="absolute inset-0 rounded-full bg-stone-900"
                            />
                          )}
                          <span className="relative">{t}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>

                <motion.dl custom={3} variants={rowVariants} className="space-y-2 text-[0.95rem]">
                  <div className="flex justify-between">
                    <dt className="text-stone-500">Seating</dt>
                    <dd>Window</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-stone-500">Held for</dt>
                    <dd>
                      <AnimatedNumber to={15} /> minutes
                    </dd>
                  </div>
                </motion.dl>

                <motion.div custom={4} variants={rowVariants} aria-hidden>
                  <motion.div
                    className="h-[3px] origin-left rounded bg-teal-600/80"
                    initial={{ scaleX: reduce ? 1 : 0 }}
                    animate={{ scaleX: 1 }}
                    transition={reduce ? { duration: 0 } : { ...spring.gentle, delay: 0.35 }}
                  />
                </motion.div>

                <motion.div custom={5} variants={rowVariants}>
                  <motion.button
                    type="button"
                    onClick={() => (confirmed ? close() : setConfirmed(true))}
                    whileHover={reduce ? undefined : { scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={spring.snappy}
                    aria-live="polite"
                    className={`w-full min-h-12 cursor-pointer rounded-full px-5 py-3 text-sm text-white transition-colors duration-[var(--duration-micro)] ${
                      confirmed ? "bg-teal-700" : "bg-stone-900 hover:bg-teal-800"
                    }`}
                  >
                    {confirmed
                      ? `Reserved ✓ ${guests} ${guestWord} · ${time} — tap to close`
                      : `Confirm · ${guests} ${guestWord} · ${time}`}
                  </motion.button>
                  <p className="mt-3 text-center text-xs text-stone-500">
                    Change anything above — pill, summary and button stay in sync. Esc closes.
                  </p>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
