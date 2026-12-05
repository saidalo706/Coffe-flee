import { defaultContent, defaultMenu } from "@/lib/content";
import { formatPhone, formatUzs } from "@/lib/format";

const c = defaultContent;
export const seedQa: { question: string; answer: string }[] = [
  {
    question: "Во сколько вы открыты? Какой режим работы?",
    answer: `Мы работаем ${c.hours.days.toLowerCase()} с ${c.hours.from} до ${c.hours.to}.`,
  },
  { question: "Где вы находитесь? Какой у вас адрес?", answer: `${c.address}. Вход со двора, синяя дверь рядом с чайханой.` },
  { question: "Какой у вас номер телефона?", answer: `Звоните: ${c.phones.map(formatPhone).join(" или ")}.` },
  { question: "Есть ли овсяное или миндальное молоко?", answer: `Да. Замена молока на овсяное или миндальное стоит ${formatUzs(4000)}.` },
];
export { defaultContent, defaultMenu };
