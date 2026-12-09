import fs from "node:fs";
import path from "node:path";
import { defaultContent, defaultMenu, type MenuCategory, type SiteContent } from "@/lib/content";
import { normalizeQuestion } from "./match";
import { seedQa } from "./seed";
import type { ChatMessage, Feedback, Qa, Store } from "./types";

type Data = {
  seq: number;
  content: Partial<SiteContent>;
  categories: { id: number; name: string; sort: number }[];
  items: {
    id: number;
    categoryId: number;
    name: string;
    description: string;
    priceUzs: number;
    popular: boolean;
    available: boolean;
    sort: number;
  }[];
  qa: Qa[];
  messages: ChatMessage[];
  feedback: Feedback[];
};

const file = () => process.env.DEV_DB_PATH || path.join(/*turbopackIgnore: true*/ process.cwd(), ".data", "dev-db.json");
const now = () => new Date().toISOString();

function fresh(): Data {
  let seq = 1;
  const d: Data = { seq: 0, content: {}, categories: [], items: [], qa: [], messages: [], feedback: [] };
  defaultMenu.forEach((cat, ci) => {
    d.categories.push({ id: cat.id, name: cat.name, sort: ci });
    cat.items.forEach((it, ii) =>
      d.items.push({
        id: it.id,
        categoryId: cat.id,
        name: it.name,
        description: it.description,
        priceUzs: it.priceUzs,
        popular: !!it.popular,
        available: true,
        sort: ii,
      }),
    );
  });
  seq = 1000;
  seedQa.forEach((q) =>
    d.qa.push({
      id: seq++,
      question: q.question,
      questionNorm: normalizeQuestion(q.question),
      answer: q.answer,
      keywords: q.keywords,
      source: "admin",
      hits: 0,
      createdAt: now(),
      updatedAt: now(),
    }),
  );
  d.seq = seq;
  return d;
}

function load(): Data {
  try {
    return JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ file(), "utf8")) as Data;
  } catch {
    const d = fresh();
    save(d);
    return d;
  }
}
function save(d: Data) {
  fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(file()), { recursive: true });
  fs.writeFileSync(/*turbopackIgnore: true*/ file(), JSON.stringify(d, null, 1));
}
async function tx<T>(fn: (d: Data) => T): Promise<T> {
  const d = load();
  const r = fn(d);
  save(d);
  return r;
}

export const fileStore: Store = {
  async getContent() {
    return { ...defaultContent, ...load().content };
  },
  async setContent(c) {
    return tx((d) => {
      d.content = { ...d.content, ...c };
      return { ...defaultContent, ...d.content };
    });
  },

  async getMenu(includeHidden = false) {
    const d = load();
    return d.categories
      .slice()
      .sort((a, b) => a.sort - b.sort)
      .map<MenuCategory>((c) => ({
        id: c.id,
        name: c.name,
        items: d.items
          .filter((i) => i.categoryId === c.id && (includeHidden || i.available))
          .sort((a, b) => a.sort - b.sort)
          .map((i) => ({
            id: i.id,
            name: i.name,
            description: i.description,
            priceUzs: i.priceUzs,
            popular: i.popular,
            available: i.available,
          })),
      }));
  },
  async saveCategory(c) {
    return tx((d) => {
      if (c.id) {
        const x = d.categories.find((k) => k.id === c.id);
        if (x) {
          x.name = c.name;
          x.sort = c.sort ?? x.sort;
          return x.id;
        }
      }
      const id = d.seq++;
      d.categories.push({ id, name: c.name, sort: c.sort ?? d.categories.length });
      return id;
    });
  },
  async deleteCategory(id) {
    await tx((d) => {
      d.categories = d.categories.filter((c) => c.id !== id);
      d.items = d.items.filter((i) => i.categoryId !== id);
    });
  },
  async saveItem(i) {
    return tx((d) => {
      if (i.id) {
        const x = d.items.find((k) => k.id === i.id);
        if (x) {
          Object.assign(x, {
            categoryId: i.categoryId,
            name: i.name,
            description: i.description,
            priceUzs: i.priceUzs,
            popular: !!i.popular,
            available: i.available ?? true,
            sort: i.sort ?? x.sort,
          });
          return x.id;
        }
      }
      const id = d.seq++;
      d.items.push({
        id,
        categoryId: i.categoryId,
        name: i.name,
        description: i.description,
        priceUzs: i.priceUzs,
        popular: !!i.popular,
        available: i.available ?? true,
        sort: i.sort ?? d.items.length,
      });
      return id;
    });
  },
  async deleteItem(id) {
    await tx((d) => {
      d.items = d.items.filter((i) => i.id !== id);
    });
  },

  async listQa() {
    return load()
      .qa.map((q) => ({ ...q, keywords: q.keywords ?? [] }))
      .sort((a, b) => b.id - a.id);
  },
  async saveQa(q) {
    return tx((d) => {
      const norm = normalizeQuestion(q.question);
      const kw = (q.keywords ?? []).map((k) => k.trim()).filter(Boolean);
      const ex = q.id ? d.qa.find((k) => k.id === q.id) : undefined;
      if (ex) {
        Object.assign(ex, { question: q.question, questionNorm: norm, answer: q.answer, keywords: kw, source: q.source, updatedAt: now() });
        return ex;
      }
      const row: Qa = {
        id: d.seq++,
        question: q.question,
        questionNorm: norm,
        answer: q.answer,
        keywords: kw,
        source: q.source,
        hits: 0,
        createdAt: now(),
        updatedAt: now(),
      };
      d.qa.push(row);
      return row;
    });
  },
  async deleteQa(id) {
    await tx((d) => {
      d.qa = d.qa.filter((q) => q.id !== id);
      d.messages.forEach((m) => {
        if (m.qaId === id) m.qaId = null;
      });
    });
  },
  async hitQa(id) {
    await tx((d) => {
      const q = d.qa.find((k) => k.id === id);
      if (q) q.hits++;
    });
  },

  async addMessage(m) {
    return tx((d) => {
      const row: ChatMessage = { id: d.seq++, sessionId: m.sessionId, role: m.role, text: m.text, qaId: m.qaId ?? null, createdAt: now() };
      d.messages.push(row);
      return row;
    });
  },
  async listMessages(limit = 300) {
    return load()
      .messages.slice()
      .sort((a, b) => b.id - a.id)
      .slice(0, limit);
  },
  async updateMessage(id, text) {
    await tx((d) => {
      const m = d.messages.find((k) => k.id === id);
      if (m) m.text = text;
    });
  },
  async deleteMessage(id) {
    await tx((d) => {
      d.messages = d.messages.filter((m) => m.id !== id);
    });
  },

  async addFeedback(f) {
    return tx((d) => {
      const row: Feedback = {
        id: d.seq++,
        name: f.name,
        phone: f.phone,
        message: f.message,
        status: "new",
        tgUser: f.tgUser ?? "",
        createdAt: now(),
      };
      d.feedback.push(row);
      return row;
    });
  },
  async listFeedback() {
    return load()
      .feedback.slice()
      .sort((a, b) => b.id - a.id);
  },
  async setFeedbackStatus(id, status) {
    await tx((d) => {
      const f = d.feedback.find((k) => k.id === id);
      if (f) f.status = status;
    });
  },
  async deleteFeedback(id) {
    await tx((d) => {
      d.feedback = d.feedback.filter((f) => f.id !== id);
    });
  },
};
