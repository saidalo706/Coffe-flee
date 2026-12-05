import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const s = db();
  const [content, menu, qa, messages, feedback] = await Promise.all([
    s.getContent(),
    s.getMenu(true),
    s.listQa(),
    s.listMessages(),
    s.listFeedback(),
  ]);
  return NextResponse.json({ content, menu, qa, messages, feedback });
}
