import type { Metadata, Viewport } from "next";
import { Geologica, Onest } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geologica = Geologica({
  variable: "--font-geologica",
  subsets: ["latin", "cyrillic"],
  weight: ["800"],
});

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "AMBER COFFEE — кофейня в Ташкенте",
  description:
    "Свежеобжаренный кофе, домашняя выпечка и тихий двор на Мирабаде. Меню, часы работы и ассистент, который отвечает на вопросы.",
};

export const viewport: Viewport = {
  themeColor: "#2b1508",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning className={`${geologica.variable} ${onest.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
        {children}
      </body>
    </html>
  );
}
