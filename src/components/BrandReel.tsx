"use client";
import { useEffect, useRef } from "react";

/** Ролик с кофейными зёрнами и паром: играет, пока виден на экране; при reduced motion остаётся постер. */
export default function BrandReel() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.4 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      className="block aspect-[4/5] bg-roast w-full object-cover"
      src="/video/brew.mp4"
      poster="/video/brew-poster.jpg"
      muted
      loop
      playsInline
      preload="none"
      aria-label="Горячий кофе, пар и летящие кофейные зёрна"
    />
  );
}
