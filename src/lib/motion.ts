/**
 * Motion system — direction before code.
 *
 * Emotional intent: calm confidence. Nothing bounces for attention;
 * springs settle like a held breath released. Two "dealt moments" per
 * page (the glass-pill morph, the pinned GSAP scrub); everything else
 * is quiet micro-interaction using these same tokens.
 *
 * Disney principles, adapted for UI:
 * - Slow in / slow out  → easeOut curve + spring damping everywhere.
 * - Follow-through       → springs slightly overshoot, then settle.
 * - Anticipation         → press states scale down before actions fire.
 * - Staging              → one focal motion at a time; stagger supports it.
 * - Arcs                 → magnetic/tilt motion travels on curves, not rails.
 * - Exaggeration         → deliberately none. Restraint is the style.
 *
 * Mirrored as CSS variables in globals.css for CSS/GSAP parity.
 */

/** Duration scale (seconds). Exits run ~0.7× their entrance. */
export const duration = {
  micro: 0.18, // hover, press, state feedback
  standard: 0.35, // entrances, layout shifts, page transitions
  expressive: 0.7, // hero, character reveals, dealt moments
} as const;

/** Easing scale. easeOut is the house curve (slow out, no bounce). */
export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
} as const;

/** Spring scale. Prefer springs for anything the user touches. */
export const spring = {
  /** Default UI spring: gentle settle, whisper of overshoot. */
  gentle: { type: "spring", stiffness: 120, damping: 18 },
  /** Small controls: nav, buttons. Quick, no wobble. */
  snappy: { type: "spring", stiffness: 400, damping: 30 },
  /** Pointer-following: magnetic buttons, tilt. Trails the hand. */
  follow: { type: "spring", stiffness: 180, damping: 16 },
  /** Shared-element morphs: firmer, so shape reads while it travels. */
  morph: { type: "spring", stiffness: 260, damping: 28, mass: 0.9 },
  /** Scroll progress: heavily damped so it glides, never twitches. */
  progress: { type: "spring", stiffness: 90, damping: 25, mass: 0.4 },
} as const;

/** Stagger rhythm (seconds between siblings). */
export const stagger = {
  tight: 0.03, // characters
  standard: 0.08, // words, list rows
  relaxed: 0.12, // lines of type
} as const;
