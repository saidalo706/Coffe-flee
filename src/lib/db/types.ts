import type { MenuCategory, MenuItem, SiteContent } from "@/lib/content";

export type Qa = {
  id: number;
  question: string;
  questionNorm: string;
  answer: string;
  keywords: string[];
  source: "admin" | "agent";
  hits: number;
  createdAt: string;
  updatedAt: string;
};
export type ChatMessage = {
  id: number;
  sessionId: string;
  role: "user" | "assistant";
  text: string;
  qaId: number | null;
  createdAt: string;
};
export type Feedback = {
  id: number;
  name: string;
  phone: string;
  message: string;
  status: "new" | "read";
  tgUser: string;
  createdAt: string;
};
export type MenuItemFull = MenuItem & { categoryId: number; available: boolean; sort: number };

export interface Store {
  getContent(): Promise<SiteContent>;
  setContent(c: Partial<SiteContent>): Promise<SiteContent>;

  getMenu(includeHidden?: boolean): Promise<MenuCategory[]>;
  saveCategory(c: { id?: number; name: string; sort?: number }): Promise<number>;
  deleteCategory(id: number): Promise<void>;
  saveItem(i: {
    id?: number;
    categoryId: number;
    name: string;
    description: string;
    priceUzs: number;
    popular?: boolean;
    available?: boolean;
    sort?: number;
  }): Promise<number>;
  deleteItem(id: number): Promise<void>;

  listQa(): Promise<Qa[]>;
  saveQa(q: { id?: number; question: string; answer: string; keywords?: string[]; source: "admin" | "agent" }): Promise<Qa>;
  deleteQa(id: number): Promise<void>;
  hitQa(id: number): Promise<void>;

  addMessage(m: { sessionId: string; role: "user" | "assistant"; text: string; qaId?: number | null }): Promise<ChatMessage>;
  listMessages(limit?: number): Promise<ChatMessage[]>;
  updateMessage(id: number, text: string): Promise<void>;
  deleteMessage(id: number): Promise<void>;

  addFeedback(f: { name: string; phone: string; message: string; tgUser?: string }): Promise<Feedback>;
  listFeedback(): Promise<Feedback[]>;
  setFeedbackStatus(id: number, status: "new" | "read"): Promise<void>;
  deleteFeedback(id: number): Promise<void>;
}
