/* What the rest of the server shares: the database tables, checks on what is typed, and limits on tries.
   Customers have no accounts. They are contacts that the admin saves. */
import { createHash, randomBytes } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS customers (
    id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email         text NOT NULL UNIQUE,
    name          text NOT NULL,
    company       text NOT NULL DEFAULT '',
    password_hash text,
    created_at    timestamptz NOT NULL DEFAULT now()
  );
  ALTER TABLE customers ADD COLUMN IF NOT EXISTS phone text NOT NULL DEFAULT '';
  -- Only customers saved by the first versions have a password. It is kept as it was and never used.
  ALTER TABLE customers ALTER COLUMN password_hash DROP NOT NULL;
  CREATE TABLE IF NOT EXISTS attempts (key text NOT NULL, at timestamptz NOT NULL DEFAULT now());
  CREATE INDEX IF NOT EXISTS attempts_key ON attempts (key, at);
`;

/* Makes the tables. Data from earlier versions stays. Customers that were still waiting
   for a password link need nothing more, so they join the list. */
export async function openDatabase(db: PGlite): Promise<void> {
  await db.exec(SCHEMA);
  if ((await db.query("SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'invites'")).rows.length)
    await db.query("INSERT INTO customers (email, name, phone, created_at) SELECT email, name, phone, created_at FROM invites ON CONFLICT (email) DO NOTHING");
}

export class Refused extends Error {
  code: string; status: number;
  constructor(code: string, status = 400) { super(code); this.code = code; this.status = status; }
}

export const newToken = () => randomBytes(32).toString("base64url");
/* Only the hash of a link or session is stored, so a copy of the database can't be used to sign in. */
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export function text(v: unknown, max: number, needed = true): string {
  const s = typeof v === "string" ? v.trim() : "";
  if (s.length > max || (needed && !s)) throw new Refused("x.err");
  return s;
}
/* One line of plain text: no line breaks or hidden characters. */
export function line(v: unknown, max: number): string {
  const s = text(v, max);
  if (/\p{C}/u.test(s)) throw new Refused("x.err");
  return s;
}
export function emailOf(v: unknown): string {
  const s = line(v, 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(s)) throw new Refused("v.email");
  return s;
}

/* Checks and counts in one step, so tries sent at the same moment can't slip past.
   With a hosted PostgreSQL and many connections, add an advisory lock on the key. */
export const limiter = (db: PGlite) => async (key: string, most: number, minutes: number): Promise<void> => {
  await db.query("DELETE FROM attempts WHERE at < now() - interval '1 day'");
  const r = await db.query(
    `INSERT INTO attempts (key) SELECT $1::text
     WHERE (SELECT count(*) FROM attempts WHERE key = $1::text AND at > now() - make_interval(mins => $2)) < $3 RETURNING 1`, [key, minutes, most]);
  if (!r.rows.length) throw new Refused("x.many", 429);
};
