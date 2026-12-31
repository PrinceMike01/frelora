import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PORT = 4398, SITE = "http://localhost:" + PORT, DATA = mkdtempSync(join(tmpdir(), "frelora-admin-"));
const ADMIN = "Harbour!van-22";
let proc: ChildProcess, output = "";
type Reply = { status: number; body: any; headers: Record<string, string | string[] | undefined> };
function call(method: string, path: string, data?: unknown, headers: Record<string, string> = {}, localAddress = "127.0.0.1"): Promise<Reply> {
  return new Promise((ok, fail) => {
    const r = request({ host: "127.0.0.1", port: PORT, localAddress, method, path, headers: { Host: "localhost:" + PORT, ...(data !== undefined ? { Origin: SITE, "Content-Type": "application/json" } : {}), ...headers } }, (res) => {
      let body = ""; res.on("data", (d) => { body += d; });
      res.on("end", () => { let v: unknown = body; try { v = JSON.parse(body); } catch {} ok({ status: res.statusCode!, body: v, headers: res.headers }); });
    });
    r.on("error", fail); r.end(data === undefined ? undefined : JSON.stringify(data));
  });
}
async function start(env = {}) {
  output = ""; proc = spawn(process.execPath, ["src/server.ts"], { env: { ...process.env, PORT: String(PORT), DATA_DIR: DATA, ...env } });
  proc.stdout!.on("data", (d) => { output += d; }); proc.stderr!.on("data", (d) => { output += d; });
  for (let i = 0; i < 100; i++) { if (output.includes("To stop it")) return; await new Promise((r) => setTimeout(r, 200)); }
  throw new Error("did not start: " + output);
}
async function stop() { proc.kill("SIGTERM"); await new Promise((r) => proc.once("exit", r)); }
const setUpKey = () => /#setup\.(\S+)/.exec(output)?.[1] ?? "";
const cookieOf = (r: Reply) => String(r.headers["set-cookie"]).split(";")[0]!;
const guest = { name: "Ada Guest", email: "Ada@Example.com", phone: "+1 212 555 0100" };
let Admin = "";
before(() => start()); after(() => { proc?.kill(); });

test("the admin is made only with the link from the START window, once", async () => {
  const b = { name: "Test Admin", email: "admin@example.com", password: ADMIN };
  assert.ok(setUpKey());
  assert.equal((await call("POST", "/api/admin/setup", { ...b, token: "guess" })).status, 400);
  assert.equal((await call("POST", "/api/admin/setup", b)).status, 400);
  for (const password of ["Short!pass", "harbour!van-22", "HarbourVan22xx"]) assert.equal((await call("POST", "/api/admin/setup", { ...b, password, token: setUpKey() })).body.error, "v.pass");
  for (const password of ["Password!2026", "P@ssw0rd!P@ssw0rd!", "Frelora-Admin1", "Test-Admin-2026!"]) assert.equal((await call("POST", "/api/admin/setup", { ...b, password, token: setUpKey() })).body.error, "v.common", password);
  const both = await Promise.all([1, 2].map(() => call("POST", "/api/admin/setup", { ...b, token: setUpKey() })));
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 400]);
  const made = both.find((r) => r.status === 200)!; Admin = cookieOf(made);
  for (const part of ["__Host-", "HttpOnly", "Secure", "SameSite=Strict"]) assert.ok(String(made.headers["set-cookie"]).includes(part), part);
  assert.equal((await call("GET", "/api/admin/me", undefined, { Cookie: Admin })).body.email, "admin@example.com");
});

test("visitors are refused everywhere in the admin", async () => {
  for (const Cookie of ["", "__Host-frelora-admin=x", "role=admin; __Host-frelora-admin=' OR 1=1 --"]) {
    for (const p of ["me", "customers", "customers/1", "changes", "nothing"]) assert.equal((await call("GET", "/api/admin/" + p, undefined, { Cookie })).status, 401, p + Cookie);
    for (const p of ["customers", "signout", "shipments"]) assert.equal((await call("POST", "/api/admin/" + p, guest, { Cookie })).status, 401, p + Cookie);
  }
  assert.equal((await call("POST", "/api/admin/signin", { email: "admin@example.com", password: "Wrong$pass" })).status, 401);
});

