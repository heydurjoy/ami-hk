"use client";

/**
 * Real-content sections for AMI HK PTY LTD — Hong Kong-based ICT EPC &
 * systems integration for mission-critical and defence environments.
 * Copy is drawn only from the company profile: capabilities, the
 * mission-critical stack, gated delivery, the SOC/SIEM/SOR loop,
 * markets, and vision/mission. No clients, projects or statistics.
 *
 * Motion: house tokens from src/lib/motion.ts; transform/opacity only.
 * Reduced motion is honoured via MotionConfig (Providers) for Motion,
 * gsap.matchMedia for GSAP, and useReducedMotion for looping visuals.
 * Every section is one idea on one stage, light type, mobile-first.
 */

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { duration, ease, spring, stagger } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** House easeOut as a mutable tuple for Motion's types. */
const easeOut = ease.out as unknown as [number, number, number, number];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.expressive, ease: easeOut },
  },
};

const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: stagger.standard } },
};

const viewport = { once: true, margin: "-80px" } as const;

function SectionHead({
  eyebrow,
  title,
  lede,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
}) {
  return (
    <motion.div
      variants={staggerParent}
      initial="hidden"
      whileInView="show"
      viewport={viewport}
      className="grid items-end gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16"
    >
      <div>
        <motion.p variants={fadeUp} className="eyebrow mb-5">
          {eyebrow}
        </motion.p>
        <motion.h2 variants={fadeUp} className="title max-w-2xl">
          {title}
        </motion.h2>
      </div>
      {lede ? (
        <motion.p variants={fadeUp} className="lede max-w-xl lg:pb-2">
          {lede}
        </motion.p>
      ) : null}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Capabilities — interactive selector, layout-animated indicator,     */
/* crossfading detail panel.                                           */
/* ------------------------------------------------------------------ */

const capabilities = [
  {
    name: "ICT EPC",
    line: "Engineering, procurement and construction for ICT infrastructure.",
    detail:
      "From feasibility and architecture through installation, commissioning and support — one accountable delivery chain for the infrastructure behind mission-critical operations.",
    tags: ["Feasibility", "Architecture", "Installation", "Commissioning", "Support"],
  },
  {
    name: "Cybersecurity",
    line: "SOC, SIEM and SOR, operating as one closed loop.",
    detail:
      "Centralised monitoring, correlation and alerting, and structured investigation and response — security operations designed into the infrastructure, not bolted on.",
    tags: ["SOC", "SIEM", "SOR", "Monitoring", "Response"],
  },
  {
    name: "DAS & Telecommunications",
    line: "Coverage and communications, engineered as one layer.",
    detail:
      "Distributed antenna systems, RF, fibre, wireless and radio — the communications layer that keeps mission-critical operations connected.",
    tags: ["DAS", "RF", "Fibre", "Wireless", "Radio"],
  },
  {
    name: "Systems Integration",
    line: "Many systems, operating as one.",
    detail:
      "Networks, security, telecommunications and enterprise systems integrated to work as a single, coherent system — interoperable by design.",
    tags: ["Networks", "Security", "Telecoms", "Enterprise"],
  },
  {
    name: "Specialised Sourcing",
    line: "Hard-to-source ICT, sourced.",
    detail:
      "Mission-critical, defence and project-specific ICT equipment, including legacy and end-of-life items that standard channels no longer carry.",
    tags: ["Mission-critical", "Defence", "Project-specific", "Legacy / EOL"],
  },
  {
    name: "Lifecycle Support",
    line: "Support that outlasts commissioning.",
    detail:
      "Documentation, training, operational support and continuity — so systems keep performing long after handover.",
    tags: ["Documentation", "Training", "Operational support", "Continuity"],
  },
] as const;

export function CapabilitiesSection() {
  const [active, setActive] = useState(0);
  const capability = capabilities[active];

  return (
    <section id="capabilities" className="stage">
      <div className="shell">
        <SectionHead
          eyebrow="01 — Capabilities"
          title="What we engineer"
          lede="ICT EPC and systems integration for mission-critical and defence environments — from feasibility to lifecycle support."
        />
        <div className="mt-10 grid gap-10 md:grid-cols-[1fr_1.15fr] md:gap-16">
          <motion.ul
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={viewport}
            className="border-t border-line"
          >
            {capabilities.map((item, i) => {
              const selected = i === active;
              return (
                <motion.li key={item.name} variants={fadeUp} className="border-b border-line">
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="relative flex w-full items-baseline gap-4 py-4 pl-5 text-left"
                  >
                    {selected ? (
                      <motion.span
                        layoutId="capability-indicator"
                        transition={spring.morph}
                        aria-hidden
                        className="absolute left-0 top-1/2 h-8 w-[3px] -translate-y-1/2 rounded-full bg-accent"
                      />
                    ) : null}
                    <span className={`text-sm ${selected ? "text-accent" : "text-faint"}`}>
                      0{i + 1}
                    </span>
                    <span
                      className={`text-xl font-extralight transition-colors duration-200 ${
                        selected ? "text-ink" : "text-muted"
                      }`}
                    >
                      {item.name}
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </motion.ul>

          <div className="glass-card relative min-h-64 rounded-card p-7 sm:p-9" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={capability.name}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: duration.standard, ease: easeOut }}
              >
                <p className="text-2xl font-extralight leading-snug text-ink">
                  {capability.line}
                </p>
                <p className="lede mt-4">{capability.detail}</p>
                <ul className="mt-8 flex flex-wrap gap-2">
                  {capability.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full glass-card px-3.5 py-1.5 text-sm text-soft"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Mission-critical stack — GSAP pinned scrub on desktop, quiet        */
/* scroll reveal on mobile, static under reduced motion.               */
/* ------------------------------------------------------------------ */

const stackLayers = [
  { name: "Operations", line: "Monitoring, control and day-to-day operation" },
  { name: "Communications", line: "Secure voice, data and radio communications" },
  { name: "Network", line: "Mission-critical networks, redundancy and high availability" },
  { name: "Security", line: "Cybersecurity monitoring, detection and response" },
  { name: "Facility", line: "Data centres and the physical infrastructure beneath it all" },
] as const;

const stackPriorities = [
  "Resilience",
  "Security",
  "Availability",
  "Interoperability",
  "Scalability",
] as const;

export function StackSection() {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop dealt moment: the section pins and the layers settle
      // into alignment under the reader's scroll.
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: scope.current,
            start: "top top",
            end: "+=80%",
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
          },
        });
        tl.fromTo(
          ".stack-layer",
          {
            x: (i: number) => (i % 2 === 0 ? -56 : 56),
            opacity: 0.2,
          },
          { x: 0, opacity: 1, stagger: 0.15, duration: 1 },
        ).fromTo(
          ".stack-priority",
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, stagger: 0.08, duration: 0.5 },
          0.7,
        );
      });

      // Mobile: a single quiet reveal, no pin.
      mm.add("(max-width: 767px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.from(".stack-layer, .stack-priority", {
          opacity: 0,
          y: 24,
          stagger: stagger.standard,
          duration: duration.expressive,
          ease: "power3.out",
          scrollTrigger: { trigger: scope.current, start: "top 70%" },
        });
      });
      // Reduced motion: nothing is set — content rests visible.
    },
    { scope },
  );

  return (
    <section ref={scope} className="stage">
      <div className="shell">
        <SectionHead
          eyebrow="02 — Mission-critical stack"
          title="One stack, engineered as a system"
          lede="From operations down to facility, every layer is designed for the environments where failure is not an option."
        />
        <ol className="mt-10 space-y-3">
          {stackLayers.map((layer, i) => (
            <li
              key={layer.name}
              className="stack-layer grid items-baseline gap-x-8 gap-y-1 rounded-card glass-card px-6 py-5 sm:grid-cols-[16rem_1fr]"
            >
              <span className="text-xl font-extralight text-ink">
                {layer.name}
              </span>
              <span className="text-soft">{layer.line}</span>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap items-center gap-2">
          <span className="eyebrow mr-3">Design priorities</span>
          {stackPriorities.map((priority) => (
            <span
              key={priority}
              className="stack-priority rounded-full glass-card px-3.5 py-1.5 text-sm text-soft"
            >
              {priority}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Delivery — the mantra as four steps, the gates, and assurance.      */
/* ------------------------------------------------------------------ */

const mantraSteps = [
  { word: "Design", line: "Architecture and engineering for mission-critical requirements." },
  { word: "Source", line: "Specialised sourcing, including legacy and end-of-life ICT." },
  { word: "Integrate", line: "Networks, security, telecoms and enterprise systems as one." },
  { word: "Deliver", line: "Deployment, testing, commissioning and support." },
] as const;

const deliveryGates = [
  "Discover",
  "Design",
  "Source",
  "Integrate",
  "Deliver",
  "Verify",
  "Operate",
] as const;

const deliveryChain =
  "Consult → Design → Engineer → Source → Integrate → Deploy → Test → Commission → Support";

export function DeliverySection() {
  return (
    <section id="delivery" className="stage">
      <div className="shell">
        <SectionHead
          eyebrow="03 — Delivery"
          title="Design. Source. Integrate. Deliver."
          lede="A gated delivery model for project delivery in mission-critical environments — every stage verified before the next begins."
        />

        <motion.ol
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8"
        >
          {mantraSteps.map((step, i) => (
            <motion.li key={step.word} variants={fadeUp} className="border-t border-line pt-5">
              <span className="text-sm text-accent">0{i + 1}</span>
              <h3 className="mt-2 text-3xl font-extralight text-ink">{step.word}</h3>
              <p className="mt-3 leading-relaxed text-muted">{step.line}</p>
            </motion.li>
          ))}
        </motion.ol>

        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="mt-10"
        >
          <motion.p variants={fadeUp} className="eyebrow mb-5">
            Delivery gates
          </motion.p>
          <motion.ol variants={fadeUp} className="flex flex-wrap items-center gap-y-3">
            {deliveryGates.map((gate, i) => (
              <li key={gate} className="flex items-center">
                <span className="rounded-full glass-card px-4 py-2 text-soft">
                  {gate}
                </span>
                {i < deliveryGates.length - 1 ? (
                  <span aria-hidden className="mx-2 text-faint">
                    →
                  </span>
                ) : null}
              </li>
            ))}
          </motion.ol>
          <motion.p variants={fadeUp} className="mt-8 max-w-xl leading-relaxed text-muted">
            Assurance is built into delivery, not added at the end: factory and site
            acceptance testing (FAT and SAT), validation, as-built and O&amp;M
            documentation, and training.
          </motion.p>
          <motion.p variants={fadeUp} className="mt-4 text-sm text-faint">
            {deliveryChain}
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Cybersecurity loop — SOC / SIEM / SOR as an animated closed loop.   */
/* ------------------------------------------------------------------ */

const loopNodes = ["Data sources", "Collection", "SIEM", "Analytics", "SOC", "SOR"] as const;

const cyberDefinitions = [
  {
    term: "SOC",
    line: "Centralised monitoring — one watch over the whole environment.",
  },
  {
    term: "SIEM",
    line: "Correlation, analysis and alerting across every data source.",
  },
  {
    term: "SOR",
    line: "Investigation, response and remediation — closing the loop.",
  },
] as const;

const responseVerbs = ["Investigate", "Contain", "Remediate", "Learn", "Improve"] as const;

function CyberLoopVisual() {
  const reduce = useReducedMotion() ?? false;
  const centre = 170;
  const radius = 118;

  return (
    <svg
      viewBox="0 0 340 340"
      aria-hidden
      className="mx-auto w-full max-w-sm text-ink"
      role="presentation"
    >
      {/* Slowly turning dashed ring: the loop never stops. */}
      <motion.g
        style={{ transformOrigin: `${centre}px ${centre}px` }}
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 60, ease: "linear", repeat: Infinity }}
      >
        <circle
          cx={centre}
          cy={centre}
          r={radius}
          fill="none"
          stroke="var(--color-line)"
          strokeWidth="1.5"
          strokeDasharray="3 7"
        />
      </motion.g>

      {/* A signal travelling the loop. */}
      {!reduce ? (
        <circle r="4" fill="var(--color-accent)">
          <animateMotion
            dur="14s"
            repeatCount="indefinite"
            path={`M ${centre} ${centre - radius} a ${radius} ${radius} 0 1 1 -0.1 0`}
          />
        </circle>
      ) : null}

      {loopNodes.map((node, i) => {
        const angle = ((i * 60 - 90) * Math.PI) / 180;
        const x = centre + radius * Math.cos(angle);
        const y = centre + radius * Math.sin(angle);
        const words = node.split(" ");
        return (
          <g key={node}>
            <circle
              cx={x}
              cy={y}
              r="31"
              fill="#ffffff"
              stroke="#d7dde8"
              strokeWidth="1"
            />
            <text
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="11"
              fontWeight="300"
              fill="currentColor"
            >
              {words.length > 1 ? (
                <>
                  <tspan x={x} dy="-0.55em">
                    {words[0]}
                  </tspan>
                  <tspan x={x} dy="1.15em">
                    {words.slice(1).join(" ")}
                  </tspan>
                </>
              ) : (
                node
              )}
            </text>
          </g>
        );
      })}

      <text
        x={centre}
        y={centre}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="11"
        letterSpacing="3"
        fill="var(--color-accent)"
      >
        CLOSED LOOP
      </text>
    </svg>
  );
}

export function CyberLoopSection() {
  return (
    <section className="stage">
      <div className="shell">
        <SectionHead
          eyebrow="04 — Cybersecurity"
          title="A closed loop: SOC, SIEM, SOR"
          lede="Data sources feed collection, SIEM correlation and analytics; the SOC monitors and SOR responds — and every cycle improves the next."
        />
        <div className="mt-10 grid items-center gap-12 md:grid-cols-2 md:gap-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={viewport}
            transition={{ duration: duration.expressive, ease: easeOut }}
          >
            <CyberLoopVisual />
            <p className="sr-only">
              The cybersecurity loop runs from data sources through collection, SIEM and
              analytics to the SOC and SOR, then back again.
            </p>
          </motion.div>

          <motion.div
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={viewport}
          >
            <dl className="border-t border-line">
              {cyberDefinitions.map((item) => (
                <motion.div
                  key={item.term}
                  variants={fadeUp}
                  className="flex items-baseline gap-6 border-b border-line py-5"
                >
                  <dt className="w-16 shrink-0 text-xl font-extralight text-accent">
                    {item.term}
                  </dt>
                  <dd className="leading-relaxed text-muted">{item.line}</dd>
                </motion.div>
              ))}
            </dl>
            <motion.p variants={fadeUp} className="mt-8 text-sm tracking-wide text-faint">
              {responseVerbs.join("  →  ")}
            </motion.p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Markets — five rows, hover / tap / focus to reveal.                 */
/* ------------------------------------------------------------------ */

const markets = [
  {
    name: "Defence & National Security",
    line: "Secure ICT, mission-critical networks, C2/C3, data centres and secure communications — with the redundancy, high availability and monitoring defence operations demand.",
  },
  {
    name: "Government",
    line: "Secure, resilient ICT and communications infrastructure for public institutions, delivered and supported end to end.",
  },
  {
    name: "Transportation",
    line: "Communications, networks and monitoring for transport operations that must stay available, around the clock.",
  },
  {
    name: "Critical Infrastructure",
    line: "Resilient networks, security monitoring and continuity for the essential services everything else depends on.",
  },
  {
    name: "Enterprise & Industrial",
    line: "Integrated networks, security and telecommunications for complex enterprise and industrial environments.",
  },
] as const;

export function MarketsSection() {
  const [active, setActive] = useState(0);

  return (
    <section id="markets" className="stage">
      <div className="shell">
        <SectionHead
          eyebrow="05 — Markets"
          title="Where we work"
          lede="Environments where communications, security and availability cannot fail."
        />
        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="mt-10 border-t border-line"
        >
          {markets.map((market, i) => {
            const selected = i === active;
            return (
              <motion.article
                key={market.name}
                variants={fadeUp}
                layout
                className="border-b border-line"
              >
                <button
                  type="button"
                  aria-expanded={selected}
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="flex w-full items-baseline justify-between gap-6 py-6 text-left"
                >
                  <span
                    className={`text-2xl font-extralight transition-colors duration-200 sm:text-3xl ${
                      selected ? "text-ink" : "text-muted"
                    }`}
                  >
                    {market.name}
                  </span>
                  <span className={`text-sm ${selected ? "text-accent" : "text-faint"}`}>
                    0{i + 1}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {selected ? (
                    <motion.p
                      key="detail"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: duration.standard, ease: easeOut }}
                      className="max-w-3xl pb-7 leading-relaxed text-muted"
                    >
                      {market.line}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Why AMI HK                                                          */
/* ------------------------------------------------------------------ */

const whyPoints = [
  {
    title: "Engineering capability",
    line: "ICT EPC and systems integration, engineered end to end.",
  },
  {
    title: "Mission-critical mindset",
    line: "Built for environments where failure is not an option.",
  },
  {
    title: "Systems thinking",
    line: "Networks, security, telecoms and facilities designed as one system.",
  },
  {
    title: "Vendor-neutral",
    line: "Technology chosen for the requirement, not tied to a single vendor.",
  },
  {
    title: "Specialised sourcing",
    line: "Mission-critical, defence and project-specific ICT — including legacy and end-of-life.",
  },
  {
    title: "End-to-end delivery",
    line: "From design to lifecycle support, one accountable delivery chain.",
  },
  {
    title: "Hong Kong & Asia-Pacific",
    line: "Based in Hong Kong, positioned for Asia-Pacific and international work.",
  },
] as const;

export function WhySection() {
  return (
    <section className="stage">
      <div className="shell">
        <SectionHead eyebrow="06 — Why AMI HK" title="Why AMI HK" />
        <motion.ul
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="mt-10 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3"
        >
          {whyPoints.map((point) => (
            <motion.li key={point.title} variants={fadeUp} className="border-t border-line py-6">
              <h3 className="text-xl font-extralight text-ink">{point.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{point.line}</p>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Vision & mission — the closing statement.                           */
/* ------------------------------------------------------------------ */

export function VisionSection() {
  return (
    <section className="stage">
      <div className="shell">
        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={viewport}
          className="mx-auto max-w-4xl text-center"
        >
          <motion.p variants={fadeUp} className="eyebrow mb-8">
            Vision &amp; mission
          </motion.p>
          <motion.h2
            variants={fadeUp}
            className="text-3xl font-extralight leading-snug text-ink sm:text-4xl"
          >
            A trusted regional partner for mission-critical ICT, cybersecurity and
            telecommunications.
          </motion.h2>
          <motion.p variants={fadeUp} className="lede mt-8">
            Our mission: secure, resilient and intelligently integrated infrastructure —
            delivered with confidence, continuity and control.
          </motion.p>
          <motion.p
            variants={fadeUp}
            className="mt-12 text-sm uppercase tracking-[0.3em] text-accent"
          >
            Design • Source • Integrate • Deliver
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
