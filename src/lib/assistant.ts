import { askLLM } from "./ai";
import { db } from "./db";
import { bestMatch, normalizeQuestion } from "./db/match";
import { formatPhone, formatUzs } from "./format";

export type AssistantResult = { answer: string; source: "db" | "agent" | "fallback"; qaId: number | null };

const NO_ANSWER = "Точно не скажу, лучше уточнить у администратора. Позвоните нам или оставьте сообщение внизу страницы.";

async function buildSystemPrompt(): Promise<string> {
  const [c, menu] = await Promise.all([db().getContent(), db().getMenu()]);
  const menuText = menu.map((cat) => `${cat.name}: ${cat.items.map((i) => `${i.name} — ${formatUzs(i.priceUzs)}`).join("; ")}`).join("\n");
  return [
    `Ты ассистент кофейни «${c.name}» в Ташкенте. Отвечай кратко (до 3 предложений), дружелюбно и по делу, на языке вопроса (русский или узбекский).`,
    "Используй только факты ниже. Цены называй только в сумах. Ничего не выдумывай: если фактов нет, ответь одним словом UNKNOWN.",
    "Если вопрос не про кофейню, ответь одним словом OFFTOPIC.",
    `Адрес: ${c.address}`,
    `Часы: ${c.hours.days}, ${c.hours.from}–${c.hours.to}`,
    `Телефоны: ${c.phones.map(formatPhone).join(", ")}`,
    `Меню:\n${menuText}`,
  ].join("\n");
}

/** Q&A из админки → иначе агент (LLM) → ответ записывается в базу как новая пара. */
export async function answerQuestion(message: string, sessionId: string): Promise<AssistantResult> {
  const store = db();
  await store.addMessage({ sessionId, role: "user", text: message });
  const norm = normalizeQuestion(message);

  const hit = bestMatch(norm, await store.listQa());
  let result: AssistantResult;
  if (hit) {
    await store.hitQa(hit.item.id);
    result = { answer: hit.item.answer, source: "db", qaId: hit.item.id };
  } else {
    try {
      const raw = await askLLM(await buildSystemPrompt(), message);
      const token = raw.trim().toUpperCase();
      if (token === "UNKNOWN" || token === "OFFTOPIC") {
        result = {
          answer: token === "OFFTOPIC" ? "Я отвечаю только на вопросы о кофейне: меню, часы, адрес. Спросите о них." : NO_ANSWER,
          source: "fallback",
          qaId: null,
        };
      } else {
        const saved = await store.saveQa({ question: message.trim(), answer: raw.trim(), source: "agent" });
        result = { answer: raw.trim(), source: "agent", qaId: saved.id };
      }
    } catch {
      result = { answer: NO_ANSWER, source: "fallback", qaId: null };
    }
  }
  await store.addMessage({ sessionId, role: "assistant", text: result.answer, qaId: result.qaId });
  return result;
}
