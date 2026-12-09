"use client";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatUzs } from "@/lib/format";
import type { MenuCategory } from "@/lib/content";
import { categoryCaption, categoryPhoto } from "@/lib/menu-photos";
import { ArcGallery, type ArcItem } from "@/components/ui/arc-gallery";

export default function Menu({ categories }: { categories: MenuCategory[] }) {
  const [active, setActive] = useState(categories[0]?.id);
  const current = categories.find((c) => c.id === active) ?? categories[0];

  const arcItems = useMemo<ArcItem[]>(
    () => categories.map((c, i) => ({ image: categoryPhoto(c, i), title: c.name, caption: categoryCaption(c), href: `#menu-cat-${c.id}` })),
    [categories],
  );

  // Выбор раздела в карусели меняет вкладку и прокручивает к списку.
  useEffect(() => {
    const pick = () => {
      const m = window.location.hash.match(/^#menu-cat-(\d+)$/);
      if (!m) return;
      setActive(Number(m[1]));
      history.replaceState(null, "", window.location.pathname + window.location.search);
      document.getElementById("menu-tabs")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    pick();
    window.addEventListener("hashchange", pick);
    return () => window.removeEventListener("hashchange", pick);
  }, []);

  if (!current) return null;

  return (
    <section id="menu" aria-labelledby="menu-title" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-24">
      <h2 id="menu-title" className="max-w-xl text-[clamp(2rem,5vw,3.4rem)] font-bold">
        Меню
      </h2>
      <p className="mt-3 max-w-lg text-ink/75">Цены указаны в сумах. Молоко можно заменить на овсяное или миндальное, это 4 000 сум.</p>

      <ArcGallery
        items={arcItems}
        accent="#FFD27A"
        ink="rgba(234,240,238,0.75)"
        titleWeight={700}
        captionWeight={400}
        captureWheel={false}
        height="h-[78svh] min-h-[30rem]"
        className="mt-10 bg-roast text-milk"
        cursor={
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-saffron text-xs font-bold text-ink">Открыть</span>
        }
      >
        <p className="absolute inset-x-0 top-0 px-5 pt-7 text-sm text-milk/70 md:px-8">
          Выберите раздел. <span className="pointer-coarse:hidden">Листайте колесом вбок или перетаскивайте.</span>
          <span className="hidden pointer-coarse:inline">Листайте пальцем.</span>
        </p>
      </ArcGallery>

      <div id="menu-tabs" role="tablist" aria-label="Категории меню" className="mt-10 flex scroll-mt-20 flex-wrap gap-2">
        {categories.map((c) => {
          const on = c.id === current.id;
          return (
            <button
              key={c.id}
              role="tab"
              id={`tab-${c.id}`}
              aria-selected={on}
              aria-controls={`panel-${c.id}`}
              onClick={() => setActive(c.id)}
              className={`relative rounded-none px-5 py-2.5 text-[0.95rem] font-semibold transition-colors ${
                on ? "text-ink" : "text-ink/70 hover:text-ink"
              }`}
            >
              {on && (
                <motion.span
                  layoutId="tab-pill"
                  className="absolute inset-0 rounded-none bg-saffron"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{c.name}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.ul
          key={current.id}
          id={`panel-${current.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${current.id}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          className="mt-8 divide-y divide-ink/15 border-y border-ink/15"
        >
          {current.items.map((item, i) => (
            <motion.li
              key={item.id}
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05, duration: 0.35, ease: "easeOut" }}
              whileHover={{ x: 6 }}
              className="flex items-baseline justify-between gap-6 py-5"
            >
              <div>
                <h3 className="font-sans text-lg font-semibold tracking-normal">
                  {item.name}
                  {item.popular && (
                    <span className="ml-3 rounded-none bg-turquoise/15 px-2.5 py-0.5 align-middle text-xs font-semibold text-[#14696a]">
                      Берут чаще всего
                    </span>
                  )}
                </h3>
                <p className="mt-1 max-w-md text-[0.95rem] text-ink/70">{item.description}</p>
              </div>
              <span className="shrink-0 font-display text-base font-medium">{formatUzs(item.priceUzs)}</span>
            </motion.li>
          ))}
        </motion.ul>
      </AnimatePresence>
      <a href="/menu" className="btn mt-10 border-2 border-ink px-7 py-3.5 font-semibold">
        Полное меню на отдельной странице
      </a>
    </section>
  );
}
