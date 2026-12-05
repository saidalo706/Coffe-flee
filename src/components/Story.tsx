import BrandReel from "./BrandReel";
import ShaderGradient from "./ShaderGradient";

export default function Story({ paragraphs }: { paragraphs: string[] }) {
  return (
    <section id="story" aria-labelledby="story-title" className="relative isolate scroll-mt-16 text-ink">
      <ShaderGradient />
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-24 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h2 id="story-title" className="text-[clamp(2rem,5vw,3.4rem)]">
            Маленькая обжарка в большом дворе
          </h2>
          <div className="mt-8 max-w-xl space-y-5 text-lg">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
        <div className="mx-auto w-full max-w-sm overflow-hidden">
          <BrandReel />
        </div>
      </div>
    </section>
  );
}
