"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Hero на весь экран: видео во всю область, при прокрутке закреплён (CSS sticky, без сдвигов макета)
 * и приближается к кадру. Заголовок появляется построчно и остаётся читаемым для скринридеров.
 */
export default function Hero({ title, text }: { title: string; text: string }) {
  const track = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(track);
      gsap.set(q(".hero-word"), { yPercent: 110 });
      gsap.set(q(".hero-sub, .hero-cta"), { opacity: 0, y: 14 });
      gsap.set(q(".hero-video"), { opacity: 0, scale: 1.08 });
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to(q(".hero-video"), { opacity: 1, scale: 1, duration: 1.4, ease: "power2.out" }, 0)
        .to(q(".hero-word"), { yPercent: 0, duration: 0.9, stagger: 0.08 }, 0.3)
        .to(q(".hero-sub, .hero-cta"), { opacity: 1, y: 0, duration: 0.7, stagger: 0.12 }, 1)
        .add(() => {
          video.current?.play().catch(() => {});
        }, 0.4);

      // Приближение к кадру, пока трек прокручивается. Блок закреплён через sticky, поэтому макет не прыгает.
      gsap
        .timeline({
          scrollTrigger: { trigger: track.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
          defaults: { ease: "none" },
        })
        .fromTo(q(".hero-zoom"), { scale: 1 }, { scale: 1.45 }, 0)
        .fromTo(q(".hero-scrim"), { opacity: 0.45 }, { opacity: 0.8 }, 0)
        .fromTo(q(".hero-content"), { opacity: 1, y: 0 }, { opacity: 0, y: -80, ease: "power1.in" }, 0.15);
    });
    // reduced motion: без закрепления и зума, видео не играет — виден постер.
    mm.add("(prefers-reduced-motion: reduce)", () => {
      video.current?.pause();
    });
    return () => mm.revert();
  }, []);

  const words = title.split(" ");

  return (
    <section ref={track} id="top" aria-labelledby="hero-title" className="relative h-[230svh] motion-reduce:h-svh">
      <div className="sticky top-0 h-svh overflow-hidden bg-roast text-milk">
        <div className="hero-zoom absolute inset-0 will-change-transform">
          <video
            ref={video}
            className="hero-video absolute inset-0 h-full w-full object-cover"
            src="/video/hero.mp4"
            poster="/video/hero-poster.jpg"
            muted
            loop
            playsInline
            preload="auto"
            aria-label="Капучино с плотной пеной и круассан на столике кофейни"
          />
        </div>
        <div className="hero-scrim absolute inset-0 bg-roast" style={{ opacity: 0.45 }} aria-hidden />

        <div className="hero-content relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-end px-5 pb-20 pt-28 md:pb-24">
          <h1 id="hero-title" className="max-w-4xl text-[clamp(2.6rem,7.5vw,6rem)]" aria-label={title}>
            {words.map((w, i) => (
              <span key={i}>
                {i > 0 && " "}
                <span className="inline-block overflow-hidden align-bottom" aria-hidden>
                  <span className="hero-word inline-block">{w}</span>
                </span>
              </span>
            ))}
          </h1>
          <p className="hero-sub mt-6 max-w-[34rem] text-lg text-milk/90">{text}</p>
          <div className="hero-cta mt-9 flex flex-wrap gap-3">
            <a href="#menu" className="btn bg-saffron px-7 py-3.5 font-semibold text-ink">
              Смотреть меню
            </a>
            <a href="#visit" className="btn border-2 border-milk px-7 py-3.5 font-semibold text-milk">
              Как нас найти
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
