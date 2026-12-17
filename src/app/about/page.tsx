import { MagneticButton, RevealLines } from "@/components/MotionDemos";

export default function About() {
  return (
    <section className="stage"><div className="shell">
      <p className="eyebrow mb-6">About</p>
      <h1 className="text-5xl font-extralight leading-tight text-ink sm:text-6xl">
        Static files,<br />living feel.
      </h1>
      <p className="mt-8 max-w-md text-lg leading-relaxed text-muted">
        This page arrived through a View Transition and was prerendered at
        build time. Replace this placeholder with the real story — the motion
        system stays.
      </p>
      <div className="my-20"><RevealLines /></div>
      <MagneticButton href="/">← Back home</MagneticButton>
    </div></section>
  );
}
