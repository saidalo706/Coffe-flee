"use client";
import { ScatterList } from "@/components/ui/scatter-list";
import type { MenuCategory } from "@/lib/content";
import { categoryCaption } from "@/lib/menu-photos";

/** Первый экран страницы меню: разделы разлетаются по полю, клик ведёт к списку позиций. */
export default function MenuScatter({ categories }: { categories: MenuCategory[] }) {
  return (
    <ScatterList
      items={categories.map((c) => ({ title: c.name, note: categoryCaption(c), href: `#cat-${c.id}` }))}
      captureScroll={false}
      height="h-[88svh] min-h-[32rem]"
      labels={{ scatter: "Врассыпную", list: "Списком" }}
      className="bg-roast pt-0 text-milk"
    >
      <h1 className="pointer-events-none absolute top-[3.5vh] left-[2vw] z-10 text-[15px] leading-5 font-medium">
        Меню. <span className="text-milk/60">Выберите раздел или нажмите на пустое место, чтобы перемешать.</span>
      </h1>
    </ScatterList>
  );
}
