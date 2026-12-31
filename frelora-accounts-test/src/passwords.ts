/* Passwords: the rules, and the salted hash that is stored instead of the password. */
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

/* The admin also needs 12 characters or more, see setUp in admin.ts. */
export function passwordIsGood(p: string): boolean {
  return p.length >= 8 && p.length <= 128 && /\p{Lu}/u.test(p) && /\p{Ll}/u.test(p) && /[^\p{L}\p{N}\s]/u.test(p);
}

/* Refuses a password that is mostly well-known words, the site's name or the person's own details,
   for example "Password!2026" or "Frelora-Admin1". @ 0 1 3 $ count as the letters they stand for. */
const COMMON = ["password", "passwort", "motdepasse", "contrasena", "welcome", "letmein", "qwerty", "azerty", "asdfgh", "zxcvbn", "iloveyou", "monkey", "dragon", "football", "baseball", "sunshine", "princess", "superman", "batman", "master", "login", "admin", "administrator", "user", "test", "changeme", "secret", "hello", "summer", "winter", "spring", "autumn", "abcdef", "frelora", "logistics", "freight", "courier", "cargo"];
export function passwordIsCommon(p: string, own: string[] = []): boolean {
  const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[@013$5]/g, (c) => ({ "@": "a", "0": "o", "1": "i", "3": "e", "$": "s", "5": "s" })[c]!).replace(/[^\p{L}]/gu, "");
  const words = [...COMMON, ...own.flatMap((s) => s.split(/[^\p{L}\p{N}]+/u))].map(plain).filter((w) => w.length > 3).sort((a, b) => b.length - a.length);
  let left = plain(p);
  for (const w of words) left = left.replaceAll(w, "");
  return new Set(left).size < 5;
}

/* scrypt settings from the OWASP password storage guide: 128 MB of memory for each try. */
const N = 2 ** 17, R = 8, P = 1, KEY = 32;

/* One hash at a time, so many sign ins at once can't use up the memory. */
let queue: Promise<unknown> = Promise.resolve();
function derive(password: string, salt: Buffer, n: number, r: number, p: number): Promise<Buffer> {
  const job = queue.then(() => new Promise<Buffer>((ok, fail) => {
    scrypt(password.normalize("NFC"), salt, KEY, { N: n, r, p, maxmem: 256 * n * r }, (e, key) => (e ? fail(e) : ok(key)));
  }));
  queue = job.catch(() => undefined);
  return job;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, N, R, P);
  return ["scrypt", N, R, P, salt.toString("base64"), key.toString("base64")].join("$");
}

export async function passwordMatches(password: string, stored: string): Promise<boolean> {
  const [kind, n, r, p, salt, key] = stored.split("$");
  if (kind !== "scrypt" || !salt || !key) return false;
  const want = Buffer.from(key, "base64");
  const got = await derive(password, Buffer.from(salt, "base64"), Number(n), Number(r), Number(p));
  return want.length === got.length && timingSafeEqual(want, got);
}
