import type { Metadata, Viewport } from "next";
import { Geologica, Onest } from "next/font/google";
import Script from "next/script";
import RouteCurtain from "@/components/RouteCurtain";
import { siteUrl } from "@/lib/seo";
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
  metadataBase: new URL(siteUrl),
  title: { default: "AMBER COFFEE — кофейня в Ташкенте: меню, цены в сумах, часы работы", template: "%s | AMBER COFFEE" },
  description:
    "AMBER COFFEE: свежеобжаренный кофе, домашняя выпечка и тихий двор на Мирабаде в Ташкенте. Меню с ценами в сумах, часы работы, адрес и ассистент, который отвечает на вопросы.",
  keywords: ["кофейня Ташкент", "кофе Ташкент", "обжарка кофе", "AMBER COFFEE", "Мирабад", "меню кофейни"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: "/",
    siteName: "AMBER COFFEE",
    title: "AMBER COFFEE — кофейня в Ташкенте",
    description: "Свежая обжарка каждое утро, домашняя выпечка, меню с ценами в сумах.",
    images: [{ url: "/video/amber-poster.png", width: 1080, height: 1350, alt: "Стакан янтарного кофе, AMBER COFFEE" }],
  },
  twitter: { card: "summary_large_image", title: "AMBER COFFEE — кофейня в Ташкенте", images: ["/video/amber-poster.png"] },
  robots: { index: true, follow: true },
  formatDetection: { telephone: true },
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
        <a href="#main" className="skip-link">
          К содержимому
        </a>
        {children}
        <RouteCurtain />
      </body>
    </html>
  );
}
