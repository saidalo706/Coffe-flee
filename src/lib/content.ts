export type MenuItem = {
  id: number;
  name: string;
  description: string;
  priceUzs: number;
  popular?: boolean;
};
export type MenuCategory = { id: number; name: string; items: MenuItem[] };

export type SiteContent = {
  name: string;
  heroTitle: string;
  heroText: string;
  story: string[];
  address: string;
  phones: string[];
  hours: { days: string; from: string; to: string };
  instagram: string;
};

export const defaultContent: SiteContent = {
  name: "Oltin Dona",
  heroTitle: "Кофе обжарен сегодня утром",
  heroText:
    "Маленькая обжарка и кофейня в одном дворе на Мирабаде. Зерно приходит из Эфиопии и Колумбии, а к полудню уже в вашей чашке.",
  story: [
    "Oltin Dona открылась в 2021 году. Мы купили небольшой обжарочный аппарат на пять килограммов и поставили его прямо за барной стойкой.",
    "Зерно мы жарим каждое утро и подаём в течение двух недель. Если пачка старше, мы её не продаём.",
    "К кофе у нас выпекают самсу, медовик и круассаны. Всё готовим на месте, поэтому по вечерам кое-что заканчивается.",
  ],
  address: "Ташкент, Мирабадский район, ул. Шахрисабз, 12",
  phones: ["998712001234", "998901234567"],
  hours: { days: "Каждый день", from: "08:00", to: "23:00" },
  instagram: "oltindona.coffee",
};

export const defaultMenu: MenuCategory[] = [
  {
    id: 1,
    name: "Эспрессо-бар",
    items: [
      { id: 1, name: "Эспрессо", description: "Двойной, 36 г на выходе. Шоколад и сухофрукты.", priceUzs: 18000 },
      { id: 2, name: "Американо", description: "Эспрессо и горячая вода, без горечи.", priceUzs: 22000 },
      { id: 3, name: "Капучино", description: "Плотная молочная пена, 200 мл.", priceUzs: 28000, popular: true },
      { id: 4, name: "Флэт уайт", description: "Двойной эспрессо и тонкая микропена.", priceUzs: 30000 },
      { id: 5, name: "Латте", description: "Мягкий вкус, 300 мл. Можно на овсяном молоке.", priceUzs: 30000 },
      { id: 6, name: "Раф с лавандой", description: "Сливки, ванильный сахар и щепотка лаванды.", priceUzs: 36000, popular: true },
    ],
  },
  {
    id: 2,
    name: "Фильтр и холодное",
    items: [
      { id: 7, name: "V60 на выбор", description: "Спросите, какое зерно сегодня свежее.", priceUzs: 32000 },
      { id: 8, name: "Колд брю", description: "Заваривается 16 часов, подаётся со льдом.", priceUzs: 30000 },
      { id: 9, name: "Эспрессо-тоник", description: "Тоник, лёд и цедра апельсина.", priceUzs: 32000, popular: true },
      { id: 10, name: "Айс латте", description: "Холодное молоко, лёд и двойной эспрессо.", priceUzs: 32000 },
    ],
  },
  {
    id: 3,
    name: "Выпечка",
    items: [
      { id: 11, name: "Круассан", description: "Сливочный, из слоёного теста на масле.", priceUzs: 18000 },
      { id: 12, name: "Самса с сыром", description: "Из тандыра, с брынзой и зеленью.", priceUzs: 15000, popular: true },
      { id: 13, name: "Медовик", description: "Девять тонких коржей, сметанный крем.", priceUzs: 28000 },
      { id: 14, name: "Чизкейк", description: "Нью-йоркский, с ягодным соусом.", priceUzs: 35000 },
    ],
  },
  {
    id: 4,
    name: "Чай",
    items: [
      { id: 15, name: "Зелёный чай, чайник", description: "На двоих, с пиалами.", priceUzs: 25000 },
      { id: 16, name: "Масала-чай", description: "Чёрный чай с молоком и специями.", priceUzs: 24000 },
      { id: 17, name: "Облепиховый чай", description: "С мёдом и имбирём, горячий.", priceUzs: 29000 },
    ],
  },
];
