import crypto from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "od_admin";
const secret = () => process.env.SESSION_SECRET || "dev-only-secret";
const sign = (v: string) => crypto.createHmac("sha256", secret()).update(v).digest("hex");

export function makeToken(days = 7): string {
  const exp = String(Date.now() + days * 86400_000);
  return `${exp}.${sign(exp)}`;
}
export function checkToken(t: string | undefined): boolean {
  if (!t) return false;
  const [exp, sig] = t.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const a = Buffer.from(sig),
    b = Buffer.from(sign(exp));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
export function passwordOk(p: string): boolean {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || !p) return false;
  const a = crypto.createHash("sha256").update(p).digest(),
    b = crypto.createHash("sha256").update(real).digest();
  return crypto.timingSafeEqual(a, b);
}
export async function isAdmin(): Promise<boolean> {
  return checkToken((await cookies()).get(COOKIE)?.value);
}
