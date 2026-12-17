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
          <div className="liquid-glass grid gap-8 rounded-[2rem] px-6 py-10 sm:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
          <p className="eyebrow mb-3">AMI HK PTY LTD · Hong Kong — Asia-Pacific</p>
          <h2 className="title">
            Engineering the infrastructure behind mission-critical operations.
          </h2>
          </div>
          <div>
          <p className="lede">
            A Hong Kong-based ICT EPC and systems integration company, built for
            complex technology environments — the design, sourcing,
            implementation, integration and support of secure infrastructure
            where availability, resilience and interoperability matter.
          </p>
          <p className="mt-8 text-sm tracking-[0.25em] text-accent uppercase">
            Design · Source · Integrate · Deliver
          </p>
          <p className="mt-6 leading-relaxed text-muted">
            Engineering-led. Vendor-neutral. Security-by-design. One accountable
            delivery chain, from the first requirements conversation to
            long-term operational support.
          </p>
          </div>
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
