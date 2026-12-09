"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { MenuCategory } from "@/lib/content";
import { formatUzs } from "@/lib/format";

const PICKS = [
  {
    id: "morning",
    time: "08:00–11:00",
    title: "Утро",
    text: "Быстро проснуться и не уйти голодным.",
    names: ["Флэт уайт", "Круассан", "Сырники со сметаной"],
    tone: "bg-saffron text-ink",
  },
  {
    id: "day",
    time: "12:00–17:00",
    title: "День",
    text: "Работа за ноутбуком или встреча без спешки.",
    names: ["Латте", "V60 на выбор", "Самса с говядиной"],
    tone: "bg-milk text-ink border-2 border-ink",
  },
  {
    id: "evening",
    time: "18:00–23:00",
    title: "Вечер",
    text: "Десерт и чай, пока не закрылась кухня.",
    names: ["Масала-чай", "Тирамису", "Медовик"],
    tone: "bg-ink text-milk",
  },
  {
    id: "cold",
    time: "Жаркие дни",
    title: "Холодное",
    text: "Когда на улице за тридцать.",
    names: ["Колд брю", "Эспрессо-тоник", "Облепиховый лимонад"],
    tone: "bg-[#0f6b6b] text-milk",
  },
];

export default function Picks({ categories }: { categories: MenuCategory[] }) {
  const root = useRef<HTMLElement>(null);
  const all = categories.flatMap((c) => c.items);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-pick]", root.current!);
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        // Когда следующая карточка наезжает, эта уменьшается и темнеет.
        gsap.to(card.firstElementChild, {
          scale: 0.94,
          filter: "brightness(0.75)",
          ease: "none",
          scrollTrigger: { trigger: next, start: "top 85%", end: "top 20%", scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="picks" aria-labelledby="picks-title" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-24">
      <h2 id="picks-title" className="max-w-xl text-[clamp(2rem,5vw,3.4rem)] font-bold">
        Что взять в это время дня
      </h2>
      <p className="mt-3 max-w-lg text-ink/75">Четыре набора от бариста. Цены из текущего меню, в сумах.</p>
      <ol className="mt-12">
        {PICKS.map((p, i) => {
          const items = p.names.map((n) => all.find((x) => x.name === n)).filter((x): x is NonNullable<typeof x> => !!x);
          if (!items.length) return null;
          const total = items.reduce((s, x) => s + x.priceUzs, 0);
          return (
            <li key={p.id} data-pick className="sticky mb-6 last:mb-0" style={{ top: `${5 + i * 1.25}rem` }}>
              <article className={`origin-top p-7 md:p-10 ${p.tone}`}>
                <div className="grid gap-8 md:grid-cols-[1fr_1.2fr]">
                  <div>
                    <p className="text-sm font-semibold opacity-75">{p.time}</p>
                    <h3 className="mt-2 text-[clamp(2rem,4.5vw,3.4rem)] font-extrabold leading-none">{p.title}</h3>
                    <p className="mt-4 max-w-xs opacity-85">{p.text}</p>
                  </div>
                  <div>
                    <ul className="divide-y divide-current/20 border-y border-current/20">
                      {items.map((x) => (
                        <li key={x.id} className="flex items-baseline justify-between gap-4 py-3.5">
                          <span className="font-semibold">{x.name}</span>
                          <span className="shrink-0 opacity-85">{formatUzs(x.priceUzs)}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 flex justify-between font-bold">
                      <span>Набор</span>
                      <span>{formatUzs(total)}</span>
                    </p>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
