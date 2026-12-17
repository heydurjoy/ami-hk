"use client";
import { motion, useScroll, useSpring } from "motion/react";
import { spring } from "@/lib/motion";

// Plain <a> on purpose: full static page loads let the browser's
// cross-document View Transition animate between pages (see globals.css).
const links = [
  { href: "/", label: "Home" },
  { href: "/work/", label: "Work" },
  { href: "/about/", label: "About" },
];

export default function Nav() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, spring.progress);
  return (
    <>
      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-accent-bright"
        style={{ scaleX }}
      />
      <header className="shell flex items-center justify-between py-6">
        <a href="/" className="text-sm tracking-wide text-muted transition-colors duration-[var(--duration-micro)] hover:text-ink">
          Turhan&rsquo;s project
        </a>
        <nav aria-label="Main" className="flex gap-6 text-sm">
          {links.map((l) => (
            <motion.a
              key={l.href}
              href={l.href}
              className="text-soft transition-colors duration-[var(--duration-micro)] hover:text-ink"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={spring.snappy}
            >
              {l.label}
            </motion.a>
          ))}
        </nav>
      </header>
    </>
  );
}
