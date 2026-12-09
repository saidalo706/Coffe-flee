import { askLLM } from "./ai";
import { db } from "./db";
import { bestMatch, matchQa, normalizeQuestion } from "./db/match";
import { formatPhone, formatUzs } from "./format";
import { answerFromMenu } from "./menu-answer";
import { smallTalk } from "./smalltalk";

export type AssistantResult = { answer: string; source: "db" | "menu" | "chat" | "agent" | "fallback"; qaId: number | null };

async function buildSystemPrompt(): Promise<string> {
  const [c, menu] = await Promise.all([db().getContent(), db().getMenu()]);
  const menuText = menu
    .map((cat) => `${cat.name}: ${cat.items.map((i) => `${i.name} — ${formatUzs(i.priceUzs)} (${i.description})`).join("; ")}`)
    .join("\n");
  return [
    `Ты ассистент кофейни «${c.name}» в Ташкенте. Отвечай по существу, дружелюбно и конкретно на языке вопроса (русский или узбекский), 2–5 предложений.`,
    "Вопросы о нашем меню, ценах, часах и адресе: используй только факты ниже, цены называй только в сумах.",
    "Вопросы о кофе, чае, выпечке, подборе напитка, заваривании, сочетаниях и другие полезные вопросы: дай толковый практичный ответ с конкретикой, без воды и общих фраз.",
    "Если вопрос про факт кофейни, которого нет в данных ниже (доставка, парковка, Wi-Fi, бронь и т. п.), честно скажи, что точно не знаешь, и предложи позвонить. Не выдумывай.",
    "Если совсем нечего ответить, ответь одним словом UNKNOWN.",
    `Адрес: ${c.address}`,
    `Часы: ${c.hours.days}, ${c.hours.from}–${c.hours.to}`,
    `Телефоны: ${c.phones.map(formatPhone).join(", ")}`,
    `Меню:\n${menuText}`,
  ].join("\n");
}

/** Ответ, когда модель недоступна или не знает: полезные факты вместо отписки. */
async function fallbackAnswer(): Promise<string> {
  const c = await db().getContent();
  return [
    "Точного ответа у меня сейчас нет, но подскажу, что знаю наверняка.",
    `Мы работаем ${c.hours.days.toLowerCase()} с ${c.hours.from} до ${c.hours.to}. Адрес: ${c.address}.`,
    `Телефон: ${c.phones.map(formatPhone).join(", ")}. Про меню и цены спросите, например: «сколько стоит капучино» или «что из выпечки».`,
  ].join("\n");
}

/**
 * Порядок ответа: Q&A из админки (вопрос и ключевые слова) → обычные реплики → меню (продукты, цены из базы) → прежние ответы агента → LLM.
 * Новый ответ агента сохраняется в базу как пара вопрос-ответ.
 */
export async function answerQuestion(message: string, sessionId: string): Promise<AssistantResult> {
  const store = db();
  await store.addMessage({ sessionId, role: "user", text: message });
  const norm = normalizeQuestion(message);
  const qa = await store.listQa();

  let result: AssistantResult | null = null;

  const adminHit = matchQa(
    norm,
    qa.filter((q) => q.source === "admin"),
  );
  if (adminHit) {
    await store.hitQa(adminHit.item.id);
    result = { answer: adminHit.item.answer, source: "db", qaId: adminHit.item.id };
  }

  if (!result) {
    const talk = smallTalk(message, (await store.getContent()).name);
    if (talk) result = { answer: talk, source: "chat", qaId: null };
  }

  if (!result) {
    const fromMenu = answerFromMenu(message, await store.getMenu());
    if (fromMenu) result = { answer: fromMenu, source: "menu", qaId: null };
  }

  if (!result) {
    const agentHit = bestMatch(
      norm,
      qa.filter((q) => q.source === "agent"),
    );
    if (agentHit) {
      await store.hitQa(agentHit.item.id);
      result = { answer: agentHit.item.answer, source: "db", qaId: agentHit.item.id };
    }
  }

  if (!result) {
    try {
      const raw = (await askLLM(await buildSystemPrompt(), message)).trim();
      if (raw.toUpperCase() === "UNKNOWN") {
        result = { answer: await fallbackAnswer(), source: "fallback", qaId: null };
      } else {
        const saved = await store.saveQa({ question: message.trim(), answer: raw, source: "agent" });
        result = { answer: raw, source: "agent", qaId: saved.id };
      }
    } catch {
      result = { answer: await fallbackAnswer(), source: "fallback", qaId: null };
    }
  }

  await store.addMessage({ sessionId, role: "assistant", text: result.answer, qaId: result.qaId });
  return result;
}
