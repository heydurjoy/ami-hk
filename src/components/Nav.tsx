"use client";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { spring } from "@/lib/motion";

// Plain <a> on purpose: full static page loads let the browser's
// cross-document View Transition animate between pages (see globals.css).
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
        className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-accent-bright"
        style={{ scaleX }}
      />
      <header className="liquid-glass liquid-refract fixed inset-x-3 top-3 z-50 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-2 rounded-full px-5 py-2.5 text-white sm:inset-x-5">
        <a
          href="/"
          aria-label="AMI HK PTY LTD — home"
          className={`rounded-sm relative z-10 text-base font-semibold tracking-[0.18em] text-white transition-colors duration-[var(--duration-micro)] hover:text-cyan-200 ${focusRing}`}
        >
          AMI HK{" "}
          <span className="font-light tracking-[0.24em] text-cyan-100/70">PTY LTD</span>
        </a>
        <nav
          aria-label="Main"
          className="relative z-10 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm sm:gap-x-5"
        >
          {links.map((l) => (
            <motion.a
              key={l.href}
              href={l.href}
              className={`flex min-h-11 items-center rounded-full px-2 py-1 text-cyan-50/85 transition-colors duration-[var(--duration-micro)] hover:bg-white/10 hover:text-white ${focusRing}`}
              whileHover={reduce ? undefined : { y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={spring.snappy}
            >
              {l.label}
            </motion.a>
          ))}
          <motion.a
            href="/#enquiry"
            className={`glass-chip inline-flex min-h-11 items-center rounded-full px-4 py-2 font-normal text-white transition-colors duration-[var(--duration-micro)] hover:bg-white/20 ${focusRing}`}
            whileHover={reduce ? undefined : { y: -1, scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={spring.snappy}
          >
            Start a project
          </motion.a>
        </nav>
      </header>
    </>
  );
}
