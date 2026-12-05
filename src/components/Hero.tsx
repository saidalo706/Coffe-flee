"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function Hero({ title, text }: { title: string; text: string }) {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root);
      // Единый вход при загрузке: заголовок выезжает построчно, затем рамка с видео.
      gsap.set(q(".hero-word"), { yPercent: 110 });
      gsap.set(q(".hero-sub, .hero-cta"), { opacity: 0, y: 14 });
      gsap.set(q(".hero-media"), { clipPath: "inset(100% 0% 0% 0%)" });
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to(q(".hero-word"), { yPercent: 0, duration: 0.9, stagger: 0.08 })
        .to(q(".hero-media"), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power4.inOut" }, 0.2)
        .to(q(".hero-sub, .hero-cta"), { opacity: 1, y: 0, duration: 0.7, stagger: 0.12 }, 0.9)
        .add(() => {
          video.current?.play().catch(() => {});
        }, 0.6);
    });
    // При reduced motion видео не играет, остаётся постер.
    mm.add("(prefers-reduced-motion: reduce)", () => {
      video.current?.pause();
    });
    return () => mm.revert();
  }, []);

  const words = title.split(" ");

  return (
    <section ref={root} id="top" aria-labelledby="hero-title" className="bg-milk text-ink">
      <div className="mx-auto grid min-h-[100svh] max-w-6xl items-center gap-10 px-5 pb-12 pt-28 md:grid-cols-[1.2fr_0.8fr]">
        <div>
          <h1 id="hero-title" className="text-[clamp(2.5rem,7vw,5.2rem)]" aria-label={title}>
            {words.map((w, i) => (
              <span key={i}>
                {i > 0 && " "}
                <span className="inline-block overflow-hidden align-bottom" aria-hidden>
                  <span className="hero-word inline-block">{w}</span>
                </span>
              </span>
            ))}
          </h1>
          <p className="hero-sub mt-6 max-w-[34rem] text-lg text-ink/80">{text}</p>
          <div className="hero-cta mt-9 flex flex-wrap gap-3">
            <a href="#menu" className="btn bg-saffron px-7 py-3.5 font-semibold text-ink">
              Смотреть меню
            </a>
            <a href="#visit" className="btn border-2 border-ink px-7 py-3.5 font-semibold text-ink">
              Как нас найти
            </a>
          </div>
        </div>

        <div className="hero-media mx-auto w-full max-w-[20rem] overflow-hidden bg-roast md:ml-auto">
          <video
            ref={video}
            className="block aspect-[9/16] max-h-[76svh] w-full object-cover"
            src="/video/hero.mp4"
            poster="/video/hero-poster.jpg"
            muted
            loop
            playsInline
            preload="auto"
            aria-label="Капучино с плотной пеной и круассан на столике кофейни"
          />
        </div>
      </div>
    </section>
  );
}
