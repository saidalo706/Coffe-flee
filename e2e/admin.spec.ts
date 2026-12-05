import { expect, test } from "@playwright/test";
import { adminLogin } from "./helpers";

test("админка требует пароль", async ({ page, request }) => {
  expect((await request.get("/api/admin/data")).status()).toBe(401);
  await page.goto("/admin");
  await page.getByLabel("Пароль").fill("wrong");
  await page.getByRole("button", { name: "Войти" }).click();
  await expect(page.locator("p[role=alert]")).toContainText("Неверный пароль");
  await adminLogin(page);
});

test("смена цены в админке видна на сайте", async ({ page }) => {
  await adminLogin(page);
  await page.getByRole("button", { name: "Меню", exact: true }).click();
  const price = page.getByLabel("Цена: Капучино");
  await price.fill("31000");
  await page.getByLabel("Цена: Капучино").locator("xpath=following::button[normalize-space()='Сохранить'][1]").click();
  await expect(page.getByRole("status")).toContainText("Сохранено");
  await page.goto("/");
  await expect(page.getByText("31 000 сум")).toBeVisible();
});

test("пара вопрос-ответ из админки приоритетнее агента", async ({ page, request }) => {
  await adminLogin(page);
  await page.getByRole("button", { name: "Вопросы и ответы" }).click();
  await page.getByLabel("Новый вопрос").fill("Есть ли у вас Wi-Fi?");
  await page.getByLabel("Новый ответ").fill("Да, пароль спросите у бариста.");
  await page.getByRole("button", { name: "Добавить пару" }).click();
  await expect(page.getByRole("status")).toContainText("Сохранено");
  const r = await request.post("/api/chat", { data: { message: "Есть ли у вас wifi", sessionId: "e2e-session-2" } });
  const j = await r.json();
  expect(j.source).toBe("db");
  expect(j.answer).toContain("бариста");
});

test("сообщения чата можно править и удалять", async ({ page, request }) => {
  await request.post("/api/chat", { data: { message: "Уникальный вопрос про круассан zzz", sessionId: "zz3abc-session" } });
  await adminLogin(page);
  await page.getByRole("button", { name: "Сообщения чата" }).click();
  const row = page.locator("li").filter({ hasText: "Гость · zz3abc" });
  await expect(row.getByLabel("Текст сообщения")).toHaveValue("Уникальный вопрос про круассан zzz");
  await row.getByLabel("Текст сообщения").fill("Отредактированный текст");
  await row.getByRole("button", { name: "Сохранить" }).click();
  await expect(page.getByRole("status")).toContainText("Сохранено");
  await expect(row.getByLabel("Текст сообщения")).toHaveValue("Отредактированный текст");
  page.on("dialog", (d) => d.accept());
  await row.getByRole("button", { name: "Удалить" }).click();
  await expect(page.locator("li").filter({ hasText: "Гость · zz3abc" })).toHaveCount(0);
});

test("обратная связь попадает в админку", async ({ page, request }) => {
  const r = await request.post("/api/feedback", {
    data: { name: "Тест", phone: "+998 90 111 22 33", message: "Сообщение для админки e2e" },
  });
  expect(r.ok()).toBeTruthy();
  await adminLogin(page);
  await page.getByRole("button", { name: /Обратная связь/ }).click();
  await expect(page.getByText("Сообщение для админки e2e")).toBeVisible();
  await expect(page.getByText("+998 90 111 22 33")).toBeVisible();
});