test("add a customer: only contact details are saved", async () => {
  const post = (data: unknown, more = {}) => call("POST", "/api/admin/customers", data, { Cookie: Admin, ...more });
  assert.equal((await post({ ...guest, email: "no" })).body.error, "v.email");
  assert.equal((await post({ ...guest, phone: "12" })).body.error, "x.phone");
  assert.equal((await post({ ...guest, name: "A\nhttps://evil.example" })).status, 400);
  assert.equal((await post({ ...guest, email: "a\u0000da@example.com" })).status, 400);
  assert.equal((await post(guest, { Origin: "https://evil.example" })).status, 403);
  const both = await Promise.all([1, 2].map(() => post({ ...guest, password: "Staff$chosen1" })));
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 409]);
  await post({ ...guest, email: "c@example.com" });
  const list = (await call("GET", "/api/admin/customers", undefined, { Cookie: Admin })).body.customers;
  assert.deepEqual(list.map((c: any) => c.email), ["c@example.com", "ada@example.com"]);
  assert.equal(list[1].phone, guest.phone);
  assert.ok(!/hash|scrypt|password/i.test(JSON.stringify(list)));
});

test("nothing for shipments can be written or read", async () => {
  for (const p of ["shipments", "shipments/1", "codes", "updates", "notifications", "receipts", "invoices"]) {
    assert.equal((await call("POST", "/api/admin/" + p, {}, { Cookie: Admin })).status, 404, p);
    assert.equal((await call("GET", "/api/admin/" + p, undefined, { Cookie: Admin })).status, 404, p);
  }
});

test("the change record keeps every admin action and the pages have a strict policy", async () => {
  const id = (await call("GET", "/api/admin/customers", undefined, { Cookie: Admin })).body.customers[1].id;
  assert.equal((await call("GET", "/api/admin/customers/" + id, undefined, { Cookie: Admin })).body.email, "ada@example.com");
  assert.equal((await call("GET", "/api/admin/customers/999", undefined, { Cookie: Admin })).status, 404);
  const list = (await call("GET", "/api/admin/changes", undefined, { Cookie: Admin })).body.changes.map((c: any) => c.action);
  for (const a of ["Admin account created", "Customer added", "Opened the customer page", "Admin sign in refused", "Change refused, because it did not come from this site"]) assert.ok(list.includes(a), a);
  const page = await call("GET", "/admin/");
  assert.equal(page.status, 200); assert.match(String(page.headers["content-security-policy"]), /script-src 'self'/);
  for (const p of ["/admin/../src/admin.ts", "/admin/%2e%2e/package.json", "/admin/assets/"]) assert.equal((await call("GET", p)).status, 404, p);
});

test("sign out, guess limit, and everything is still there after a restart", async () => {
  assert.equal((await call("POST", "/api/admin/signout", {}, { Cookie: Admin })).status, 200);
  assert.equal((await call("GET", "/api/admin/me", undefined, { Cookie: Admin })).status, 401);
  const codes = []; for (let i = 0; i < 6; i++) codes.push((await call("POST", "/api/admin/signin", { email: "admin@example.com", password: "Wrong$pass" + i })).status);
  assert.equal(codes.at(-1), 429);
  /* the account has its own limit, whatever address the tries come from */
  const other = (i: number, password: string) => call("POST", "/api/admin/signin", { email: "admin@example.com", password }, {}, "127.0.0." + i);
  const more = []; for (let i = 2; i < 9; i++) more.push((await other(i, "Wrong$pass" + i)).status);
  assert.equal(more[0], 401); assert.equal(more.at(-1), 429);
  assert.equal((await other(20, ADMIN)).status, 429);
  assert.ok(!output.includes(ADMIN) && !output.includes("@example.com"));
  await stop(); await start();
  assert.equal(setUpKey(), "", "no set up link when there is an admin");
  await stop(); await start({ NEW_ADMIN: "1" });
  assert.equal((await call("POST", "/api/admin/setup", { name: "Test Admin", email: "admin@example.com", password: ADMIN, token: setUpKey() })).body.error, "v.common", "the old password");
  const next = await call("POST", "/api/admin/setup", { name: "Test Admin", email: "admin@example.com", password: ADMIN + "new", token: setUpKey() });
  assert.equal(next.status, 200);
  assert.equal((await call("POST", "/api/admin/signin", { email: "admin@example.com", password: ADMIN })).status, 401);
  assert.equal((await call("POST", "/api/admin/signin", { email: "admin@example.com", password: ADMIN + "new" })).status, 200);
  assert.equal((await call("GET", "/api/admin/me", undefined, { Cookie: cookieOf(next) })).status, 401, "signing in closes the older session");
  const Cookie = cookieOf(await call("POST", "/api/admin/signin", { email: "admin@example.com", password: ADMIN + "new" })), r = (await call("GET", "/api/admin/customers", undefined, { Cookie })).body;
  const log = (await call("GET", "/api/admin/changes", undefined, { Cookie })).body.changes.map((c: any) => c.action);
  assert.equal(log.filter((a: string) => a.startsWith("Admin sign in paused")).length, 1);
  assert.deepEqual(r.customers.map((c: any) => c.email), ["c@example.com", "ada@example.com"]);
});
