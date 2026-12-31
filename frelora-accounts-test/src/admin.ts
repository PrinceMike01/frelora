/* The admin side: one admin, the only person who signs in, plus the customer list and the change record.
   There is no code here for shipments, codes, statuses or messages to customers. */
import type { PGlite } from "@electric-sql/pglite";
import { emailOf, hashToken, limiter, line, newToken, Refused, text } from "./accounts.ts";
import { hashPassword, passwordIsCommon, passwordIsGood, passwordMatches } from "./passwords.ts";

const SCHEMA = `
  -- id can only be 1, so there is never a second admin in this test.
  CREATE TABLE IF NOT EXISTS admins (
    id            int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    email         text NOT NULL,
    name          text NOT NULL,
    password_hash text NOT NULL
  );
  CREATE TABLE IF NOT EXISTS admin_sessions (
    token_hash text PRIMARY KEY,
    expires_at timestamptz NOT NULL
  );
  CREATE TABLE IF NOT EXISTS admin_changes (
    id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    at       timestamptz NOT NULL DEFAULT now(),
    made_by  text NOT NULL,
    action   text NOT NULL,
    customer text NOT NULL DEFAULT ''
  );
  -- The database itself refuses to change or delete a line of the record.
  CREATE OR REPLACE FUNCTION keep_record() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'the change record is kept as it is'; END $$;
  CREATE OR REPLACE TRIGGER keep_record BEFORE UPDATE OR DELETE OR TRUNCATE ON admin_changes FOR EACH STATEMENT EXECUTE FUNCTION keep_record();
`;

export const ADMIN_HOURS = 8;
const LIST = 500;

export type AdminUser = { email: string; name: string };
type Db = Pick<PGlite, "query">;

function phoneOf(v: unknown): string {
  const s = line(v, 40);
  if (!/^\+?[\d\s().-]+$/.test(s) || !/^\d{7,15}$/.test(s.replace(/\D/g, ""))) throw new Refused("x.phone");
  return s;
}

export async function openAdmin(db: PGlite) {
  await db.exec(SCHEMA);
  const limit = limiter(db), nobody = await hashPassword(newToken());
  let setUpHash = "", replace = false;

  const record = (to: Db, by: string, action: string, customer = "") =>
    to.query("INSERT INTO admin_changes (made_by, action, customer) VALUES ($1, $2, $3)", [by, action, customer]);

  /* One session at a time: signing in closes any older one, for example on another browser. */
  async function startSession(to: Db): Promise<string> {
    const token = newToken();
    await to.query("DELETE FROM admin_sessions");
    await to.query("INSERT INTO admin_sessions VALUES ($1, now() + make_interval(hours => $2))", [hashToken(token), ADMIN_HOURS]);
    return token;
  }

  /* Refusals go in the change record too, at most one of each kind in 15 minutes so that nobody can fill it up. */
  async function recordRefusal(action: string): Promise<void> {
    if (await limit("record:" + action, 1, 15).then(() => true, () => false)) await record(db, "Someone not signed in", action);
  }

  return {
    recordRefusal,

    /* The key for the set up link: only while there is no admin, or when a new password was asked for on this computer. */
    async setUpKey(newPassword: boolean): Promise<string> {
      const has = (await db.query("SELECT 1 FROM admins")).rows.length > 0;
      if (has && !newPassword) return "";
      const key = newToken();
      setUpHash = hashToken(key); replace = has;
      return key;
    },

    async setUp(b: Record<string, unknown>, ip: string): Promise<string> {
      await limit("setup:" + ip, 20, 15);
      const key = hashToken(text(b.token, 100));
      if (!setUpHash || key !== setUpHash) throw new Refused("x.link");
      const name = line(b.name, 120), email = emailOf(b.email);
      if (typeof b.password !== "string" || b.password.length < 12 || !passwordIsGood(b.password)) throw new Refused("v.pass");
      const old = (await db.query<{ password_hash: string }>("SELECT password_hash FROM admins")).rows[0];
      if (passwordIsCommon(b.password, [name, email]) || (old && await passwordMatches(b.password, old.password_hash))) throw new Refused("v.common");
      if (key !== setUpHash) throw new Refused("x.link"); /* used in the meantime */
      setUpHash = ""; /* used up before the slow part, so the link can't be used twice at once */
      const hash = await hashPassword(b.password);
      return db.transaction(async (tx) => {
        await tx.query("DELETE FROM admins"); await tx.query("DELETE FROM admin_sessions");
        await tx.query("INSERT INTO admins (email, name, password_hash) VALUES ($1, $2, $3)", [email, name, hash]);
        await tx.query("DELETE FROM attempts WHERE key LIKE 'admin:%'");
        await record(tx, name, replace ? "Admin set up again with a new password" : "Admin account created");
        return startSession(tx);
      });
    },

    async signIn(b: Record<string, unknown>, ip: string): Promise<string> {
      const email = emailOf(b.email), password = typeof b.password === "string" ? b.password.slice(0, 129) : "";
      /* 5 tries for each address, and 10 for the account whatever the address */
      try { await limit("admin:" + ip, 5, 15); await limit("admin:account", 10, 15); }
      catch (e) { await recordRefusal("Admin sign in paused for 15 minutes after too many tries"); throw e; }
      const a = (await db.query<AdminUser & { password_hash: string }>("SELECT * FROM admins WHERE email = $1", [email])).rows[0];
      const ok = await passwordMatches(password, a ? a.password_hash : nobody);
      if (!a || !ok) { await record(db, "Someone not signed in", "Admin sign in refused"); throw new Refused("x.bad", 401); }
      await db.query("DELETE FROM attempts WHERE key = ANY($1)", [["admin:" + ip, "admin:account"]]);
      await record(db, a.name, "Signed in");
      return startSession(db);
    },

    async signOut(me: AdminUser, session: string): Promise<void> {
      await db.query("DELETE FROM admin_sessions WHERE token_hash = $1", [hashToken(session)]);
      await record(db, me.name, "Signed out");
    },

    /* Who is signed in. Every admin address asks this first. */
    async who(session: string): Promise<AdminUser | null> {
      if (!session) return null;
      return (await db.query<AdminUser>(
        "SELECT a.email, a.name FROM admin_sessions s CROSS JOIN admins a WHERE s.token_hash = $1 AND s.expires_at > now()", [hashToken(session)])).rows[0] ?? null;
    },

    async customers() {
      return { customers: (await db.query(`SELECT id, name, email, phone, created_at AS added FROM customers ORDER BY created_at DESC, id DESC LIMIT ${LIST}`)).rows };
    },

    async customer(me: AdminUser, id: number) {
      const c = (await db.query<{ email: string }>(
        `SELECT id, name, email, phone, created_at AS added FROM customers WHERE id = $1`, [id])).rows[0];
      if (!c) throw new Refused("x.none", 404);
      await record(db, me.name, "Opened the customer page", c.email);
      return c;
    },

    async addCustomer(me: AdminUser, b: Record<string, unknown>): Promise<void> {
      const name = line(b.name, 120), email = emailOf(b.email), phone = phoneOf(b.phone);
      await db.transaction(async (tx) => {
        const made = await tx.query("INSERT INTO customers (email, name, phone) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING id", [email, name, phone]);
        if (!made.rows.length) throw new Refused("x.exists", 409);
        await record(tx, me.name, "Customer added", email);
      });
    },

    async changes() {
      return { changes: (await db.query(`SELECT id, at, made_by AS "by", action, customer FROM admin_changes ORDER BY id DESC LIMIT ${LIST}`)).rows };
    },
  };
}
export type Admin = Awaited<ReturnType<typeof openAdmin>>;
