"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const steps = [
  { title: "Обжарка", text: "Каждое утро в 7:00 жарим 5 кг. Профиль подбираем под сорт, 9–12 минут." },
  { title: "Отдых", text: "Зерно лежит двое суток, чтобы вышел газ. Так вкус ровнее." },
  { title: "Помол", text: "Мелем перед каждой порцией, а не пачкой на смену." },
  { title: "Чашка", text: "Эспрессо на выходе 36 г за 27 секунд. Если ушло, делаем заново." },
];

export default function Process() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root);
      gsap.fromTo(
        q(".line-fill"),
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top",
          scrollTrigger: { trigger: q(".steps")[0], start: "top 70%", end: "bottom 60%", scrub: true },
        },
      );
      q(".step").forEach((el: Element) => {
        gsap.fromTo(
          el.querySelector(".dot"),
          { scale: 0.4, backgroundColor: "#cbd6d6" },
          {
            scale: 1,
            backgroundColor: "#f2b632",
            ease: "back.out(2)",
            scrollTrigger: { trigger: el, start: "top 65%", toggleActions: "play none none reverse" },
          },
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="process" aria-labelledby="process-title" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-24">
      <h2 id="process-title" className="max-w-xl text-[clamp(2rem,5vw,3.4rem)] font-bold">
        Четыре шага до вашей чашки
      </h2>
      <ol className="steps relative mt-14 space-y-12 pl-12">
        <span className="absolute left-[11px] top-2 h-[calc(100%-1rem)] w-[3px] rounded bg-ink/10" aria-hidden />
        <span className="line-fill absolute left-[11px] top-2 h-[calc(100%-1rem)] w-[3px] rounded bg-saffron" aria-hidden />
        {steps.map((s, i) => (
          <li key={s.title} className="step relative">
            <span className="dot absolute -left-12 top-1 grid h-6 w-6 place-items-center rounded-full bg-[#cbd6d6] text-[0.7rem] font-bold text-ink">
              {i + 1}
            </span>
            <h3 className="font-sans text-xl font-semibold tracking-normal">{s.title}</h3>
            <p className="mt-1 max-w-lg text-ink/75">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
