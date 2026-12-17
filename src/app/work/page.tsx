import type { Metadata } from "next";
import {
  CyberLoopSection,
  DeliverySection,
  MarketsSection,
  StackSection,
} from "@/components/Sections";

export const metadata: Metadata = {
  title: "Delivery & Markets — AMI HK PTY LTD",
  description:
    "How AMI HK PTY LTD delivers: Design, Source, Integrate, Deliver — gated project delivery, the SOC/SIEM/SOR cybersecurity loop, and the mission-critical markets we serve.",
};

export default function Delivery() {
  return (
    <>
      <section className="stage pt-32 sm:pt-36">
        <div className="shell">
          <p className="eyebrow mb-6">Delivery &amp; markets</p>
          <h1 className="max-w-2xl text-4xl font-extralight leading-tight text-ink sm:text-5xl">
            Delivery, engineered end to end.
          </h1>
          <p className="lede mt-8 max-w-xl">
            Mission-critical infrastructure is only as good as the way it is
            delivered. Ours runs Design • Source • Integrate • Deliver — gated,
            tested and supported, for defence, government, transportation,
            critical infrastructure and enterprise environments.
          </p>
        </div>
      </section>

      <DeliverySection />
      <CyberLoopSection />
      <MarketsSection />
      <StackSection />
    </>
  );
}
