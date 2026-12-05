import { createHash, timingSafeEqual } from "node:crypto";

export const ADMIN_ID = "admin-user-v2";
export function adminEnabled(secret: string | undefined): boolean {
  return typeof secret === "string" && secret.length >= 16 && secret.length <= 256 && secret.trim().length >= 16;
}
export function validAdmin(username: string, password: string, secret: string | undefined): boolean {
  if (username !== "admin" || !adminEnabled(secret) || typeof password !== "string" || password.length > 256) return false;
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(password), hash(secret!));
}
