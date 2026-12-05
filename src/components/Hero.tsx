"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";

const beans = [
  { x: "8%", y: "18%", s: 46, r: -20 },
  { x: "78%", y: "10%", s: 34, r: 30 },
  { x: "90%", y: "62%", s: 52, r: 10 },
  { x: "4%", y: "72%", s: 38, r: 55 },
  { x: "56%", y: "86%", s: 30, r: -40 },
  { x: "42%", y: "6%", s: 28, r: 70 },
];

function Bean({ size, rot }: { size: number; rot: number }) {
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 40 56" style={{ transform: `rotate(${rot}deg)` }} aria-hidden>
      <ellipse cx="20" cy="28" rx="17" ry="25" fill="#3b2418" />
      <path d="M20 4c-8 14 8 22 0 48" stroke="#f2b632" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export default function Hero({ title, text }: { title: string; text: string }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.matchMedia();
    ctx.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root);
      // Единая сцена загрузки: кофе наливается, чашка наполняется, потом идёт пар.
      gsap.set(q(".steam"), { opacity: 0 });
      gsap.set(q(".stream"), { strokeDasharray: 200, strokeDashoffset: 200 });
      gsap.set(q(".fill"), { y: 150 });
      gsap.set(q(".hero-word"), { yPercent: 110 });
      gsap.set(q(".hero-sub, .hero-cta"), { opacity: 0, y: 16 });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.to(q(".hero-word"), { yPercent: 0, duration: 0.9, stagger: 0.08 })
        .to(q(".stream"), { strokeDashoffset: 0, duration: 0.6, ease: "power1.in" }, 0.3)
        .to(q(".fill"), { y: 0, duration: 1.6, ease: "power2.inOut" }, 0.7)
        .to(q(".stream"), { strokeDashoffset: -200, duration: 0.5, ease: "power1.out" }, 2.0)
        .to(q(".hero-sub, .hero-cta"), { opacity: 1, y: 0, duration: 0.7, stagger: 0.12 }, 1.2)
        .to(q(".steam"), { opacity: 0.7, duration: 0.8, stagger: 0.2 }, 2.2);

      q(".steam").forEach((el: Element, i: number) => {
        gsap.to(el, { y: -28, x: i % 2 ? 8 : -8, duration: 2.6 + i * 0.4, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 2.4 });
      });
      q(".bean").forEach((el: Element, i: number) => {
        gsap.to(el, { y: i % 2 ? 18 : -18, rotate: i % 2 ? 12 : -12, duration: 3 + i * 0.5, repeat: -1, yoyo: true, ease: "sine.inOut" });
      });

      const moveX = gsap.quickTo(q(".cup-wrap")[0], "x", { duration: 0.8, ease: "power3" });
      const moveY = gsap.quickTo(q(".cup-wrap")[0], "y", { duration: 0.8, ease: "power3" });
      const onMove = (e: PointerEvent) => {
        moveX((e.clientX / window.innerWidth - 0.5) * 24);
        moveY((e.clientY / window.innerHeight - 0.5) * 16);
      };
      window.addEventListener("pointermove", onMove);
      return () => window.removeEventListener("pointermove", onMove);
    });
    return () => ctx.revert();
  }, []);

  const words = title.split(" ");

  return (
    <section ref={root} id="top" className="relative isolate overflow-hidden bg-ink text-milk">
      <svg className="absolute inset-0 -z-10 h-full w-full opacity-[0.12]" aria-hidden>
        <defs>
          <pattern id="ikat" width="64" height="64" patternUnits="userSpaceOnUse">
            <path d="M32 4 60 32 32 60 4 32Z" fill="none" stroke="#2ba3a0" strokeWidth="2" />
            <path d="M32 20 44 32 32 44 20 32Z" fill="#2ba3a0" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ikat)" />
      </svg>

      {beans.map((b, i) => (
        <span key={i} className="bean pointer-events-none absolute hidden sm:block" style={{ left: b.x, top: b.y }}>
          <Bean size={b.s} rot={b.r} />
        </span>
      ))}

      <div className="mx-auto grid min-h-[100svh] max-w-6xl items-center gap-8 px-5 pb-16 pt-28 md:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h1 className="text-[clamp(2.4rem,7vw,5rem)] font-bold" aria-label={title}>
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

        <div className="cup-wrap mx-auto w-full max-w-[26rem]">
          <svg viewBox="0 0 400 440" role="img" aria-label="Чашка кофе с паром" className="w-full">
            <defs>
              <clipPath id="cupClip">
                <path d="M92 190h216v70c0 52-44 92-108 92S92 312 92 260Z" />
              </clipPath>
              <linearGradient id="glaze" x1="0" x2="1">
                <stop offset="0" stopColor="#2ba3a0" />
                <stop offset="1" stopColor="#1b6f78" />
              </linearGradient>
            </defs>
            <g className="steam" fill="none" stroke="#f4f7f6" strokeWidth="6" strokeLinecap="round">
              <path d="M150 150c-20-20 20-36 0-58s18-34 0-52" />
            </g>
            <g className="steam" fill="none" stroke="#f4f7f6" strokeWidth="6" strokeLinecap="round">
              <path d="M200 160c-22-24 22-40 0-66s20-38 0-60" />
            </g>
            <g className="steam" fill="none" stroke="#f4f7f6" strokeWidth="6" strokeLinecap="round">
              <path d="M250 150c-20-20 20-36 0-58s18-34 0-52" />
            </g>
            <ellipse cx="200" cy="372" rx="150" ry="26" fill="#0a1d33" />
            <ellipse cx="200" cy="360" rx="150" ry="26" fill="#f2b632" />
            <path d="M308 215c52-6 60 56 14 74-14 5-22 4-22 4" fill="none" stroke="url(#glaze)" strokeWidth="18" strokeLinecap="round" />
            <path d="M92 190h216v70c0 52-44 92-108 92S92 312 92 260Z" fill="url(#glaze)" />
            <g clipPath="url(#cupClip)">
              <rect className="fill" x="80" y="200" width="240" height="160" fill="#3b2418" />
            </g>
            <ellipse cx="200" cy="190" rx="108" ry="18" fill="#f4f7f6" />
            <ellipse cx="200" cy="192" rx="94" ry="12" fill="#3b2418" />
            <path className="stream" d="M200 20V186" stroke="#c98a3c" strokeWidth="8" strokeLinecap="round" fill="none" />
            <path d="M118 238l20 36M118 270l12 22" stroke="#f4f7f6" strokeOpacity=".35" strokeWidth="5" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </section>
  );
}
