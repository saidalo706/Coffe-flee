import { NextResponse } from "next/server";
import { z } from "zod";
import { answerQuestion } from "@/lib/assistant";
import { clientIp, rateLimit } from "@/lib/ratelimit";

const Body = z.object({ message: z.string().trim().min(1).max(500), sessionId: z.string().min(8).max(64) });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!rateLimit(`chat:${clientIp(req)}`, 20, 10 * 60_000)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const r = await answerQuestion(parsed.data.message, parsed.data.sessionId);
  return NextResponse.json({ answer: r.answer, source: r.source });
}
