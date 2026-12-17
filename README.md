# Turhan's project — the smoothest static site

A **completely static** Next.js website that feels like the smoothest
interactive experience. No backend, no database, no auth, no API routes.
`next build` prerenders everything into plain files in `out/`; all
interactivity is client-side.

## Look at this first — the motion taste demo

The home page opens with the taste demo, very very motion on purpose:

1. **Motion reel** (`src/components/MotionReel.tsx`) — the hero. One
   template repeated over 7 cards (MOTION / GSAP / LENIS / TASTE / GLASS /
   STATIC / ALL OF IT): saturated colour field, cyclorama floor with a
   glossy shadow, chunky CSS/SVG object with its own micro-animation,
   persistent header + counter, huge title bottom-left, monospace footer.
   Auto-plays every 2.4s (two ~1.2s beats, so the copy stays readable)
   with springy overshoot entrances, staggered title letters, colour-field
   crossfades and a slow camera push; the last card is an outro montage
   of all the motifs, then it loops.
   The colour field is a **raw-WebGL fragment shader**
   (`src/components/ShaderField.tsx`, no three.js, no new dependencies):
   domain-warped fbm noise / aurora flow over a cyclorama horizon glow,
   palette lerping smoothly to each card's colours, gentle pointer/touch
   parallax warp. DPR capped (1.5, 1.25 on small screens), drawing pauses
   off-screen / tab-hidden, context-loss safe. No WebGL or reduced
   motion → the CSS gradient underneath shows instead; canvas is
   aria-hidden and pointer-events-none. Tweak palettes via each card's
   `shader` stops in `MotionReel.tsx`; tweak the look in the `FRAG`
   shader in `ShaderField.tsx`.
   Controls: click/tap the stage or use ←/→ (when focused) to advance,
   progress segments jump to a card, prev/play-pause/next bottom-right.
   Pauses on hover, keyboard focus, interaction (resumes after 5s idle),
   when scrolled off-screen or the tab is hidden. Reduced motion: no
   auto-play, no camera push, manual advance only.
2. **Glass pill** (`src/components/GlassPill.tsx`) — second section.
   "Table for 2 · 20:30" morphs into a frosted panel; guest stepper and
   time chips update pill, summary and CTA in sync; confirm, then it
   collapses back showing your choices. Esc closes.

Everything below is the quieter library demos (Lenis, layout, drag,
SplitText, pinned scrub, native CSS timelines, View Transitions).

## Run it

```bash
cd ~/workspace/turhans-project
npm install
npm run dev          # develop → http://localhost:3000
```

Preview the exported static site exactly as it would be hosted:

```bash
npm run build        # emits out/
python3 -m http.server 4173 --directory out   # → http://localhost:4173
# (or: npx serve out)
```

Live at https://ami-hk.vercel.app (repo heydurjoy/ami-hk, Vercel
Git-linked, `main` auto-deploys). Any static host works equally.

## How static export is configured

`next.config.ts`: `output: "export"`, `images.unoptimized: true` (no image
server), `trailingSlash: true` (so `/about/` and `/work/` resolve as folders
on any plain file server). Pages: `/`, `/work/`, `/about/`.

## What makes it feel smooth

1. **Lenis inertial scroll, one RAF loop** — `src/components/Providers.tsx`.
   Lenis is driven from GSAP's ticker (`gsap.ticker.add`, `lagSmoothing(0)`)
   and feeds `ScrollTrigger.update`, so scrolling + scrubbed animation share
   a single frame loop. No double-RAF jitter.
2. **Motion springs for UI** — `src/components/MotionDemos.tsx`. Staggered
   hero entrance, parallax (`useScroll`/`useTransform`), layout animation +
   `AnimatePresence` exits, drag with momentum/elastic constraints,
   `whileInView` reveals, magnetic buttons, spring scroll-progress bar.
   Springs settle naturally; fixed durations feel mechanical.
3. **GSAP scroll choreography** — `src/components/GsapDemos.tsx`.
   SplitText character reveal and a pinned, scrubbed timeline via
   ScrollTrigger, cleaned up with `@gsap/react`'s `useGSAP`.
4. **Native CSS scroll-driven animations** — `globals.css`
   (`animation-timeline: view()` / `scroll()`), zero JS, compositor-driven,
   with `@supports` fallback so content is always visible.
5. **View Transitions between pages** — `@view-transition { navigation: auto }`
   in `globals.css` + plain `<a>` links. Because pages are static files,
   Chromium cross-fades real navigations; other browsers navigate normally.
