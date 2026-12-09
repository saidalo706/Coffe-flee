import type { MenuCategory } from "./content";
import { formatUzs } from "./format";

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&h=680&q=80`;

// Подобраны по содержимому кадра: капучино, фильтр со льдом, круассан, чай, блины, торт, холодный кофе.
const BY_NAME: [RegExp, string][] = [
  [/эспрессо|кофе/i, photo("1495474472287-4d71bcdd2085")],
  [/фильтр/i, photo("1517701604599-bb29b565090c")],
  [/выпечк/i, photo("1555507036-ab1f4038808a")],
  [/чай/i, photo("1578985545062-69928b1d9587")],
  [/завтрак/i, photo("1565958011703-44f9829ba187")],
  [/десерт/i, photo("1551024601-bec78aea704b")],
  [/холодн/i, photo("1461023058943-07fcbe16d735")],
];
const SPARE = [photo("1509042239860-f550ce710b93"), photo("1514432324607-a09d9b4aefdd")];

export function categoryPhoto(cat: MenuCategory, index: number): string {
  return BY_NAME.find(([re]) => re.test(cat.name))?.[1] ?? SPARE[index % SPARE.length];
}

export function categoryCaption(cat: MenuCategory): string {
  const prices = cat.items.map((i) => i.priceUzs);
  return `${cat.items.length} позиций, от ${formatUzs(Math.min(...prices))}`;
}
