import { expect, test } from "@playwright/test";
import { ask } from "./helpers";

test("главная: hero, меню и цены в сумах", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Кофе обжарен сегодня утром");
  await expect(page.getByText("18 000 сум").first()).toBeVisible();
  await expect(page.locator("body")).not.toContainText("$");
  await expect(page.locator("video[poster]").first()).toHaveAttribute("src", "/video/hero.mp4");
  await page.getByRole("tab", { name: "Выпечка" }).click();
  await expect(page.getByText("Самса с сыром")).toBeVisible();
  await expect(page.getByRole("tabpanel").getByText("15 000 сум")).toBeVisible();
});

test("телефон в формате +998", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "+998 90 123 45 67" }).first()).toBeVisible();
  await page.getByLabel("Телефон").fill("901234567");
  await expect(page.getByLabel("Телефон")).toHaveValue("+998 90 123 45 67");
});

test("ассистент закреплён справа внизу и отвечает из базы", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Открыть ассистента" });
  const vp = page.viewportSize()!;
  await expect
    .poll(async () => {
      const b = await toggle.boundingBox();
      return b ? b.x + b.width : 0;
    })
    .toBeGreaterThan(vp.width - 50);
  await expect
    .poll(async () => {
      const b = await toggle.boundingBox();
      return b ? b.y + b.height : 0;
    })
    .toBeGreaterThan(vp.height - 50);
  await page.mouse.wheel(0, 1500);
  await expect(toggle).toBeInViewport();

  await toggle.click();
  await ask(page, "Во сколько вы открыты?");
  await expect(page.getByRole("dialog").getByText("с 08:00 до 23:00")).toBeVisible();
});

test("неизвестный вопрос уходит агенту и сохраняется в базе", async ({ page, request }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Открыть ассистента" }).click();
  await ask(page, "Есть ли у вас безглютеновые десерты?");
  await expect(page.getByText("Тестовый ответ агента")).toBeVisible();

  const r = await request.post("/api/chat", { data: { message: "есть ли у вас безглютеновые десерты", sessionId: "e2e-session-1" } });
  expect((await r.json()).source).toBe("db");
});

test("обратная связь: валидация и успешная отправка", async ({ page }) => {
  await page.goto("/#feedback");
  await page.getByLabel("Сообщение").fill("ab");
  await page.getByRole("button", { name: "Отправить сообщение" }).click();
  await expect(page.locator("p[role=alert]")).toContainText("пару слов");
  await page.getByLabel("Имя").fill("Алишер");
  await page.getByLabel("Сообщение").fill("Очень вкусный раф, спасибо!");
  await page.getByRole("button", { name: "Отправить сообщение" }).click();
  await expect(page.getByRole("status")).toContainText("Спасибо");
});
