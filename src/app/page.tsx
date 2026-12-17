import { DragDemo, LayoutDemo, MagneticButton, RevealLines } from "@/components/MotionDemos";
import { PinnedScrub, SplitReveal } from "@/components/GsapDemos";
import GlassPill from "@/components/GlassPill";
import MotionReel from "@/components/MotionReel";

/**
 * Page rhythm: the motion reel IS the hero (very, very motion — a taste
 * of what is being built), glass-pill morph second, then quieter demos
 * and the pinned GSAP scrub. One section per screen below the reel.
 */
function Section({ label, title, children }: { label: string; title: string; children: React.ReactNode }) {
  return (
    <section className="stage">
      <div className="shell">
        <p className="eyebrow mb-3">{label}</p>
        <h2 className="title mb-10">{title}</h2>
        {children}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <MotionReel />

      <Section label="Motion · shared-element layout (layoutId)" title="One object, two shapes">
        <GlassPill />
        <p className="mt-6 max-w-md leading-relaxed text-muted">
          Tap the pill. The same glass shell morphs into the panel — then
          change guests and time: pill, summary and button update in sync,
          and it collapses back showing your choices. Esc closes it.
        </p>
      </Section>

      <Section label="Lenis · inertial smooth scroll" title="Scrolling with momentum">
        <p className="lede max-w-md">
          You&rsquo;re already feeling it. Lenis eases every wheel and trackpad
          gesture, driven from GSAP&rsquo;s ticker so scrolling and animation
          share one frame loop. Nothing fights, nothing jitters.
        </p>
        <div className="mt-8">
          <MagneticButton href="/work/">Magnetic button → see Work</MagneticButton>
        </div>
      </Section>

      <Section label="Motion · layout + AnimatePresence" title="Interfaces that rearrange themselves">
        <LayoutDemo />
      </Section>

      <Section label="Motion · drag + gestures" title="Grab it, throw it">
        <DragDemo />
      </Section>

      <Section label="Motion · whileInView" title="Quiet entrances">
        <RevealLines />
      </Section>

      <Section label="GSAP · SplitText + ScrollTrigger" title="Type in motion">
        <SplitReveal />
      </Section>

      <PinnedScrub />

      {/* Native CSS scroll-driven animations: no JavaScript at all in this section. */}
      <Section label="Native CSS · animation-timeline: view() / scroll()" title="Zero-JavaScript motion">
        <div className="css-progress mb-10 h-[3px] w-full rounded bg-accent-bright" aria-hidden />
        <div className="lede space-y-6">
          <p className="css-reveal">This paragraph rises on a CSS view timeline — the browser compositor does the work, no JS runs.</p>
          <p className="css-reveal">The bar above fills on a scroll timeline. Where unsupported, everything simply shows, fully visible.</p>
          <p className="css-reveal">That&rsquo;s the cheapest smoothness there is: free, off the main thread.</p>
        </div>
      </Section>

      <Section label="View Transitions · page changes" title="Pages that melt into each other">
        <p className="lede mb-8 max-w-md">
          Try it — navigation cross-fades instead of cutting (Chromium; other
          browsers just navigate).
        </p>
        <div className="flex flex-wrap gap-3">
          <MagneticButton href="/about/">Go to About →</MagneticButton>
          <MagneticButton href="/work/">Go to Work →</MagneticButton>
        </div>
      </Section>
    </>
  );
}
