# AMI HK PTY LTD — corporate website

Static Next.js website for **AMI HK PTY LTD**, Hong Kong-based ICT EPC &
systems integration for mission-critical environments.

> Engineering the Infrastructure Behind Mission-Critical Operations
> Design · Source · Integrate · Deliver

Live: https://ami-hk.vercel.app · Repo: https://github.com/heydurjoy/ami-hk
(Vercel project `ami-hk`, team DjCodes, Git-linked — pushes to `main`
auto-deploy.)

## Stack

- Next.js 16 (App Router, `output: "export"` — completely static, no
  backend/database/auth/API routes), React 19, TypeScript, Tailwind 4
- Motion (`motion/react`) springs/layout, GSAP + ScrollTrigger, Lenis
  smooth scroll (single RAF loop via GSAP ticker)
- Raw WebGL fragment shader (`src/components/ShaderField.tsx`, no
  three.js): living colour field behind the capability reel, palette
  lerps per card, pointer parallax, DPR-capped, pauses off-screen,
  CSS-gradient fallback, reduced-motion safe

## Site map

- `/` — capability reel hero (ICT EPC / Cybersecurity / DAS & Telecom /
  Integration / Sourcing / Support), positioning, capabilities selector,
  mission-critical stack, delivery model, SOC/SIEM/SOR loop, markets,
  why AMI HK, vision/mission, glass-pill enquiry morph
- `/work/` — Delivery & Markets (delivery gates, cyber loop, markets, stack)
- `/about/` — company, positioning, why, vision/mission

Content source: `AMI_HK_PTY_LTD_Corporate_Profile_2026_Final.pdf`
(corporate profile 2026). No clients, projects, certifications, stats or
contact details are claimed — none were in the profile.

## Enquiry CTA — placeholder note

There are no published contact details yet, so the enquiry pill does
**not** fake a submission: it builds an enquiry summary (capability,
timeframe, scale) with a "copy summary" action. When a real contact
email/form endpoint exists, wire the CTA in `src/components/GlassPill.tsx`
to it and update the copy in `src/app/page.tsx`.

## Run / build

```bash
npm install
npm run dev            # http://localhost:3000
npm run typecheck
npm run build          # static export into out/
python3 -m http.server 4173 --directory out   # preview export
```

## Open items (need owner input)

- Contact email / phone / address for the enquiry CTA and footer
- Logo / brand colours (currently text wordmark + drawn monogram favicon)
- Custom domain (currently ami-hk.vercel.app)
- Any projects, clients or certifications cleared for publication
