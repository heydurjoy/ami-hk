import type { Metadata } from "next";
import GlassPill from "@/components/GlassPill";
import MotionReel from "@/components/MotionReel";
import {
  CapabilitiesSection,
  CyberLoopSection,
  DeliverySection,
  MarketsSection,
  StackSection,
  VisionSection,
  WhySection,
} from "@/components/Sections";

export const metadata: Metadata = {
  title: "AMI HK PTY LTD — Engineering the Infrastructure Behind Mission-Critical Operations",
  description:
    "Hong Kong-based ICT EPC and systems integration for mission-critical environments: cybersecurity SOC/SIEM/SOR, DAS and telecommunications, specialised ICT sourcing and lifecycle support across Asia-Pacific.",
  openGraph: {
    title: "AMI HK PTY LTD — Mission-Critical ICT Infrastructure",
    description:
      "Design. Source. Integrate. Deliver. ICT EPC, cybersecurity, DAS & telecommunications and systems integration from Hong Kong to Asia-Pacific.",
    type: "website",
    url: "https://ami-hk.vercel.app/",
  },
};

export default function Home() {
  return (
    <>
      {/* Hero: WebGL shader field + capability reel */}
      <MotionReel />

      {/* Positioning */}
      <section className="stage" aria-label="About AMI HK">
        <div className="shell">
          <div className="grid gap-10 rounded-xl border border-line bg-white px-6 py-9 sm:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div>
              <p className="eyebrow mb-4">Positioning</p>
              <h2 className="title">Hong Kong based. Asia-Pacific positioned.</h2>
              <p className="lede mt-5 max-w-xl">
                An ICT EPC and systems integration company built for complex
                technology environments — secure infrastructure where
                availability, resilience and interoperability matter.
              </p>
              <p className="mt-5 leading-relaxed text-muted">
                Engineering-led, vendor-neutral and security-by-design: one
                accountable delivery chain from the first requirements
                conversation to long-term operational support.
              </p>
            </div>
            <dl className="grid content-start border-t border-line">
              {[
                ["Base", "Hong Kong"],
                ["Reach", "Asia-Pacific → International"],
                ["Model", "ICT EPC + systems integration"],
                ["Principle", "Vendor-neutral · security-by-design"],
                ["Environments", "Defence, government, transport, critical infrastructure, enterprise"],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[8.5rem_1fr] gap-4 border-b border-line py-3.5">
                  <dt className="font-mono text-[0.68rem] tracking-[0.22em] text-accent">{k.toUpperCase()}</dt>
                  <dd className="text-soft">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <CapabilitiesSection />
      <StackSection />
      <DeliverySection />
      <CyberLoopSection />
      <MarketsSection />
      <WhySection />
      <VisionSection />

      {/* Enquiry: glass-pill morph */}
      <section className="stage" id="enquiry" aria-label="Start a project">
        <div className="shell">
          <div className="grid items-end gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div>
          <p className="eyebrow mb-3">Start with the requirement</p>
          <h2 className="title">Tell us what must not fail.</h2>
          </div>
          <p className="lede max-w-xl lg:pb-2">
            Choose the capability and timeframe that fit your programme. The
            summary builds as you go — copy it and send it through your usual
            channel to our Hong Kong base.
          </p>
          </div>
          <div className="mt-10">
          <GlassPill />
          </div>
        </div>
      </section>
    </>
  );
}
