/* The site itself: customers have no accounts, and data saved by earlier versions stays. */
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { openAdmin } from "../src/admin.ts";
import { openDatabase } from "../src/accounts.ts";

const PORT = 4399, DATA = mkdtempSync(join(tmpdir(), "frelora-"));
let proc: ChildProcess;
function call(method: string, path: string, headers: Record<string, string> = {}): Promise<{ status: number; body: string }> {
  return new Promise((ok, fail) => {
    const r = request({ host: "127.0.0.1", port: PORT, method, path, headers: { Host: "localhost:" + PORT, ...(method === "POST" ? { Origin: "http://localhost:" + PORT, "Content-Type": "application/json" } : {}), ...headers } }, (res) => {
      let body = ""; res.on("data", (d) => { body += d; }); res.on("end", () => ok({ status: res.statusCode!, body }));
    });
    r.on("error", fail); r.end(method === "POST" ? "{}" : undefined);
  });
}
after(() => { proc?.kill(); });

test("customers saved by earlier versions stay, and waiting ones join the list", async () => {
  const db = new PGlite();
  await db.exec(`CREATE TABLE customers (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, email text NOT NULL UNIQUE, name text NOT NULL, company text NOT NULL DEFAULT '', password_hash text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
    INSERT INTO customers (email, name, password_hash) VALUES ('old@example.com', 'Old', 'kept');
    CREATE TABLE invites (id bigint, email text, name text, phone text, created_at timestamptz DEFAULT now());
    INSERT INTO invites VALUES (1, 'wait@example.com', 'Wait', '+1 212 555 0100'), (2, 'old@example.com', 'Other', '1');`);
  await openDatabase(db); await openDatabase(db);
  const list = (await (await openAdmin(db)).customers()).customers as { email: string; name: string }[];
  assert.deepEqual(list.map((c) => [c.email, c.name]).sort(), [["old@example.com", "Old"], ["wait@example.com", "Wait"]]);
  assert.equal((await db.query<{ password_hash: string }>("SELECT password_hash FROM customers WHERE email = 'old@example.com'")).rows[0]!.password_hash, "kept");
});

test("no customer account can be made or opened, and private files stay private", async () => {
  proc = spawn(process.execPath, ["src/server.ts"], { env: { ...process.env, PORT: String(PORT), DATA_DIR: DATA } });
  for (let i = 0; i < 100; i++) { try { if ((await call("GET", "/tracking.html")).status === 200) break; } catch {} await new Promise((r) => setTimeout(r, 200)); }
  for (const p of ["signup", "signin", "confirm", "reset", "reset-request", "signout", "me", "test-inbox"]) {
    assert.equal((await call("POST", "/api/" + p)).status, 404, p); assert.equal((await call("GET", "/api/" + p)).status, 404, p);
  }
  const page = (await call("GET", "/tracking.html")).body;
  assert.match(page, /shipForm/); assert.doesNotMatch(page, /password|sign ?in/i);
  for (const p of ["signin", "signup", "reset-password", "new-password", "my-shipments", "track-shipment", "welcome", "test-inbox"]) assert.match((await call("GET", `/${p}.html`)).body, /location\.replace\("tracking\.html"/, p);
  assert.equal((await call("GET", "/index.html", { Host: "evil.example" })).status, 403);
  for (const p of ["/../package.json", "/%2e%2e/src/server.ts", "/..%2fpackage.json", "/data/PG_VERSION", "/assets/js/../../../src/server.ts"]) assert.equal((await call("GET", p)).status, 404, p);
});
