import { expect, type Page } from "@playwright/test";

export const ADMIN_PASSWORD = "e2e-admin-pass";

export async function adminLogin(page: Page) {
  await page.goto("/admin");
  await page.getByLabel("Пароль").fill(ADMIN_PASSWORD);
  await page.getByRole("button", { name: "Войти" }).click();
  await expect(page.getByRole("heading", { name: "Админка AMBER COFFEE" })).toBeVisible();
}

export async function ask(page: Page, text: string) {
  await page.getByLabel("Ваш вопрос").fill(text);
  await page.getByRole("button", { name: "Отправить", exact: true }).click();
}
