"use client";
import { useEffect, useState } from "react";
import { formatPhone } from "@/lib/format";
import type { SiteContent } from "@/lib/content";

function tashkentMinutes(): number {
  const parts = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Asia/Tashkent",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
}
const toMin = (s: string) => {
  const [h, m] = s.split(":").map(Number);
  return h * 60 + (m || 0);
};

export default function Visit({ content }: { content: SiteContent }) {
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    const tick = () => {
      const now = tashkentMinutes();
      setOpen(now >= toMin(content.hours.from) && now < toMin(content.hours.to));
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, [content.hours.from, content.hours.to]);

  return (
    <section id="visit" className="scroll-mt-16 bg-ink text-milk">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-2">
        <div>
          <h2 className="text-[clamp(2rem,5vw,3.4rem)] font-bold">Как нас найти</h2>
          <p className="mt-6 text-lg">{content.address}</p>
          <p className="mt-2 text-milk/70">Вход со двора, синяя дверь рядом с чайханой.</p>
          <ul className="mt-6 space-y-1">
            {content.phones.map((p) => (
              <li key={p}>
                <a className="underline decoration-saffron decoration-2 underline-offset-4" href={`tel:+${p}`}>
                  {formatPhone(p)}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl border border-milk/20 p-8">
          <p className="flex items-center gap-3 text-lg font-semibold" aria-live="polite">
            <span className={`relative inline-block h-3 w-3 rounded-full ${open ? "bg-turquoise" : "bg-milk/40"}`}>
              {open && <span className="absolute inset-0 animate-ping rounded-full bg-turquoise" />}
            </span>
            {open === null ? "Проверяем часы…" : open ? "Открыто сейчас" : "Сейчас закрыто"}
          </p>
          <p className="mt-6 text-milk/70">{content.hours.days}</p>
          <p className="font-display text-4xl font-bold">
            {content.hours.from}–{content.hours.to}
          </p>
          <p className="mt-4 text-sm text-milk/60">Время ташкентское (UTC+5).</p>
        </div>
      </div>
    </section>
  );
}
