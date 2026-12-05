import type { MenuCategory, SiteContent } from "./content";

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Безопасная сериализация JSON-LD внутри <script>. */
export const ld = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export function localBusinessLd(c: SiteContent, menu: MenuCategory[]) {
  const prices = menu.flatMap((m) => m.items.map((i) => i.priceUzs)).filter((p) => p > 0);
  const range = prices.length ? `${Math.min(...prices)}–${Math.max(...prices)} UZS` : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "CafeOrCoffeeShop",
    "@id": `${siteUrl}/#cafe`,
    name: c.name,
    url: siteUrl,
    image: `${siteUrl}/video/amber-poster.png`,
    description: c.heroText,
    telephone: c.phones[0] ? `+${c.phones[0]}` : undefined,
    priceRange: range,
    currenciesAccepted: "UZS",
    servesCuisine: ["Кофе", "Выпечка", "Чай"],
    address: { "@type": "PostalAddress", streetAddress: c.address, addressLocality: "Ташкент", addressCountry: "UZ" },
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: DAYS, opens: c.hours.from, closes: c.hours.to }],
    hasMenu: `${siteUrl}/#menu`,
    sameAs: c.instagram ? [`https://instagram.com/${c.instagram}`] : undefined,
  };
}

export function faqLd(items: { question: string; answer: string }[]) {
  if (!items.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((q) => ({ "@type": "Question", name: q.question, acceptedAnswer: { "@type": "Answer", text: q.answer } })),
  };
}

export function websiteLd(name: string) {
  return { "@context": "https://schema.org", "@type": "WebSite", "@id": `${siteUrl}/#website`, url: siteUrl, name, inLanguage: "ru" };
}
