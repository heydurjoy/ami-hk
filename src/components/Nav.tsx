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
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700";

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
      <header className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-5">
        <a
          href="/"
          aria-label="AMI HK PTY LTD — home"
          className={`rounded-sm text-base font-semibold tracking-[0.18em] text-ink transition-colors duration-[var(--duration-micro)] hover:text-accent ${focusRing}`}
        >
          AMI HK{" "}
          <span className="font-light tracking-[0.24em] text-muted">PTY LTD</span>
        </a>
        <nav
          aria-label="Main"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm sm:gap-x-6"
        >
          {links.map((l) => (
            <motion.a
              key={l.href}
              href={l.href}
              className={`rounded-sm py-1 text-soft transition-colors duration-[var(--duration-micro)] hover:text-ink ${focusRing}`}
              whileHover={reduce ? undefined : { y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={spring.snappy}
            >
              {l.label}
            </motion.a>
          ))}
          <motion.a
            href="/#enquiry"
            className={`inline-flex min-h-10 items-center rounded-full bg-slate-900 px-4 py-2 text-white transition-colors duration-[var(--duration-micro)] hover:bg-teal-800 ${focusRing}`}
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