6. **Performance rules** — animate only `transform`/`opacity`; light
   typography, one idea per section; `prefers-reduced-motion` respected in
   Motion (`MotionConfig reducedMotion="user"`), GSAP (`matchMedia`), Lenis
   (disabled), and CSS.

WebGL is raw (no React Three Fiber / three.js — that would add ~hundreds
of KB). One fullscreen fragment shader as the reel's living background;
everything else stays springs + inertia.

## Stack (installed versions)

- Next.js 16.5.3 (App Router, static export), React 19.3.1, TypeScript 7.0.2
- Tailwind CSS 4.3.5
- motion 15.0.3 (`motion/react`, formerly Framer Motion)
- gsap 3.15.1 + @gsap/react 2.1.2 (SplitText included free in the package)
- lenis 1.3.31

## Where to tweak

| Feel | File |
| --- | --- |
| Scroll inertia (`lerp`) | `src/components/Providers.tsx` |
| Hero / springs / drag / magnetic | `src/components/MotionDemos.tsx` |
| WebGL shader field (palette / FRAG) | `src/components/ShaderField.tsx`, card `shader` stops in `MotionReel.tsx` |
| Pinned scrub / SplitText | `src/components/GsapDemos.tsx` |
| CSS timelines / page transitions | `src/app/globals.css` |
| Page content | `src/app/page.tsx`, `src/app/work/page.tsx`, `src/app/about/page.tsx` |

## Design + motion system (polish pass)

Principles applied manually from taste-skill (design-taste-frontend),
LottieFiles motion-design, and iart-ai motion-skills (pacing/consistency
only) — no external skills/repos installed or run.

**Taste rules**
- One design system: palette/type/radii tokens in `globals.css` `@theme`
  (`paper/ink/soft/muted/faint/line/accent`, `rounded-card/panel`), used
  everywhere instead of ad-hoc stone/teal classes.
- One section per screen (`.stage` = 100svh, centred), identical left/right
  edges via one `.shell` container (48rem max, 1.5rem padding) on all pages.
- Hero entrance + two "dealt moments" only: the glass-pill morph and the
  pinned GSAP scrub. Every other demo was quietened (bordered white cards,
  no heavy shadows/solid colour blocks) so hierarchy reads.
- Plain copy, no filler badges/stats/gradients. Visible `:focus-visible`
  ring on every interactive element.

**Motion direction** — tokens in `src/lib/motion.ts`, mirrored as CSS vars:
- Durations: micro 180ms (hover/press), standard 350ms (entrances, page
  transitions), expressive 700ms (hero, character reveals). Exits ≈ 0.7×
  entrances.
- Springs: `gentle` 120/18 (default UI), `snappy` 400/30 (small controls),
  `follow` 180/16 (magnetic/tilt), `morph` 260/28 (shared-element),
  `progress` 90/25 (scroll bar). House easing `cubic-bezier(.22,1,.36,1)`.
- Stagger: tight 30ms (characters), standard 80ms (words/rows),
  relaxed 120ms (lines).
- Intent: calm confidence. Disney adapted — slow in/out, follow-through
  overshoot, anticipation press states, staging (one focal motion at a
  time), arcs for pointer motion, zero exaggeration.
- `prefers-reduced-motion`: Lenis off, Motion `reducedMotion="user"`,
  GSAP matchMedia, CSS animations off, glass morph becomes instant,
  tilt disabled, count-ups set instantly.

**Glass pill** (`src/components/GlassPill.tsx`) — after the Sean Galt
reservation-pill concept shared by @guanmo_ai: frosted pill
("Table for 2 · 20:30") morphs into a glass panel via Motion `layoutId`
shared-element animation, spring `morph`, staggered inner rows, animated
count-up values, backdrop-blur + rim-light inset highlights, subtle
springed 3D tilt (mouse only). Keyboard: real `<button>`, `aria-expanded`,
focus moves to panel heading, Esc closes and returns focus to the pill.

**Verification (polish pass)**: `npm run typecheck` + `npm run build`
green, all routes static; exported `out/` (1.2 MB) served as plain files,
`/`, `/about/`, `/work/` all 200, glass pill present in prerendered HTML.
Browser width checks at 1440/1024/768/390 could NOT be run: the VM's
bundled Chromium won't start standalone (requires a policy wrapper) and
no other headless browser is installed. CSS-level checks instead: single
`.shell` edges, panel width `min(22rem, 100vw - 6rem)`, no fixed
pixel widths or `nowrap` in `src/`, fluid `clamp()` titles. Re-check
visually in a real browser at those widths before any deploy.
