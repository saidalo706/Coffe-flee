/** Нормализация вопроса: нижний регистр, ё→е, без пунктуации, схлопнутые пробелы. */
export function normalizeQuestion(q: string): string {
  return q
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function trigrams(s: string): Map<string, number> {
  const padded = `  ${s} `;
  const m = new Map<string, number>();
  for (let i = 0; i < padded.length - 2; i++) {
    const t = padded.slice(i, i + 3);
    m.set(t, (m.get(t) ?? 0) + 1);
  }
  return m;
}

/** Коэффициент Дайса по триграммам, 0..1. */
export function similarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const ta = trigrams(a),
    tb = trigrams(b);
  let inter = 0,
    sa = 0,
    sb = 0;
  for (const v of ta.values()) sa += v;
  for (const v of tb.values()) sb += v;
  for (const [k, v] of ta) inter += Math.min(v, tb.get(k) ?? 0);
  return (2 * inter) / (sa + sb);
}

export const MATCH_THRESHOLD = 0.55;

export function bestMatch<T extends { questionNorm: string }>(norm: string, items: T[]): { item: T; score: number } | null {
  let best: { item: T; score: number } | null = null;
  for (const item of items) {
    const score = similarity(norm, item.questionNorm);
    if (!best || score > best.score) best = { item, score };
  }
  return best && best.score >= MATCH_THRESHOLD ? best : null;
}
