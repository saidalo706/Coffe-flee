"use client";
import { useEffect } from "react";

type TgWebApp = {
  ready(): void;
  expand(): void;
  setHeaderColor?(c: string): void;
  setBackgroundColor?(c: string): void;
  initData: string;
  colorScheme: string;
};
declare global {
  interface Window {
    Telegram?: { WebApp?: TgWebApp };
  }
}

export function getInitData(): string {
  return typeof window !== "undefined" ? (window.Telegram?.WebApp?.initData ?? "") : "";
}

/** Внутри Telegram Mini App: раскрывает окно, красит шапку, включает режим tg-app. */
export default function TelegramInit() {
  useEffect(() => {
    const wa = window.Telegram?.WebApp;
    if (!wa || !wa.initData) return;
    wa.ready();
    wa.expand();
    wa.setHeaderColor?.("#2b1508");
    wa.setBackgroundColor?.("#eaf0ee");
    document.documentElement.classList.add("tg-app");
  }, []);
  return null;
}
