import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { isValidUzPhone, normalizePhone } from "@/lib/format";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { esc, notifyAdmin, verifyInitData } from "@/lib/telegram";
import { formatPhone } from "@/lib/format";

const Body = z.object({
  name: z.string().trim().max(80).default(""),
  phone: z.string().trim().max(30).default(""),
  message: z.string().trim().min(3).max(2000),
  website: z.string().optional(),
  initData: z.string().max(4000).optional(),
});

export async function POST(req: Request) {
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (p.data.website) return NextResponse.json({ ok: true }); // honeypot
  if (!rateLimit(`fb:${clientIp(req)}`, 5, 60 * 60_000)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  if (p.data.phone && !isValidUzPhone(p.data.phone)) return NextResponse.json({ error: "phone" }, { status: 400 });

  const tg = p.data.initData ? verifyInitData(p.data.initData) : null;
  const tgUser = tg ? (tg.username ? `@${tg.username}` : String(tg.id)) : "";
  const phone = p.data.phone ? normalizePhone(p.data.phone) : "";
  const fb = await db().addFeedback({ name: p.data.name, phone, message: p.data.message, tgUser });

  await notifyAdmin(
    [
      `<b>Новое сообщение с сайта #${fb.id}</b>`,
      p.data.name && `Имя: ${esc(p.data.name)}`,
      phone && `Телефон: ${formatPhone(phone)}`,
      tgUser && `Telegram: ${esc(tgUser)}`,
      "",
      esc(p.data.message),
    ]
      .filter((x) => x !== "" || true)
      .filter(Boolean)
      .join("\n"),
  );
  return NextResponse.json({ ok: true });
}
