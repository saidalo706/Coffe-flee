import { expect, test } from "@playwright/test";
import { defaultMenu } from "../src/lib/content";
import { answerFromMenu } from "../src/lib/menu-answer";

const plain = (s: string | null) => (s ?? "").replace(/\u00A0/g, " ");

test.describe("ответы по меню", () => {
  test("цена и описание одной позиции в сумах", () => {
    const a = plain(answerFromMenu("Сколько стоит капучино?", defaultMenu));
    expect(a).toContain("28 000 сум");
    expect(a).not.toMatch(/\$|usd|руб/i);
  });

  test("раздел целиком со всеми новыми позициями", () => {
    const a = plain(answerFromMenu("А что есть из выпечки?", defaultMenu));
    expect(a).toContain("Самса с говядиной — 18 000 сум");
    expect(a).toContain("Чак-чак");
    expect(plain(answerFromMenu("какие у вас чаи", defaultMenu))).toContain("Каркаде");
  });

  test("рекомендации и обзор меню", () => {
    expect(plain(answerFromMenu("Что порекомендуете?", defaultMenu))).toContain("Чаще всего берут");
    expect(plain(answerFromMenu("Какое у вас меню", defaultMenu))).toContain("Завтраки");
  });

  test("вопросы не про меню и с условиями уходят дальше", () => {
    expect(answerFromMenu("как заваривать кофе дома", defaultMenu)).toBeNull();
    expect(answerFromMenu("есть безглютеновые десерты?", defaultMenu)).toBeNull();
    expect(answerFromMenu("во сколько вы открыты", defaultMenu)).toBeNull();
    expect(answerFromMenu("Посоветуй, какой кофе взять к чизкейку", defaultMenu)).toBeNull();
    expect(answerFromMenu("Чем отличается раф от латте?", defaultMenu)).toBeNull();
  });

  test("в меню не менее 7 разделов и 50 позиций, все цены целые в сумах", () => {
    expect(defaultMenu.length).toBeGreaterThanOrEqual(7);
    const items = defaultMenu.flatMap((c) => c.items);
    expect(items.length).toBeGreaterThanOrEqual(50);
    for (const i of items) expect(Number.isInteger(i.priceUzs) && i.priceUzs >= 1000).toBe(true);
  });
});

test.describe("API ассистента", () => {
  test("про продукт отвечает из меню, про остальное даёт ответ агента", async ({ request }) => {
    const price = await (await request.post("/api/chat", { data: { message: "Сколько стоит тирамису?", sessionId: "e2e-menu-1" } })).json();
    expect(price.source).toBe("menu");
    expect(price.answer.replace(/\u00A0/g, " ")).toContain("38 000 сум");

    const other = await (
      await request.post("/api/chat", { data: { message: "Как лучше заваривать кофе дома?", sessionId: "e2e-menu-1" } })
    ).json();
    expect(other.source).toBe("agent");
    expect(other.answer).toContain("Тестовый ответ агента");
  });
});

import { keywordScore, matchQa, normalizeQuestion } from "../src/lib/db/match";
import { seedQa } from "../src/lib/db/seed";
import { smallTalk } from "../src/lib/smalltalk";

test.describe("обычные реплики и ключевые слова", () => {
  test("приветствие, как дела, спасибо, пока", () => {
    expect(smallTalk("Привет", "AMBER COFFEE")).toContain("Здравствуйте");
    expect(smallTalk("привет, как дела?", "AMBER COFFEE")).toMatch(/Здравствуйте.*хорошо/);
    expect(smallTalk("Как дела", "AMBER COFFEE")).toContain("хорошо");
    expect(smallTalk("спасибо большое!", "AMBER COFFEE")).toContain("Пожалуйста");
    expect(smallTalk("пока", "AMBER COFFEE")).toContain("До встречи");
    expect(smallTalk("кто ты?", "AMBER COFFEE")).toContain("ассистент");
  });

  test("вопрос по делу после приветствия не считается болтовнёй", () => {
    expect(smallTalk("привет, сколько стоит капучино", "AMBER COFFEE")).toBeNull();
    expect(smallTalk("как дела с доставкой кофе", "AMBER COFFEE")).toBeNull();
  });

  test("поиск пары по ключевым словам и тегам", () => {
    const qa = seedQa.map((s, i) => ({ id: i, questionNorm: normalizeQuestion(s.question), keywords: s.keywords, answer: s.answer }));
    const find = (m: string) => matchQa(normalizeQuestion(m), qa)?.item.answer ?? "";
    expect(find("до скольки сегодня работаете")).toContain("08:00");
    expect(find("подскажите как доехать до вас")).toContain("Шахрисабз");
    expect(find("есть инста?")).toContain("@amber.coffee");
    expect(find("а свежий кофе у вас")).toContain("каждое утро");
    expect(keywordScore(normalizeQuestion("овсяное молоко есть"), ["овсяное молоко"])).toBe(2);
    expect(keywordScore(normalizeQuestion("молоко есть"), ["овсяное молоко"])).toBe(0);
  });

  test("API: привет и вопрос по тегу", async ({ request }) => {
    const hi = await (await request.post("/api/chat", { data: { message: "Привет", sessionId: "e2e-talk-0001" } })).json();
    expect(hi.source).toBe("chat");
    const hours = await (
      await request.post("/api/chat", { data: { message: "до скольки вы работаете?", sessionId: "e2e-talk-0001" } })
    ).json();
    expect(hours.source).toBe("db");
    expect(hours.answer).toContain("23:00");
  });
});
