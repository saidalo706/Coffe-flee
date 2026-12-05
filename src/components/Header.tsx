"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { formatPhone } from "@/lib/format";

const links = [
  { href: "#menu", label: "Меню" },
  { href: "#story", label: "О нас" },
  { href: "#process", label: "Обжарка" },
  { href: "#visit", label: "Как найти" },
  { href: "#faq", label: "Вопросы" },
  { href: "#feedback", label: "Написать" },
];

export default function Header({ name, phone, home = true }: { name: string; phone: string; home?: boolean }) {
  const base = home ? "" : "/";
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-ink/10 bg-milk/95 text-ink backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
        <a href={home ? "#top" : "/"} className="text-lg tracking-tight" style={{ fontFamily: "var(--font-display)", fontWeight: 800 }}>
          {name}
        </a>
        <nav aria-label="Основная навигация" className="hidden gap-6 text-[0.95rem] lg:flex">
          {links.map((l) => (
            <a key={l.href} href={base + l.href} className="link-draw">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={`tel:+${phone}`} className="btn hidden bg-saffron px-4 py-2 text-sm font-semibold text-ink sm:inline-block">
            {formatPhone(phone)}
          </a>
          <button
            className="grid h-11 w-11 place-items-center border-2 border-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Закрыть меню навигации" : "Открыть меню навигации"}
            onClick={() => setOpen((o) => !o)}
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden
            >
              {open ? <path d="M5 5l14 14M19 5 5 19" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Мобильная навигация"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-ink/10 bg-milk lg:hidden"
          >
            <ul className="mx-auto max-w-6xl px-5 py-3">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={base + l.href}
                    onClick={() => setOpen(false)}
                    className="block border-b border-ink/10 py-3.5 text-lg font-semibold"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
