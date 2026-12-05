import crypto from "node:crypto";
import { db } from "./db";

const api = (method: string) => `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`;

export async function tgCall(method: string, body: unknown): Promise<boolean> {
  if (!process.env.TELEGRAM_BOT_TOKEN) return false;
  try {
    const res = await fetch(api(method), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function adminChatId(): Promise<string> {
  if (process.env.TELEGRAM_ADMIN_CHAT_ID) return process.env.TELEGRAM_ADMIN_CHAT_ID;
  return ((await db().getContent()) as { tgAdminChat?: string }).tgAdminChat ?? "";
}

export async function notifyAdmin(text: string): Promise<boolean> {
  const chat_id = await adminChatId();
  if (!chat_id) return false;
  return tgCall("sendMessage", { chat_id, text, parse_mode: "HTML", disable_web_page_preview: true });
}

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Проверка подписи Telegram WebApp initData. Возвращает пользователя или null. */
export function verifyInitData(
  initData: string,
  token = process.env.TELEGRAM_BOT_TOKEN,
  maxAgeSec = 86400,
): { id: number; username?: string; first_name?: string } | null {
  if (!token || !initData) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return null;
  params.delete("hash");
  const data = [...params.entries()]
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join("\n");
  const secret = crypto.createHmac("sha256", "WebAppData").update(token).digest();
  const calc = crypto.createHmac("sha256", secret).update(data).digest("hex");
  const a = Buffer.from(calc),
    b = Buffer.from(hash);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const authDate = Number(params.get("auth_date"));
  if (!authDate || Date.now() / 1000 - authDate > maxAgeSec) return null;
  try {
    return JSON.parse(params.get("user") ?? "null");
  } catch {
    return null;
  }
}
