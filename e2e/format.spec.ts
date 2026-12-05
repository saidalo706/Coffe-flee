import { expect, test } from "@playwright/test";
import { formatPhone, formatUzs, isValidUzPhone, normalizePhone } from "../src/lib/format";
import { bestMatch, normalizeQuestion } from "../src/lib/db/match";

test("цены в сумах с неразрывными пробелами", () => {
  expect(formatUzs(28000)).toBe("28\u00A0000\u00A0сум");
  expect(formatUzs(1250000)).toBe("1\u00A0250\u00A0000\u00A0сум");
  expect(formatUzs(0)).toBe("0\u00A0сум");
});

test("узбекские номера телефонов", () => {
  expect(formatPhone("998901234567")).toBe("+998 90 123 45 67");
  expect(formatPhone("+998 90 123")).toBe("+998 90 123");
  expect(normalizePhone("90 123 45 67")).toBe("998901234567");
  expect(isValidUzPhone("+998 71 200 12 34")).toBe(true);
  expect(isValidUzPhone("+7 900 123 45 67")).toBe(false);
});

test("поиск похожего вопроса", () => {
  const items = [{ questionNorm: normalizeQuestion("Во сколько вы открыты? Какой режим работы?") }];
  expect(bestMatch(normalizeQuestion("Во сколько вы открыты?"), items)).not.toBeNull();
  expect(bestMatch(normalizeQuestion("Есть ли у вас парковка"), items)).toBeNull();
});
