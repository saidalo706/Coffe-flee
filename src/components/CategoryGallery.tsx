"use client";
import { useMemo } from "react";
import { ArcGallery, type ArcItem } from "@/components/ui/arc-gallery";
import type { MenuCategory } from "@/lib/content";
import { categoryCaption, categoryPhoto } from "@/lib/menu-photos";

/** Карусель разделов меню сразу под hero. Выбор раздела открывает его во вкладках ниже. */
export default function CategoryGallery({ categories }: { categories: MenuCategory[] }) {
  const items = useMemo<ArcItem[]>(
    () => categories.map((c, i) => ({ image: categoryPhoto(c, i), title: c.name, caption: categoryCaption(c), href: `#menu-cat-${c.id}` })),
    [categories],
  );
  return (
    <ArcGallery
      items={items}
      accent="#FFD27A"
      ink="rgba(234,240,238,0.75)"
      titleWeight={700}
      captionWeight={400}
      captureWheel={false}
      height="h-[78svh] min-h-[30rem]"
      className="bg-roast text-milk"
      cursor={
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-saffron text-xs font-bold text-ink">Открыть</span>
      }
    >
      <p className="absolute inset-x-0 top-0 px-5 pt-7 text-sm text-milk/70 md:px-8">
        Что будете? Выберите раздел. <span className="pointer-coarse:hidden">Листайте колесом вбок или перетаскивайте.</span>
        <span className="hidden pointer-coarse:inline">Листайте пальцем.</span>
      </p>
    </ArcGallery>
  );
}
