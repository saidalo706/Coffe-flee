"use client";
import { useEffect, useRef } from "react";

/** Ролик из Remotion: играет, пока виден на экране; при reduced motion остаётся постер. */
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
      className="block aspect-[4/5] w-full object-cover"
      src="/video/amber-pour.mp4"
      poster="/video/amber-poster.png"
      muted
      loop
      playsInline
      preload="none"
      aria-label="Стакан наполняется янтарным кофе"
    />
  );
}
