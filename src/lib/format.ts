/** Цена в сумах: 28000 -> "28 000 сум" (неразрывные пробелы). */
export function formatUzs(amount: number): string {
  const n = Math.round(Number(amount) || 0);
  const grouped = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  return `${n < 0 ? "-" : ""}${grouped}\u00A0сум`;
}

/** Оставляет только цифры, приводит к виду 998XXXXXXXXX (максимум 12 цифр). */
export function normalizePhone(input: string): string {
  let d = (input || "").replace(/\D/g, "");
  if (d.length === 9) d = "998" + d;
  return d.slice(0, 12);
}

/** 998901234567 -> "+998 90 123 45 67". Неполные номера форматируются по мере ввода. */
export function formatPhone(input: string): string {
  const d = normalizePhone(input.startsWith("+") || input.length > 9 ? input : "998" + input);
  const parts = [d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)].filter(Boolean);
  return parts.length ? "+" + parts.join(" ") : "";
}

export function isValidUzPhone(input: string): boolean {
  return /^998\d{9}$/.test(normalizePhone(input));
}
