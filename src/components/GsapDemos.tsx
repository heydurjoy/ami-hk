"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { duration, stagger } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export function SplitReveal() {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create(".split-target", { type: "chars" });
        gsap.from(split.chars, {
          yPercent: 110,
          opacity: 0,
          stagger: stagger.tight,
          duration: duration.expressive,
          ease: "power3.out",
          scrollTrigger: { trigger: scope.current, start: "top 75%" },
        });
        return () => split.revert();
      });
    },
    { scope },
  );
  return (
    <div ref={scope}>
      <h3 className="split-target overflow-hidden text-4xl font-extralight text-ink sm:text-5xl" aria-label="Characters, choreographed.">
        Characters, choreographed.
      </h3>
      <p className="lede mt-4 max-w-md">
        GSAP SplitText (now free for everyone) splits the line; ScrollTrigger
        plays it exactly when it enters.
      </p>
    </div>
  );
}

export function PinnedScrub() {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".pin-stage",
            start: "top top",
            end: "+=120%",
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
          },
        });
        tl.fromTo(".pin-orb",
            { scale: 0.4, xPercent: -60, opacity: 0.35 },
            { scale: 1.6, xPercent: 60, opacity: 1, duration: 1 })
          .fromTo(".pin-line-1", { opacity: 0.15, y: 24 }, { opacity: 1, y: 0, duration: 0.4 }, 0)
          .fromTo(".pin-line-2", { opacity: 0.15, y: 24 }, { opacity: 1, y: 0, duration: 0.4 }, 0.35)
          .fromTo(".pin-line-3", { opacity: 0.15, y: 24 }, { opacity: 1, y: 0, duration: 0.4 }, 0.7);
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".pin-line-1, .pin-line-2, .pin-line-3", { opacity: 1, y: 0 });
      });
    },
    { scope },
  );
  return (
    <div ref={scope}>
      <div className="pin-stage stage relative overflow-hidden">
        <div className="shell relative">
          <div aria-hidden className="pin-orb absolute -top-10 right-0 h-44 w-44 rounded-full bg-teal-200/70 blur-xl" />
          <p className="eyebrow mb-8">
            GSAP · pinned + scrubbed timeline — keep scrolling
          </p>
          <div className="relative space-y-3 text-4xl font-extralight leading-tight text-ink sm:text-6xl">
            <p className="pin-line-1">The page holds still.</p>
            <p className="pin-line-2">Your scroll drives time.</p>
            <p className="pin-line-3">Then it lets go.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
