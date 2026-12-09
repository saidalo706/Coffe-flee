import { expect, test } from "@playwright/test";

test("hero: видео на всю ширину и закреплён при прокрутке", async ({ page }) => {
  await page.goto("/");
  const vp = page.viewportSize()!;
  const video = page.locator("#top video");
  await expect(video).toHaveAttribute("src", "/video/hero.mp4");
  const box = (await video.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(vp.width - 20);
  expect(box.height).toBeGreaterThanOrEqual(vp.height - 80);

  await page.mouse.wheel(0, 700);
  await page.waitForTimeout(800);
  const pinned = await page.locator("#top > div").evaluate((el) => el.getBoundingClientRect().top);
  expect(Math.abs(pinned)).toBeLessThanOrEqual(2);
});

test("шейдерный градиент включается или остаётся статический фон", async ({ page }) => {
  await page.goto("/");
  const shader = page.locator("[data-shader]");
  await expect(shader).toHaveAttribute("data-shader", /^(on|fallback)$/);
  const bg = await shader.evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(bg).toContain("linear-gradient");
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("без закрепления и шейдера, видео остаётся на постере", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("[data-shader]")).toHaveAttribute("data-shader", "fallback");
    const vp = page.viewportSize()!;
    const h = await page.locator("#top").evaluate((el) => el.getBoundingClientRect().height);
    expect(Math.round(h)).toBe(vp.height);
    await expect(page.locator("#top video")).toHaveAttribute("poster", "/video/hero-poster.jpg");
  });
});

test("переход на страницу меню через шторку", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Полное меню на отдельной странице" }).click();
  await expect(page).toHaveURL(/\/menu$/);
  await expect(page.getByRole("heading", { level: 1, name: "Меню" })).toBeVisible();
  await expect(page.getByText("36 000 сум").first()).toBeVisible();
  const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
  const ld = JSON.parse(raw!);
  expect(ld["@type"]).toBe("Menu");
  expect(ld.hasMenuSection[0].hasMenuItem[0].offers.priceCurrency).toBe("UZS");
  await page.getByRole("link", { name: "На главную" }).first().click();
  await expect(page).toHaveURL(/\/$/);
});

test("меню: карусель разделов на главной выбирает вкладку, на /menu есть поле разделов", async ({ page }) => {
  await page.goto("/");
  const canvas = page.locator("section:has(ul.sr-only) canvas");
  await expect(canvas).toHaveCount(1);
  await page.evaluate(() => (location.hash = "#menu-cat-3"));
  await expect(page.getByRole("tab", { name: "Выпечка" })).toHaveAttribute("aria-selected", "true");

  await page.goto("/menu");
  await expect(page.getByRole("link", { name: /Эспрессо-бар/ })).toHaveAttribute("href", "#cat-1");
  await expect(page.getByRole("button", { name: "Списком" })).toBeVisible();
  await expect(page.locator("h1")).toHaveCount(1);
});

test("стопка карточек: четыре набора с ценами в сумах", async ({ page }) => {
  await page.goto("/");
  const picks = page.locator("#picks");
  await expect(picks.locator("[data-pick]")).toHaveCount(4);
  await expect(picks.getByRole("heading", { name: "Вечер" })).toBeVisible();
  await expect(picks).toContainText("сум");
  await expect(picks).not.toContainText("$");
});

test("чат: колесо прокручивает переписку, а не страницу", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Открыть ассистента" }).click();
  const input = page.getByPlaceholder("Напишите вопрос");
  for (let i = 0; i < 6; i++) {
    await input.fill("привет");
    await input.press("Enter");
    await page.waitForTimeout(250);
  }
  const log = page.locator("[aria-live=polite][data-lenis-prevent]");
  await expect.poll(() => log.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  await page.waitForTimeout(800);
  const before = await page.evaluate(() => window.scrollY);
  await log.hover();
  await page.mouse.wheel(0, -300);
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  expect(await log.evaluate((el) => el.scrollTop)).toBeLessThan(await log.evaluate((el) => el.scrollHeight - el.clientHeight));
});
