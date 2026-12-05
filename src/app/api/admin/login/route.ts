import { NextResponse } from "next/server";
import { COOKIE, makeToken, passwordOk } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/ratelimit";

export async function POST(req: Request) {
  if (!rateLimit(`login:${clientIp(req)}`, 8, 15 * 60_000)) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const b = await req.json().catch(() => null);
  if (!passwordOk(typeof b?.password === "string" ? b.password : "")) return NextResponse.json({ error: "bad_password" }, { status: 401 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, makeToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 86400,
  });
  return res;
}
