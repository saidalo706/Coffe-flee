import { NextResponse } from "next/server";

// Временная заглушка. Настоящая логика (БД → LLM) — этап 5.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message) return NextResponse.json({ error: "empty" }, { status: 400 });
  return NextResponse.json({ answer: "Ассистент скоро заработает полностью. А пока позвоните нам: +998 71 200 12 34." });
}
