import type { Metadata } from "next";
import { VisionSection, WhySection } from "@/components/Sections";

export const metadata: Metadata = {
  title: "About — AMI HK PTY LTD",
  description:
    "AMI HK PTY LTD is a Hong Kong-based ICT EPC and systems integration company engineering the infrastructure behind mission-critical operations across Asia-Pacific.",
};

const positioning = [
  {
    place: "Hong Kong",
    line: "Our base — engineering, sourcing and delivery anchored in Hong Kong.",
  },
  {
    place: "Asia-Pacific",
    line: "Positioned for mission-critical programmes across the region.",
  },
  {
    place: "International",
    line: "A regional partner with the reach to support work beyond it.",
  },
] as const;

export default function About() {
  return (
    <>
      <section className="stage pt-28 sm:pt-32">
        <div className="shell">
          <p className="eyebrow mb-6">About AMI HK</p>
          <h1 className="max-w-2xl text-4xl font-extralight leading-tight text-ink sm:text-5xl">
            A Hong Kong engineering partner for mission‑critical infrastructure.
          </h1>
          <p className="lede mt-8 max-w-xl">
            AMI HK PTY LTD is a Hong Kong-based ICT EPC and systems integration
            company. We design, source, integrate and deliver the secure ICT,
            cybersecurity and telecommunications infrastructure that defence and
            mission-critical environments depend on.
          </p>
          <p className="mt-6 max-w-xl leading-relaxed text-muted">
            Our work spans ICT EPC, cybersecurity operations (SOC, SIEM and SOR),
            DAS and telecommunications, systems integration, specialised sourcing
            and lifecycle support — including secure ICT, mission-critical
            networks, C2/C3, data centres and secure communications, engineered
            with redundancy, high availability and monitoring throughout.
          </p>
        </div>
      </section>

      <section className="stage">
        <div className="shell">
          <p className="eyebrow mb-6">Positioning</p>
          <h2 className="title max-w-xl">Hong Kong based, regionally positioned</h2>
          <div className="mt-14 grid gap-10 sm:grid-cols-3 sm:gap-8">
            {positioning.map((item, i) => (
              <article key={item.place} className="css-reveal border-t border-line pt-5">
                <span className="text-sm text-accent">0{i + 1}</span>
                <h3 className="mt-2 text-2xl font-extralight text-ink">{item.place}</h3>
                <p className="mt-3 leading-relaxed text-muted">{item.line}</p>
              </article>
            ))}
          </div>
          <p className="lede mt-14 max-w-xl">
            Vendor-neutral and systems-led, we take one accountable chain from
            feasibility and architecture to installation, commissioning and
            lifecycle support.
          </p>
        </div>
      </section>

      <WhySection />
      <VisionSection />
    </>
  );
}
