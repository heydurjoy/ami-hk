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
 * AMI HK enquiry morph: a frosted-glass "Start a project" pill expands
 * into a glass panel where a visitor shapes an enquiry — project type,
 * timeline, number of sites — with the summary kept in sync throughout.
 * There is no fake submission and no contact detail is shown: the one
 * action copies the enquiry summary to the clipboard so it can be sent
 * through the visitor's usual channel. Motion shared-element layout
 * (layoutId) carries the shell; inner controls stagger in after it
 * lands. Collapsing returns to the pill showing the chosen summary.
 */

const PROJECT_TYPES = [
  "ICT EPC",
  "Cybersecurity",
  "DAS & Telecom",
  "Integration",
  "Sourcing",
  "Support",
] as const;

const TIMELINES = ["Exploring", "This quarter", "Urgent requirement"] as const;

const MIN_SITES = 1;
const MAX_SITES = 20;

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

type CopyState = "idle" | "copied" | "failed";

export default function GlassPill() {
  const [open, setOpen] = useState(false);
  const [projectType, setProjectType] = useState<(typeof PROJECT_TYPES)[number]>("ICT EPC");
  const [timeline, setTimeline] = useState<(typeof TIMELINES)[number]>("Exploring");
  const [sites, setSites] = useState(1);
  const [shaped, setShaped] = useState(false);
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const reduce = useReducedMotion();
  const pillRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Subtle 3D tilt: pointer-fine devices only, transform-only, springed.
  const rx = useSpring(useMotionValue(0), spring.follow);
  const ry = useSpring(useMotionValue(0), spring.follow);

  const siteWord = sites === 1 ? "site" : "sites";
  const summary = `${projectType} · ${timeline} · ${sites} ${siteWord}`;
  const enquiryText = [
    "AMI HK PTY LTD — project enquiry",
    `Project type: ${projectType}`,
    `Timeline: ${timeline}`,
    `Sites: ${sites}`,
  ].join("\n");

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

  const markShaped = () => {
    setShaped(true);
    setCopyState("idle");
  };
  const changeType = (t: (typeof PROJECT_TYPES)[number]) => {
    setProjectType(t);
    markShaped();
  };
  const changeTimeline = (t: (typeof TIMELINES)[number]) => {
    setTimeline(t);
    markShaped();
  };
  const changeSites = (delta: number) => {
    setSites((n) => Math.min(MAX_SITES, Math.max(MIN_SITES, n + delta)));
    markShaped();
  };

  const copySummary = async () => {
    setShaped(true);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(enquiryText);
      } else {
        // Fallback for browsers / contexts without the async clipboard API.
        const ta = document.createElement("textarea");
        ta.value = enquiryText;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (!ok) throw new Error("copy command failed");
      }
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  };

  const morphTransition = reduce ? { duration: 0 } : spring.morph;

  const chip = (active: boolean) =>
    `relative min-h-11 cursor-pointer rounded-full px-4 py-2 text-sm transition-colors duration-[var(--duration-micro)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
      active
        ? "font-normal text-white"
        : "border border-line bg-white text-soft hover:border-ink/40"
    }`;

  return (
    <div
      className="relative grid overflow-hidden rounded-xl border border-line bg-white lg:grid-cols-[1fr_1.15fr]"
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
      <div className="p-7 sm:p-10">
        <p className="eyebrow">Enquiry</p>
        <h3 className="mt-4 text-3xl font-light leading-tight text-ink">Shape the enquiry in three choices.</h3>
        <p className="mt-4 leading-relaxed text-muted">
          Capability, timeline and number of sites — that is enough for a first
          engineering conversation. Copy the summary and send it through your
          usual channel; nothing is submitted from this page.
        </p>
        <ul className="mt-8 border-t border-line">
          {[
            ["Base", "Hong Kong — Asia-Pacific delivery"],
            ["Scope", "ICT EPC, cybersecurity, DAS & telecom, integration, sourcing, support"],
            ["Next step", "A requirements conversation, then architecture and feasibility"],
          ].map(([k, v]) => (
            <li key={k} className="grid grid-cols-[7rem_1fr] gap-4 border-b border-line py-3.5">
              <span className="font-mono text-[0.68rem] tracking-[0.22em] text-accent">{k.toUpperCase()}</span>
              <span className="text-soft">{v}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex items-center justify-center border-t border-line bg-[#fafafa] px-6 py-10 lg:border-l lg:border-t-0">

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
              aria-controls="enquiry-panel"
              aria-label={
                shaped
                  ? `Start a project — ${summary}. Open enquiry details`
                  : "Start a project. Open enquiry details"
              }
              onClick={() => setOpen(true)}
              transition={morphTransition}
              style={{ borderRadius: 999 }}
              whileHover={reduce ? undefined : { scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              className="glass flex min-h-12 max-w-[calc(100vw-4rem)] cursor-pointer items-center gap-3 px-6 py-3 text-left text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <motion.span layout="position" className="text-base">
                {shaped ? (
                  <>
                    Start a project <span className="text-muted">·</span>{" "}
                    <span className="text-muted">{summary}</span>
                    {copyState === "copied" && <span className="text-accent"> · copied</span>}
                  </>
                ) : (
                  "Start a project"
                )}
              </motion.span>
              <motion.span
                layout="position"
                aria-hidden
                className="shrink-0 text-accent"
                animate={reduce ? undefined : { x: [0, 4, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              >
                →
              </motion.span>
            </motion.button>
          ) : (
            <motion.div
              key="panel"
              id="enquiry-panel"
              role="region"
              aria-label="Project enquiry details"
              layoutId="glass-shell"
              transition={morphTransition}
              style={{ borderRadius: 16 }}
              className="glass w-[min(30rem,calc(100vw-4rem))] rounded-xl p-7 text-ink"
            >
              <motion.div initial="hidden" animate="show" exit="exit" className="space-y-5">
                <motion.div custom={0} variants={rowVariants} className="flex items-start justify-between gap-4">
                  <div>
                    <h3 ref={headingRef} tabIndex={-1} className="text-2xl font-extralight outline-none">
                      Start a project
                    </h3>
                    <p className="mt-1 text-sm font-light text-muted">
                      Shape an enquiry, then copy the summary to send through your usual channel.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={close}
                    aria-label="Close enquiry details"
                    className="-mr-1 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-lg text-muted transition-colors duration-[var(--duration-micro)] hover:bg-black/[0.04] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    ×
                  </button>
                </motion.div>

                {/* Project type chips */}
                <motion.div custom={1} variants={rowVariants}>
                  <p id="project-type-label" className="mb-2 text-muted">Project type</p>
                  <div className="flex flex-wrap gap-2" role="group" aria-labelledby="project-type-label">
                    {PROJECT_TYPES.map((t) => {
                      const active = t === projectType;
                      return (
                        <motion.button
                          key={t}
                          type="button"
                          aria-pressed={active}
                          onClick={() => changeType(t)}
                          whileTap={{ scale: 0.93 }}
                          transition={spring.snappy}
                          className={chip(active)}
                        >
                          {active && (
                            <motion.span
                              layoutId="project-type-chip"
                              transition={reduce ? { duration: 0 } : spring.snappy}
                              className="absolute inset-0 rounded-full bg-ink"
                            />
                          )}
                          <span className="relative">{t}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>

                {/* Timeline chips */}
                <motion.div custom={2} variants={rowVariants}>
                  <p id="timeline-label" className="mb-2 text-muted">Timeline</p>
                  <div className="flex flex-wrap gap-2" role="group" aria-labelledby="timeline-label">
                    {TIMELINES.map((t) => {
                      const active = t === timeline;
                      return (
                        <motion.button
                          key={t}
                          type="button"
                          aria-pressed={active}
                          onClick={() => changeTimeline(t)}
                          whileTap={{ scale: 0.93 }}
                          transition={spring.snappy}
                          className={chip(active)}
                        >
                          {active && (
                            <motion.span
                              layoutId="timeline-chip"
                              transition={reduce ? { duration: 0 } : spring.snappy}
                              className="absolute inset-0 rounded-full bg-accent"
                            />
                          )}
                          <span className="relative">{t}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>

                {/* Sites stepper */}
                <motion.div custom={3} variants={rowVariants} className="flex items-center justify-between">
                  <span id="sites-label" className="text-muted">Sites</span>
                  <div className="flex items-center gap-2" role="group" aria-labelledby="sites-label">
                    <motion.button
                      type="button"
                      aria-label="One fewer site"
                      disabled={sites <= MIN_SITES}
                      onClick={() => changeSites(-1)}
                      whileTap={{ scale: 0.9 }}
                      transition={spring.snappy}
                      className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full glass-chip text-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      −
                    </motion.button>
                    <span className="w-20 text-center tabular-nums" aria-live="polite">
                      <AnimatedNumber to={sites} /> {siteWord}
                    </span>
                    <motion.button
                      type="button"
                      aria-label="One more site"
                      disabled={sites >= MAX_SITES}
                      onClick={() => changeSites(1)}
                      whileTap={{ scale: 0.9 }}
                      transition={spring.snappy}
                      className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full glass-chip text-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      +
                    </motion.button>
                  </div>
                </motion.div>

                <motion.div custom={4} variants={rowVariants} aria-hidden>
                  <motion.div
                    className="h-[3px] origin-left rounded bg-accent"
                    initial={{ scaleX: reduce ? 1 : 0 }}
                    animate={{ scaleX: 1 }}
                    transition={reduce ? { duration: 0 } : { ...spring.gentle, delay: 0.35 }}
                  />
                </motion.div>

                <motion.div custom={5} variants={rowVariants}>
                  <p className="mb-3 text-center text-sm text-muted" aria-live="polite">
                    {summary}
                  </p>
                  <motion.button
                    type="button"
                    onClick={copySummary}
                    whileHover={reduce ? undefined : { scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    transition={spring.snappy}
                    className={`w-full min-h-12 cursor-pointer rounded-full px-5 py-3 text-sm text-white transition-colors duration-[var(--duration-micro)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      copyState === "copied" ? "bg-accent" : "bg-ink hover:bg-accent"
                    }`}
                  >
                    {copyState === "copied"
                      ? "Copied ✓ — enquiry summary ready to paste"
                      : "Copy enquiry summary"}
                  </motion.button>
                  <p className="mt-3 text-center text-xs text-muted" role="status">
                    {copyState === "failed"
                      ? "Copying did not work in this browser — the summary above is yours to note down."
                      : "Nothing is sent from this page — copying is all this does. Esc closes."}
                  </p>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      </div>
    </div>
  );
}
