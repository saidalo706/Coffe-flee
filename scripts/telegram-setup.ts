// Регистрирует webhook и кнопку меню бота. Запуск: npm run tg:setup (нужны https-адрес и токен в .env.local)
const token = process.env.TELEGRAM_BOT_TOKEN,
  site = process.env.NEXT_PUBLIC_SITE_URL,
  secret = process.env.TELEGRAM_WEBHOOK_SECRET;
if (!token || !site?.startsWith("https://")) {
  console.error("Нужны TELEGRAM_BOT_TOKEN и https NEXT_PUBLIC_SITE_URL");
  process.exit(1);
}
const call = async (m: string, b: unknown) =>
  (
    await fetch(`https://api.telegram.org/bot${token}/${m}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(b),
    })
  ).json();
(async () => {
  console.log(await call("setWebhook", { url: `${site}/api/telegram/webhook`, secret_token: secret, allowed_updates: ["message"] }));
  console.log(await call("setChatMenuButton", { menu_button: { type: "web_app", text: "Кофейня", web_app: { url: site } } }));
})();
