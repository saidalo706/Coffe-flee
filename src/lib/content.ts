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
  name: "AMBER COFFEE",
  heroTitle: "Кофе обжарен сегодня утром",
  heroText: "Маленькая обжарка и кофейня в одном дворе на Мирабаде. Зерно приходит из Эфиопии и Колумбии, а к полудню уже в вашей чашке.",
  story: [
    "AMBER COFFEE открылась в 2021 году. Мы купили небольшой обжарочный аппарат на пять килограммов и поставили его прямо за барной стойкой.",
    "Зерно мы жарим каждое утро и подаём в течение двух недель. Если пачка старше, мы её не продаём.",
    "К кофе у нас выпекают самсу, медовик и круассаны. Всё готовим на месте, поэтому по вечерам кое-что заканчивается.",
  ],
  address: "Ташкент, Мирабадский район, ул. Шахрисабз, 12",
  phones: ["998712001234", "998901234567"],
  hours: { days: "Каждый день", from: "08:00", to: "23:00" },
  instagram: "amber.coffee",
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
      { id: 18, name: "Ристретто", description: "Короткий и насыщенный, 20 мл.", priceUzs: 18000 },
      { id: 19, name: "Макиато", description: "Эспрессо с каплей молочной пены.", priceUzs: 22000 },
      { id: 20, name: "Кортадо", description: "Эспрессо и тёплое молоко один к одному.", priceUzs: 28000 },
      { id: 21, name: "Мокка", description: "Эспрессо, горячий шоколад и молоко.", priceUzs: 34000 },
      { id: 22, name: "Ореховый латте", description: "Латте с сиропом из фундука.", priceUzs: 34000 },
      { id: 23, name: "Классический раф", description: "Сливки и ванильный сахар, подаём горячим.", priceUzs: 34000 },
      { id: 24, name: "Бамбл", description: "Эспрессо, апельсиновый сок и лёд.", priceUzs: 36000 },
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
      { id: 25, name: "Кемекс", description: "Чистый и яркий вкус, на двоих, 500 мл.", priceUzs: 38000 },
      { id: 26, name: "Аэропресс", description: "Плотный фильтр с мягкой кислотностью.", priceUzs: 34000 },
      { id: 27, name: "Айс американо", description: "Двойной эспрессо, холодная вода и лёд.", priceUzs: 26000 },
      { id: 28, name: "Фраппе", description: "Взбитый холодный кофе с молоком и карамелью.", priceUzs: 36000 },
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
      { id: 29, name: "Самса с говядиной", description: "Из тандыра, с луком и зирой.", priceUzs: 18000, popular: true },
      { id: 30, name: "Слойка с яблоком", description: "Яблоко с корицей в слоёном тесте.", priceUzs: 17000 },
      { id: 31, name: "Булочка с корицей", description: "Мягкая, с сахарной глазурью.", priceUzs: 18000 },
      { id: 32, name: "Круассан с миндалём", description: "Миндальный крем и лепестки миндаля.", priceUzs: 24000 },
      { id: 33, name: "Морковный кекс", description: "С грецким орехом и сливочным кремом.", priceUzs: 20000 },
      { id: 34, name: "Чак-чак", description: "Хрустящее тесто на мёду, порция 100 г.", priceUzs: 22000 },
    ],
  },
  {
    id: 4,
    name: "Чай",
    items: [
      { id: 15, name: "Зелёный чай, чайник", description: "На двоих, с пиалами.", priceUzs: 25000 },
      { id: 16, name: "Масала-чай", description: "Чёрный чай с молоком и специями.", priceUzs: 24000 },
      { id: 17, name: "Облепиховый чай", description: "С мёдом и имбирём, горячий.", priceUzs: 29000 },
      { id: 35, name: "Чай с чабрецом", description: "Чёрный чай с веточкой чабреца.", priceUzs: 22000 },
      { id: 36, name: "Имбирный чай с лимоном", description: "Согревающий, с мёдом по желанию.", priceUzs: 26000 },
      { id: 37, name: "Каркаде", description: "Горячий или со льдом.", priceUzs: 24000 },
      { id: 38, name: "Матча-латте", description: "Японская матча и молоко на выбор.", priceUzs: 36000 },
    ],
  },
  {
    id: 5,
    name: "Завтраки",
    items: [
      { id: 39, name: "Сырники со сметаной", description: "Три штуки, с ягодным джемом.", priceUzs: 32000, popular: true },
      { id: 40, name: "Омлет с зеленью", description: "Три яйца, помидор и сыр.", priceUzs: 30000 },
      { id: 41, name: "Гранола с йогуртом", description: "Натуральный йогурт, мёд и ягоды.", priceUzs: 30000 },
      { id: 42, name: "Тост с авокадо", description: "Хлеб на закваске, яйцо пашот.", priceUzs: 38000 },
      { id: 43, name: "Овсяная каша с ягодами", description: "На молоке или воде, с мёдом.", priceUzs: 26000 },
    ],
  },
  {
    id: 6,
    name: "Десерты",
    items: [
      { id: 44, name: "Тирамису", description: "Классический, с маскарпоне и кофе.", priceUzs: 38000, popular: true },
      { id: 45, name: "Эклер", description: "Заварное тесто и ванильный крем.", priceUzs: 22000 },
      { id: 46, name: "Макарон", description: "Миндальное печенье, вкус по наличию.", priceUzs: 16000 },
      { id: 47, name: "Наполеон", description: "Слоёные коржи и заварной крем.", priceUzs: 30000 },
      { id: 48, name: "Брауни", description: "Плотный, шоколадный, с орехами.", priceUzs: 26000 },
    ],
  },
  {
    id: 7,
    name: "Холодные напитки",
    items: [
      { id: 49, name: "Облепиховый лимонад", description: "Облепиха, мята и лайм.", priceUzs: 28000, popular: true },
      { id: 50, name: "Цитрусовый лимонад", description: "Лимон, апельсин и содовая.", priceUzs: 26000 },
      { id: 51, name: "Клюквенный морс", description: "Домашний, без добавления газа.", priceUzs: 24000 },
      { id: 52, name: "Смузи манго", description: "Манго, банан и йогурт.", priceUzs: 36000 },
      { id: 53, name: "Персиковый айс-ти", description: "Чёрный чай, персик и лёд.", priceUzs: 26000 },
      { id: 54, name: "Вода без газа", description: "Бутылка 0,5 л.", priceUzs: 8000 },
    ],
  },
];
