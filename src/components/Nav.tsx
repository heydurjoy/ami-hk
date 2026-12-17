"use client";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { spring } from "@/lib/motion";

// Plain <a> on purpose: full static page loads let the browser's
// cross-document View Transition animate between pages (see globals.css).
// Fixed + shell-aligned so it shares the hero/sections margin grid and
// stays visible while scrolling.
const links = [
  { href: "/#capabilities", label: "Capabilities" },
  { href: "/work/", label: "Delivery" },
  { href: "/#markets", label: "Markets" },
  { href: "/about/", label: "About" },
];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300";

export default function Nav() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, spring.progress);
  return (
    <>
      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-accent-bright"
        style={{ scaleX }}
      />
      <header className="fixed inset-x-0 top-3 z-50 sm:top-4">
        <div className="shell">
          <div className="liquid-glass flex items-center justify-between gap-4 rounded-full py-1.5 pl-5 pr-1.5 text-white">
            <a
              href="/"
              aria-label="AMI HK PTY LTD — home"
              className={`relative z-10 flex min-h-11 shrink-0 items-center gap-2.5 rounded-full ${focusRing}`}
            >
              <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full border border-cyan-200/50 bg-cyan-400/15 font-mono text-[0.62rem] font-semibold tracking-widest text-cyan-100">
                AH
              </span>
              <span className="text-[0.95rem] font-semibold tracking-[0.16em]">
                AMI HK{" "}
                <span className="hidden font-light tracking-[0.22em] text-cyan-100/75 min-[420px]:inline">
                  PTY LTD
                </span>
              </span>
            </a>
            <nav aria-label="Main" className="relative z-10 flex items-center gap-1 sm:gap-2">
              <span className="hidden items-center gap-1 md:flex">
                {links.map((l) => (
                  <motion.a
                    key={l.href}
                    href={l.href}
                    className={`flex min-h-11 items-center rounded-full px-3.5 text-sm text-cyan-50/90 transition-colors hover:bg-white/10 hover:text-white ${focusRing}`}
                    whileHover={reduce ? undefined : { y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={spring.snappy}
                  >
                    {l.label}
                  </motion.a>
                ))}
              </span>
              <motion.a
                href="/#enquiry"
                className={`glass-chip inline-flex min-h-11 shrink-0 items-center rounded-full px-5 text-sm font-normal text-white transition-transform hover:scale-[1.03] active:scale-95 ${focusRing}`}
                whileTap={{ scale: 0.96 }}
                transition={spring.snappy}
              >
                Start a project
              </motion.a>
            </nav>
          </div>
        </div>
      </header>
    </>
  );
}
