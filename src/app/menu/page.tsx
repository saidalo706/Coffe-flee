import type { Metadata } from "next";
import Link from "next/link";
import Assistant from "@/components/Assistant";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import MenuScatter from "@/components/MenuScatter";
import MobileCallBar from "@/components/MobileCallBar";
import SmoothScroll from "@/components/SmoothScroll";
import TelegramInit from "@/components/TelegramInit";
import { db } from "@/lib/db";
import { formatUzs } from "@/lib/format";
import { ld, siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Меню и цены в сумах",
  description: "Полное меню AMBER COFFEE в Ташкенте: эспрессо-бар, фильтр и холодное, выпечка и чай. Все цены в сумах.",
  alternates: { canonical: "/menu" },
  openGraph: { url: "/menu", title: "Меню AMBER COFFEE", description: "Кофе, выпечка и чай. Цены в сумах." },
};

export default async function MenuPage() {
  const [c, menu] = await Promise.all([db().getContent(), db().getMenu()]);
  const menuLd = {
    "@context": "https://schema.org",
    "@type": "Menu",
    url: `${siteUrl}/menu`,
    inLanguage: "ru",
    hasMenuSection: menu.map((cat) => ({
      "@type": "MenuSection",
      name: cat.name,
      hasMenuItem: cat.items.map((i) => ({
        "@type": "MenuItem",
        name: i.name,
        description: i.description,
        offers: { "@type": "Offer", price: i.priceUzs, priceCurrency: "UZS" },
      })),
    })),
  };

  return (
    <>
      <Header name={c.name} phone={c.phones[1] ?? c.phones[0]} home={false} />
      <MenuScatter categories={menu} />
      <main id="main" className="mx-auto w-full max-w-4xl px-5 pb-24 pt-16">
        <p className="max-w-xl text-lg text-ink/80">
          Все позиции с описаниями. Цены указаны в сумах. Молоко можно заменить на овсяное или миндальное, это 4 000 сум.
        </p>
        {menu.map((cat) => (
          <section key={cat.id} aria-labelledby={`cat-${cat.id}`} className="mt-14">
            <h2 id={`cat-${cat.id}`} className="scroll-mt-24 text-3xl">
              {cat.name}
            </h2>
            <ul className="mt-5 divide-y divide-ink/15 border-y border-ink/15">
              {cat.items.map((i) => (
                <li key={i.id} className="flex items-baseline justify-between gap-6 py-5">
                  <div>
                    <h3 className="font-sans text-lg font-semibold tracking-normal">{i.name}</h3>
                    <p className="mt-1 max-w-md text-[0.95rem] text-ink/75">{i.description}</p>
                  </div>
                  <span className="shrink-0 font-semibold" style={{ fontFamily: "var(--font-display)" }}>
                    {formatUzs(i.priceUzs)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <Link href="/" className="btn mt-14 bg-ink px-7 py-3.5 font-semibold text-milk">
          На главную
        </Link>
      </main>
      <Footer content={c} />
      <MobileCallBar phone={c.phones[0]} />
      <Assistant />
      <TelegramInit />
      <SmoothScroll />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(menuLd) }} />
    </>
  );
}
