import { NextResponse } from "next/server";

// Временная заглушка. Запись в БД и Telegram — этапы 4 и 7.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b.message !== "string" || b.message.trim().length < 3) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (b.website) return NextResponse.json({ ok: true });
  return NextResponse.json({ ok: true });
}
