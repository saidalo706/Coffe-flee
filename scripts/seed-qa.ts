// Добавляет в Neon недостающие стартовые пары (по тексту вопроса) и ключевые слова к уже существующим стартовым.
// Ответы, которые вы правили в админке, не перезаписываются. Запуск: npm run db:seed-qa
import { neon } from "@neondatabase/serverless";
import { normalizeQuestion } from "../src/lib/db/match";
import { seedQa } from "../src/lib/db/seed";

const sql = neon(process.env.DATABASE_URL!);

async function main() {
  let added = 0,
    tagged = 0;
  for (const s of seedQa) {
    const norm = normalizeQuestion(s.question);
    const ex = await sql.query("SELECT id, keywords FROM qa WHERE question_norm = $1", [norm]);
    if (!ex.length) {
      await sql.query("INSERT INTO qa(question,question_norm,answer,keywords,source) VALUES ($1,$2,$3,$4,'admin')", [
        s.question,
        norm,
        s.answer,
        s.keywords,
      ]);
      added++;
    } else if (!(ex[0].keywords as string[]).length) {
      await sql.query("UPDATE qa SET keywords=$2 WHERE id=$1", [ex[0].id, s.keywords]);
      tagged++;
    }
  }
  console.log(`добавлено пар: ${added}, ключевые слова добавлены: ${tagged}`);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
