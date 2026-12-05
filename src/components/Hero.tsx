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
      // Одна сцена загрузки: арка раскрывается снизу, заголовок выезжает построчно, стакан наполняется.
      gsap.set(q(".hero-word"), { yPercent: 110 });
      gsap.set(q(".hero-sub, .hero-cta"), { opacity: 0, y: 16 });
      gsap.set(q(".arch"), { clipPath: "inset(100% 0% 0% 0% round 999px 999px 0px 0px)" });
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to(q(".arch"), { clipPath: "inset(0% 0% 0% 0% round 999px 999px 0px 0px)", duration: 1.3, ease: "power4.inOut" }, 0)
        .to(q(".hero-word"), { yPercent: 0, duration: 0.9, stagger: 0.08 }, 0.25)
        .to(q(".hero-sub, .hero-cta"), { opacity: 1, y: 0, duration: 0.7, stagger: 0.12 }, 1.1)
        .add(() => {
          video.current?.play().catch(() => {});
        }, 0.6);

      const moveX = gsap.quickTo(q(".arch-wrap")[0], "x", { duration: 0.8, ease: "power3" });
      const moveY = gsap.quickTo(q(".arch-wrap")[0], "y", { duration: 0.8, ease: "power3" });
      const onMove = (e: PointerEvent) => {
        moveX((e.clientX / window.innerWidth - 0.5) * 18);
        moveY((e.clientY / window.innerHeight - 0.5) * 12);
      };
      window.addEventListener("pointermove", onMove);
      return () => window.removeEventListener("pointermove", onMove);
    });
    // При reduced motion видео не играет: остаётся постер с готовым кадром.
    mm.add("(prefers-reduced-motion: reduce)", () => {
      video.current?.pause();
    });
    return () => mm.revert();
  }, []);

  const words = title.split(" ");

  return (
    <section ref={root} id="top" className="relative isolate overflow-hidden bg-ink text-milk">
      <div
        className="absolute -right-40 top-1/4 -z-10 h-[46rem] w-[46rem] rounded-full opacity-60"
        style={{ background: "radial-gradient(closest-side, rgb(244 162 27 / 0.45), transparent)" }}
        aria-hidden
      />
      <div className="mx-auto grid min-h-[100svh] max-w-6xl items-center gap-10 px-5 pb-16 pt-28 md:grid-cols-[1.15fr_0.85fr]">
        <div>
          <h1 className="text-[clamp(2.5rem,7.2vw,5.4rem)]" aria-label={title}>
            {words.map((w, i) => (
              <span key={i}>
                {i > 0 && " "}
                <span className="inline-block overflow-hidden align-bottom" aria-hidden>
                  <span className="hero-word inline-block">{w}</span>
                </span>
              </span>
            ))}
          </h1>
          <p className="hero-sub mt-6 max-w-[34rem] text-lg text-milk/85">{text}</p>
          <div className="hero-cta mt-9 flex flex-wrap gap-3">
            <a
              href="#menu"
              className="rounded-full bg-saffron px-7 py-3.5 font-semibold text-ink transition-transform hover:-translate-y-0.5"
            >
              Смотреть меню
            </a>
            <a href="#visit" className="rounded-full border border-milk/40 px-7 py-3.5 font-semibold transition-colors hover:bg-milk/10">
              Как нас найти
            </a>
          </div>
        </div>

        <div className="arch-wrap mx-auto w-full max-w-[24rem]">
          <div className="arch overflow-hidden rounded-t-[999px] border-[3px] border-saffron bg-roast">
            <video
              ref={video}
              className="block aspect-[4/5] w-full object-cover"
              src="/video/amber-pour.mp4"
              poster="/video/amber-poster.png"
              muted
              playsInline
              preload="auto"
              aria-label="Стакан наполняется янтарным кофе"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
