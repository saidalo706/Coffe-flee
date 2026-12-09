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
