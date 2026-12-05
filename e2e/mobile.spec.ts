import { expect, test } from "@playwright/test";
import { ask } from "./helpers";

test("мобильная версия: без горизонтального скролла, чат открывается", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await page.getByRole("button", { name: "Открыть меню навигации" }).click();
  await expect(page.getByRole("navigation", { name: "Мобильная навигация" })).toBeVisible();
  await page.getByRole("button", { name: "Закрыть меню навигации" }).click();
  await expect(page.getByRole("link", { name: /Позвонить/ })).toBeVisible();
  await page.getByRole("button", { name: "Открыть ассистента" }).click();
  await expect(page.getByRole("dialog", { name: "Ассистент кофейни" })).toBeVisible();
  await ask(page, "Где вы находитесь?");
  await expect(page.getByRole("dialog").getByText("Шахрисабз")).toBeVisible();
});
