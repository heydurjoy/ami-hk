import { MagneticButton } from "@/components/MotionDemos";

const pieces = ["Piece one", "Piece two", "Piece three"];

export default function Work() {
  return (
    <section className="stage"><div className="shell">
      <p className="eyebrow mb-6">Work</p>
      <h1 className="text-5xl font-extralight text-ink sm:text-6xl">Selected work</h1>
      <div className="mt-16 space-y-4">
        {pieces.map((piece, i) => (
          <article
            key={piece}
            className="css-reveal flex items-baseline justify-between rounded-panel border border-line bg-white px-6 py-10"
          >
            <h2 className="text-2xl font-extralight text-ink">{piece}</h2>
            <span className="text-sm text-faint">0{i + 1}</span>
          </article>
        ))}
      </div>
      <p className="mt-10 text-sm text-faint">
        Cards rise on native CSS view timelines. Swap in real projects here.
      </p>
      <div className="mt-12"><MagneticButton href="/about/">About →</MagneticButton></div>
    </div></section>
  );
}
