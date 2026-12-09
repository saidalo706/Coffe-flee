import { neon } from "@neondatabase/serverless";
import { defaultContent, defaultMenu, type MenuCategory, type SiteContent } from "@/lib/content";
import { normalizeQuestion } from "./match";
import { seedQa } from "./seed";
import type { ChatMessage, Feedback, Qa, Store } from "./types";

let _sql: ReturnType<typeof neon> | null = null;
const sql = () => (_sql ??= neon(process.env.DATABASE_URL!));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const q = async (text: string, params: unknown[] = []): Promise<any[]> => (await sql().query(text, params)) as any[];

let seeded: Promise<void> | null = null;
function ensureSeed() {
  return (seeded ??= (async () => {
    const [{ n }] = await q("SELECT count(*)::int AS n FROM menu_categories");
    if (n > 0) return;
    for (const [ci, cat] of defaultMenu.entries()) {
      const [{ id }] = await q("INSERT INTO menu_categories(name, sort) VALUES ($1,$2) RETURNING id", [cat.name, ci]);
      for (const [ii, it] of cat.items.entries())
        await q("INSERT INTO menu_items(category_id,name,description,price_uzs,popular,sort) VALUES ($1,$2,$3,$4,$5,$6)", [
          id,
          it.name,
          it.description,
          it.priceUzs,
          !!it.popular,
          ii,
        ]);
    }
    const [{ k }] = await q("SELECT count(*)::int AS k FROM qa");
    if (k === 0)
      for (const s of seedQa)
        await q("INSERT INTO qa(question,question_norm,answer,keywords,source) VALUES ($1,$2,$3,$4,'admin')", [
          s.question,
          normalizeQuestion(s.question),
          s.answer,
          s.keywords,
        ]);
  })());
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const qaRow = (r: any): Qa => ({
  id: r.id,
  question: r.question,
  questionNorm: r.question_norm,
  answer: r.answer,
  keywords: r.keywords ?? [],
  source: r.source,
  hits: r.hits,
  createdAt: new Date(r.created_at).toISOString(),
  updatedAt: new Date(r.updated_at).toISOString(),
});
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const msgRow = (r: any): ChatMessage => ({
  id: r.id,
  sessionId: r.session_id,
  role: r.role,
  text: r.text,
  qaId: r.qa_id,
  createdAt: new Date(r.created_at).toISOString(),
});
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const fbRow = (r: any): Feedback => ({
  id: r.id,
  name: r.name,
  phone: r.phone,
  message: r.message,
  status: r.status,
  tgUser: r.tg_user,
  createdAt: new Date(r.created_at).toISOString(),
});

export const neonStore: Store = {
  async getContent() {
    await ensureSeed();
    const rows = await q("SELECT key, value FROM settings");
    const over = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return { ...defaultContent, ...over } as SiteContent;
  },
  async setContent(c) {
    for (const [k, v] of Object.entries(c))
      await q("INSERT INTO settings(key,value) VALUES ($1,$2::jsonb) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [
        k,
        JSON.stringify(v),
      ]);
    return this.getContent();
  },

  async getMenu(includeHidden = false) {
    await ensureSeed();
    const cats = await q("SELECT id,name FROM menu_categories ORDER BY sort,id");
    const items = await q(
      `SELECT id,category_id,name,description,price_uzs,popular,available FROM menu_items ${includeHidden ? "" : "WHERE available"} ORDER BY sort,id`,
    );
    return cats.map<MenuCategory>((c) => ({
      id: c.id,
      name: c.name,
      items: items
        .filter((i) => i.category_id === c.id)
        .map((i) => ({
          id: i.id,
          name: i.name,
          description: i.description,
          priceUzs: i.price_uzs,
          popular: i.popular,
          available: i.available,
        })),
    }));
  },
  async saveCategory(c) {
    if (c.id) {
      await q("UPDATE menu_categories SET name=$2, sort=COALESCE($3,sort) WHERE id=$1", [c.id, c.name, c.sort ?? null]);
      return c.id;
    }
    const [r] = await q(
      "INSERT INTO menu_categories(name,sort) VALUES ($1, COALESCE($2,(SELECT COALESCE(max(sort),0)+1 FROM menu_categories))) RETURNING id",
      [c.name, c.sort ?? null],
    );
    return r.id;
  },
  async deleteCategory(id) {
    await q("DELETE FROM menu_categories WHERE id=$1", [id]);
  },
  async saveItem(i) {
    if (i.id) {
      await q(
        "UPDATE menu_items SET category_id=$2,name=$3,description=$4,price_uzs=$5,popular=$6,available=$7,sort=COALESCE($8,sort) WHERE id=$1",
        [i.id, i.categoryId, i.name, i.description, i.priceUzs, !!i.popular, i.available ?? true, i.sort ?? null],
      );
      return i.id;
    }
    const [r] = await q(
      "INSERT INTO menu_items(category_id,name,description,price_uzs,popular,available,sort) VALUES ($1,$2,$3,$4,$5,$6,COALESCE($7,(SELECT COALESCE(max(sort),0)+1 FROM menu_items))) RETURNING id",
      [i.categoryId, i.name, i.description, i.priceUzs, !!i.popular, i.available ?? true, i.sort ?? null],
    );
    return r.id;
  },
  async deleteItem(id) {
    await q("DELETE FROM menu_items WHERE id=$1", [id]);
  },

  async listQa() {
    await ensureSeed();
    return (await q("SELECT * FROM qa ORDER BY id DESC")).map(qaRow);
  },
  async saveQa(x) {
    const norm = normalizeQuestion(x.question);
    const kw = (x.keywords ?? []).map((k) => k.trim()).filter(Boolean);
    if (x.id) {
      const r = await q(
        "UPDATE qa SET question=$2,question_norm=$3,answer=$4,source=$5,keywords=$6,updated_at=now() WHERE id=$1 RETURNING *",
        [x.id, x.question, norm, x.answer, x.source, kw],
      );
      if (r[0]) return qaRow(r[0]);
    }
    const [r] = await q("INSERT INTO qa(question,question_norm,answer,source,keywords) VALUES ($1,$2,$3,$4,$5) RETURNING *", [
      x.question,
      norm,
      x.answer,
      x.source,
      kw,
    ]);
    return qaRow(r);
  },
  async deleteQa(id) {
    await q("DELETE FROM qa WHERE id=$1", [id]);
  },
  async hitQa(id) {
    await q("UPDATE qa SET hits=hits+1 WHERE id=$1", [id]);
  },

  async addMessage(m) {
    const [r] = await q("INSERT INTO chat_messages(session_id,role,text,qa_id) VALUES ($1,$2,$3,$4) RETURNING *", [
      m.sessionId,
      m.role,
      m.text,
      m.qaId ?? null,
    ]);
    return msgRow(r);
  },
  async listMessages(limit = 300) {
    return (await q("SELECT * FROM chat_messages ORDER BY id DESC LIMIT $1", [limit])).map(msgRow);
  },
  async updateMessage(id, text) {
    await q("UPDATE chat_messages SET text=$2 WHERE id=$1", [id, text]);
  },
  async deleteMessage(id) {
    await q("DELETE FROM chat_messages WHERE id=$1", [id]);
  },

  async addFeedback(f) {
    const [r] = await q("INSERT INTO feedback(name,phone,message,tg_user) VALUES ($1,$2,$3,$4) RETURNING *", [
      f.name,
      f.phone,
      f.message,
      f.tgUser ?? "",
    ]);
    return fbRow(r);
  },
  async listFeedback() {
    return (await q("SELECT * FROM feedback ORDER BY id DESC")).map(fbRow);
  },
  async setFeedbackStatus(id, status) {
    await q("UPDATE feedback SET status=$2 WHERE id=$1", [id, status]);
  },
  async deleteFeedback(id) {
    await q("DELETE FROM feedback WHERE id=$1", [id]);
  },
};
