import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/format";

const id = z.number().int().positive();
const Action = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("setContent"),
    content: z.object({
      name: z.string().min(1).max(60),
      heroTitle: z.string().min(1).max(120),
      heroText: z.string().max(600),
      story: z.array(z.string().max(1200)).max(8),
      address: z.string().max(200),
      phones: z
        .array(z.string().max(30))
        .max(4)
        .transform((a) => a.map(normalizePhone).filter(Boolean)),
      hours: z.object({ days: z.string().max(60), from: z.string().regex(/^\d{2}:\d{2}$/), to: z.string().regex(/^\d{2}:\d{2}$/) }),
      instagram: z.string().max(60),
    }),
  }),
  z.object({ type: z.literal("saveCategory"), id: id.optional(), name: z.string().trim().min(1).max(60) }),
  z.object({ type: z.literal("deleteCategory"), id }),
  z.object({
    type: z.literal("saveItem"),
    id: id.optional(),
    categoryId: id,
    name: z.string().trim().min(1).max(80),
    description: z.string().max(300).default(""),
    priceUzs: z.number().int().min(0).max(100_000_000),
    popular: z.boolean().optional(),
    available: z.boolean().optional(),
  }),
  z.object({ type: z.literal("deleteItem"), id }),
  z.object({
    type: z.literal("saveQa"),
    id: id.optional(),
    question: z.string().trim().min(2).max(300),
    answer: z.string().trim().min(1).max(1500),
    keywords: z.array(z.string().trim().min(1).max(40)).max(30).optional(),
  }),
  z.object({ type: z.literal("deleteQa"), id }),
  z.object({ type: z.literal("updateMessage"), id, text: z.string().trim().min(1).max(2000) }),
  z.object({ type: z.literal("deleteMessage"), id }),
  z.object({ type: z.literal("setFeedbackStatus"), id, status: z.enum(["new", "read"]) }),
  z.object({ type: z.literal("deleteFeedback"), id }),
]);

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const p = Action.safeParse(await req.json().catch(() => null));
  if (!p.success)
    return NextResponse.json(
      { error: "invalid", details: p.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`) },
      { status: 400 },
    );
  const a = p.data,
    s = db();
  switch (a.type) {
    case "setContent":
      await s.setContent(a.content);
      break;
    case "saveCategory":
      await s.saveCategory({ id: a.id, name: a.name });
      break;
    case "deleteCategory":
      await s.deleteCategory(a.id);
      break;
    case "saveItem":
      await s.saveItem(a);
      break;
    case "deleteItem":
      await s.deleteItem(a.id);
      break;
    case "saveQa":
      await s.saveQa({ id: a.id, question: a.question, answer: a.answer, keywords: a.keywords, source: "admin" });
      break;
    case "deleteQa":
      await s.deleteQa(a.id);
      break;
    case "updateMessage":
      await s.updateMessage(a.id, a.text);
      break;
    case "deleteMessage":
      await s.deleteMessage(a.id);
      break;
    case "setFeedbackStatus":
      await s.setFeedbackStatus(a.id, a.status);
      break;
    case "deleteFeedback":
      await s.deleteFeedback(a.id);
      break;
  }
  return NextResponse.json({ ok: true });
}
