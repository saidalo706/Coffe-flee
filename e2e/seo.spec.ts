import { expect, test } from "@playwright/test";

test("SEO: title, description, canonical, Open Graph и один h1", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/AMBER COFFEE.*Ташкент/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /сумах/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https?:\/\/[^/]+\/?$/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /AMBER COFFEE/);
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
});

test("SEO: структурированные данные CafeOrCoffeeShop и FAQPage", async ({ page }) => {
  await page.goto("/");
  const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
  const data = JSON.parse(raw!) as { "@type": string; [k: string]: unknown }[];
  const types = data.map((d) => d["@type"]);
  expect(types).toEqual(expect.arrayContaining(["CafeOrCoffeeShop", "WebSite", "FAQPage"]));
  const cafe = data.find((d) => d["@type"] === "CafeOrCoffeeShop")!;
  expect(cafe.currenciesAccepted).toBe("UZS");
  expect(String(cafe.priceRange)).toContain("UZS");
  expect(cafe.telephone).toMatch(/^\+998\d{9}$/);
});

test("SEO: robots.txt, sitemap.xml и manifest", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /admin");
  expect(robots).toContain("Sitemap:");
  expect(await (await request.get("/sitemap.xml")).text()).toContain("<urlset");
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.short_name).toBe("AMBER");
});

test("404 отдаёт понятную страницу с ссылкой на главную", async ({ page }) => {
  const res = await page.goto("/net-takoy-stranicy");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "На главную" })).toBeVisible();
});

test("UX: FAQ раскрывается, ссылка «К содержимому» доступна с клавиатуры", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "К содержимому" })).toBeFocused();
  const q = page.locator("#faq summary").first();
  await q.scrollIntoViewIfNeeded();
  await q.click();
  await expect(page.locator("#faq details[open] p").first()).toBeVisible();
});

test("UX: кнопки карты ведут наружу безопасно", async ({ page }) => {
  await page.goto("/");
  const map = page.getByRole("link", { name: "Открыть на карте" });
  await expect(map).toHaveAttribute("rel", /noopener/);
  await expect(map).toHaveAttribute("href", /google\.com\/maps/);
});
