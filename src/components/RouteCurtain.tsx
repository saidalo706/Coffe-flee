"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";

/**
 * Переход между страницами: янтарная шторка закрывает экран, затем открывается на новой странице.
 * Перехватывает только обычные внутренние ссылки на другой путь. С reduced motion — обычный переход.
 */
export default function RouteCurtain() {
  const curtain = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const pending = useRef(false);

  useEffect(() => {
    if (!pending.current || !curtain.current) return;
    pending.current = false;
    gsap.to(curtain.current, {
      yPercent: -100,
      duration: 0.6,
      ease: "power3.inOut",
      onComplete: () => void gsap.set(curtain.current, { yPercent: 100 }),
    });
  }, [pathname]);

  useEffect(() => {
    const el = curtain.current;
    if (!el) return;
    gsap.set(el, { yPercent: 100 });
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const a = (e.target as Element).closest("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      e.preventDefault();
      pending.current = true;
      gsap.fromTo(
        el,
        { yPercent: 100 },
        { yPercent: 0, duration: 0.5, ease: "power3.inOut", onComplete: () => router.push(url.pathname + url.search + url.hash) },
      );
      // Страховка: если путь не сменился, убираем шторку.
      setTimeout(() => {
        if (pending.current) {
          pending.current = false;
          gsap.to(el, { yPercent: 100, duration: 0.3 });
        }
      }, 4000);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [router]);

  return (
    <div
      ref={curtain}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[90] bg-saffron"
      style={{ transform: "translateY(100%)" }}
    />
  );
}
