import type { MenuCategory, MenuItem } from "./content";
import { formatUzs } from "./format";
import { normalizeQuestion } from "./db/match";

const STOP = new Set([
  "что",
  "как",
  "где",
  "есть",
  "ли",
  "у",
  "вас",
  "вы",
  "нас",
  "мне",
  "это",
  "для",
  "или",
  "при",
  "про",
  "на",
  "по",
  "из",
  "от",
  "до",
  "за",
  "с",
  "со",
  "и",
  "в",
  "во",
  "а",
  "не",
  "какой",
  "какая",
  "какие",
  "сколько",
  "стоит",
  "цена",
  "цены",
  "почем",
  "меню",
  "хочу",
  "можно",
  "можете",
  "скажите",
  "подскажите",
  "пожалуйста",
  "то",
  "же",
  "ещё",
  "еще",
]);

// Вопросы с особыми условиями (диета, аллергия) нельзя закрывать общим списком из меню.
const SPECIAL = /безглют|веган|вегетариан|аллерг|халяль|без сахар|лактоз|постн|кошер|калори|состав|из чего/;

const CATEGORY_ALIASES: [RegExp, RegExp][] = [
  [/выпечк/, /выпеч|булоч|слойк|самс|круассан|кекс|пирожн/],
  [/десерт/, /десерт|сладк|торт|пирожн/],
  [/завтрак/, /завтрак|утром|покушат|поесть|перекус/],
  [/^чай$/, /(^|\s)ча[йиюеяхм]/],
  [/холодные напитки/, /лимонад|смузи|морс|айс[ -]?ти|безалкогол|прохладит/],
  [/фильтр и холодное/, /фильтр|кемекс|аэропресс|v60|холодн.*кофе|колд/],
  [/эспрессо-бар/, /эспрессо|классическ.*кофе|кофе с молоком/],
];

const stem = (w: string) => (w.length <= 4 ? w : w.slice(0, Math.max(4, w.length - 2)));
const tokens = (s: string) =>
  normalizeQuestion(s)
    .split(" ")
    .filter((w) => w.length >= 3 && !STOP.has(w));

function itemScore(item: MenuItem, msg: string[]): number {
  let score = 0;
  for (const t of tokens(item.name)) {
    const st = stem(t);
    if (msg.some((m) => m.startsWith(st) || (m.length >= 4 && st.startsWith(stem(m))))) score++;
  }
  return score;
}

function categoryMatches(cat: MenuCategory, norm: string, msg: string[]): boolean {
  const name = normalizeQuestion(cat.name);
  const alias = CATEGORY_ALIASES.find(([n]) => n.test(name));
  if (alias) return alias[1].test(norm);
  return tokens(cat.name).some((t) => t.length >= 4 && msg.some((m) => m.startsWith(stem(t))));
}

const line = (i: MenuItem, withDesc: boolean) =>
  `• ${i.name} — ${formatUzs(i.priceUzs)}${withDesc && i.description ? `. ${i.description}` : ""}`;

/** Отвечает на вопросы о продуктах из актуального меню. Возвращает null, если вопрос не про меню. */
export function answerFromMenu(message: string, menu: MenuCategory[]): string | null {
  const norm = normalizeQuestion(message);
  if (!norm || SPECIAL.test(norm)) return null;
  const msg = tokens(message);
  const all = menu.flatMap((c) => c.items.map((i) => ({ item: i, cat: c })));
  const asksPrice = /сколько|цен|стоит|стоим|почем|прайс/.test(norm);

  // Вопрос на подбор или сочетание («что взять к чизкейку») — это совет, не справка по меню.
  const asksAdvice =
    /отлич|разниц|чем .{1,30} лучше|что лучше|сравн|посоветуй|порекоменд|подойд|сочета|с чем|к чему|что взять к|лучше взять|чем запить/.test(
      norm,
    );

  // 1. Конкретные позиции: берём лучшие совпадения по названию.
  const scored = all
    .map((x) => {
      const score = msg.length ? itemScore(x.item, msg) : 0;
      return { ...x, score, cov: score / Math.max(1, tokens(x.item.name).length) };
    })
    .filter((x) => x.score > 0);
  const best = scored.length ? Math.max(...scored.map((x) => x.score)) : 0;
  const atBest = scored.filter((x) => x.score === best);
  const bestCov = atBest.length ? Math.max(...atBest.map((x) => x.cov)) : 0;
  const top = atBest.filter((x) => x.cov === bestCov);
  const cats = menu.filter((c) => categoryMatches(c, norm, msg));

  // Если назван раздел и нет точного названия блюда, показываем раздел целиком.
  if (
    cats.length &&
    !(best >= 2 || (best === 1 && top.length <= 3 && !cats.some((c) => top.some((t) => t.cat.id === c.id) && top.length > 3)))
  ) {
    return cats
      .slice(0, 2)
      .map(
        (c) =>
          `${c.name}:\n${c.items
            .slice(0, 12)
            .map((i) => line(i, false))
            .join("\n")}`,
      )
      .join("\n\n");
  }

  if (top.length && asksAdvice && !asksPrice) return null;

  if (top.length) {
    if (top.length === 1) {
      const { item } = top[0];
      return asksPrice
        ? `${item.name} стоит ${formatUzs(item.priceUzs)}. ${item.description}`
        : `${item.name}: ${item.description} Цена — ${formatUzs(item.priceUzs)}.`;
    }
    const shown = top.slice(0, 6);
    return `Нашёл несколько позиций:\n${shown.map((x) => line(x.item, shown.length <= 3)).join("\n")}`;
  }

  // 2. Рекомендации.
  if (/порекоменд|посоветуй|популярн|хит|что взять|что выбрать|что попробовать/.test(norm)) {
    const hits = all.filter((x) => x.item.popular).slice(0, 6);
    if (hits.length) return `Чаще всего берут:\n${hits.map((x) => line(x.item, true)).join("\n")}`;
  }

  // 3. Общий вопрос про меню.
  if (/что (у вас )?есть|(ваше|какое|покажите|что в)\s+(у вас\s+)?меню|ассортимент/.test(norm) || norm === "меню") {
    return `В меню разделы: ${menu.map((c) => `${c.name} (${c.items.length})`).join(", ")}. Спросите про любой раздел или напиток, например «что из выпечки» или «сколько стоит капучино». Полное меню: /menu`;
  }
  return null;
}
