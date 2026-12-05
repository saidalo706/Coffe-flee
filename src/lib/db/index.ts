import { fileStore } from "./file";
import { neonStore } from "./neon";
import type { Store } from "./types";

/** Neon, если задан DATABASE_URL; иначе локальный JSON-файл (только для разработки и тестов). */
export function db(): Store {
  return process.env.DATABASE_URL ? neonStore : fileStore;
}
export type * from "./types";
