import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL не задан. Получите строку: npx neonctl connection-string");
  process.exit(1);
}
const sql = neon(url);
const dir = path.join(process.cwd(), "db", "migrations");

async function main() {
  await sql.query("CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
  const done = new Set((await sql.query("SELECT name FROM schema_migrations")).map((r) => r.name as string));
  for (const f of fs
    .readdirSync(dir)
    .filter((x) => x.endsWith(".sql"))
    .sort()) {
    if (done.has(f)) continue;
    const statements = fs
      .readFileSync(path.join(dir, f), "utf8")
      .split(/;\s*\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const s of statements) await sql.query(s);
    await sql.query("INSERT INTO schema_migrations(name) VALUES ($1) ON CONFLICT DO NOTHING", [f]);
    console.log("applied", f);
  }
  console.log("migrations ok");
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
