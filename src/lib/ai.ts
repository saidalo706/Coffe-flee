type Provider = "gemini" | "groq";

async function callGemini(system: string, user: string): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY не задан");
  const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 400 },
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}`);
  const j = await res.json();
  const text = j?.candidates?.[0]?.content?.parts
    ?.map((p: { text?: string }) => p.text ?? "")
    .join("")
    .trim();
  if (!text) throw new Error("Gemini: пустой ответ");
  return text;
}

async function callGroq(system: string, user: string): Promise<string> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY не задан");
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      temperature: 0.3,
      max_tokens: 1200,
      reasoning_effort: "low",
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Groq ${res.status}`);
  const j = await res.json();
  const text = j?.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("Groq: пустой ответ");
  return text;
}

/** Основной провайдер из AI_PROVIDER, при ошибке — второй. */
export async function askLLM(system: string, user: string): Promise<string> {
  if (process.env.AI_MOCK === "1") return `Тестовый ответ агента на вопрос: ${user}`;
  const first: Provider = process.env.AI_PROVIDER === "groq" ? "groq" : "gemini";
  const order: Provider[] = first === "gemini" ? ["gemini", "groq"] : ["groq", "gemini"];
  let lastErr: unknown;
  for (const p of order) {
    try {
      return await (p === "gemini" ? callGemini(system, user) : callGroq(system, user));
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("LLM недоступен");
}
