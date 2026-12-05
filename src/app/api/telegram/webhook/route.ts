import { NextResponse } from "next/server";
import { passwordOk } from "@/lib/auth";
import { db } from "@/lib/db";
import { tgCall } from "@/lib/telegram";

export async function POST(req: Request) {
  const want = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (want && req.headers.get("x-telegram-bot-api-secret-token") !== want)
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const u = await req.json().catch(() => null);
  const msg = u?.message;
  const chatId = msg?.chat?.id;
  const text: string = msg?.text ?? "";
  if (!chatId) return NextResponse.json({ ok: true });
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";

  if (text.startsWith("/bind ")) {
    // Привязка чата управляющего: /bind <пароль админки>
    if (passwordOk(text.slice(6).trim())) {
      await db().setContent({ tgAdminChat: String(chatId) } as never);
      await tgCall("sendMessage", { chat_id: chatId, text: "Готово. Сообщения с сайта будут приходить сюда." });
    } else {
      await tgCall("sendMessage", { chat_id: chatId, text: "Пароль не подошёл." });
    }
  } else if (text.startsWith("/start")) {
    await tgCall("sendMessage", {
      chat_id: chatId,
      text: "Добро пожаловать в AMBER COFFEE. Откройте меню, часы работы и спросите ассистента.",
      reply_markup: site.startsWith("https://") ? { inline_keyboard: [[{ text: "Открыть кофейню", web_app: { url: site } }]] } : undefined,
    });
  }
  return NextResponse.json({ ok: true });
}
