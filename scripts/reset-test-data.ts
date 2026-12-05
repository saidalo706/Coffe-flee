// Удаляет ответы агента и историю чата (тестовые данные). Запуск: npm run db:clean
import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL!);
(async () => {
  await sql.query("DELETE FROM chat_messages");
  await sql.query("DELETE FROM qa WHERE source = 'agent'");
  await sql.query("UPDATE qa SET hits = 0");
  console.log("cleaned");
})();
