export default function Story({ paragraphs }: { paragraphs: string[] }) {
  return (
    <section id="story" className="scroll-mt-16 bg-saffron text-ink">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-24 md:grid-cols-[0.8fr_1.2fr]">
        <h2 className="text-[clamp(2rem,5vw,3.4rem)] font-bold">Маленькая обжарка в большом дворе</h2>
        <div className="space-y-5 text-lg text-ink md:pt-3">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
