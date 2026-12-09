// Добавляет в Neon новые разделы и позиции из defaultMenu. Существующие (по названию) не трогает, цены не меняет.
// Запуск: npm run db:seed-menu
import { neon } from "@neondatabase/serverless";
import { defaultMenu } from "../src/lib/content";

const sql = neon(process.env.DATABASE_URL!);

async function main() {
  let addedCats = 0,
    addedItems = 0;
  for (const [ci, cat] of defaultMenu.entries()) {
    let row = (await sql.query("SELECT id FROM menu_categories WHERE name = $1", [cat.name]))[0];
    if (!row) {
      row = (await sql.query("INSERT INTO menu_categories(name, sort) VALUES ($1,$2) RETURNING id", [cat.name, ci]))[0];
      addedCats++;
    }
    for (const [ii, it] of cat.items.entries()) {
      const ex = await sql.query("SELECT 1 FROM menu_items WHERE category_id = $1 AND name = $2", [row.id, it.name]);
      if (ex.length) continue;
      await sql.query("INSERT INTO menu_items(category_id,name,description,price_uzs,popular,sort) VALUES ($1,$2,$3,$4,$5,$6)", [
        row.id,
        it.name,
        it.description,
        it.priceUzs,
        !!it.popular,
        ii,
      ]);
      addedItems++;
    }
  }
  console.log(`добавлено разделов: ${addedCats}, позиций: ${addedItems}`);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
