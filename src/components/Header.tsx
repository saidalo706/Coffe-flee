"use client";
import { useEffect, useState } from "react";
import { formatPhone } from "@/lib/format";

const links = [
  { href: "#menu", label: "Меню" },
  { href: "#story", label: "О нас" },
  { href: "#process", label: "Обжарка" },
  { href: "#visit", label: "Как найти" },
  { href: "#feedback", label: "Написать" },
];

export default function Header({ name, phone }: { name: string; phone: string }) {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        solid ? "bg-ink/95 shadow-[0_1px_0_rgb(255_255_255/0.1)] backdrop-blur" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-4 text-milk">
        <a href="#top" className="font-display text-lg font-bold tracking-tight">
          {name}
        </a>
        <nav aria-label="Основная навигация" className="hidden gap-7 text-[0.95rem] md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="underline-offset-8 hover:underline decoration-saffron decoration-2">
              {l.label}
            </a>
          ))}
        </nav>
        <a
          href={`tel:+${phone}`}
          className="rounded-full bg-saffron px-4 py-2 text-sm font-semibold text-ink transition-transform hover:-translate-y-0.5"
        >
          {formatPhone(phone)}
        </a>
      </div>
    </header>
  );
}
