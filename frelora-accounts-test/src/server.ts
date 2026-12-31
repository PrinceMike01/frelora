/* Frelora, test version. It answers only this computer. Only the admin signs in. */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { readFile } from "node:fs/promises";
import { mkdirSync } from "node:fs";
import { execFile } from "node:child_process";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { ADMIN_HOURS, openAdmin, type Admin } from "./admin.ts";
import { openDatabase, Refused } from "./accounts.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PORT = Number(process.env.PORT) || 4300;
const HOST = "localhost:" + PORT, SITE = "http://" + HOST;
const DATA = process.env.DATA_DIR || join(ROOT, "data");
const ADMIN_COOKIE = "__Host-frelora-admin";
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".woff2": "font/woff2" };
/* The admin pages load only their own files, and no other site can show them in a frame. */
const ADMIN_CSP = "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";

function sessionOf(req: IncomingMessage): string {
  for (const part of (req.headers.cookie ?? "").split(";")) {
    const [k, v] = part.trim().split("=");
    if (k === ADMIN_COOKIE) return v ?? "";
  }
  return "";
}

const adminCookie = (value: string, seconds: number) => `${ADMIN_COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${seconds}`;

async function bodyOf(req: IncomingMessage): Promise<Record<string, unknown>> {
  const parts: Buffer[] = []; let size = 0;
  for await (const c of req) {
    size += (c as Buffer).length;
    if (size > 10_000) throw new Refused("x.err", 413);
    parts.push(c as Buffer);
  }
  let v: unknown;
  try { v = JSON.parse(Buffer.concat(parts).toString("utf8")); } catch { throw new Refused("x.err"); }
  if (!v || typeof v !== "object" || Array.isArray(v)) throw new Refused("x.err");
  return v as Record<string, unknown>;
}

function reply(res: ServerResponse, status: number, data: unknown, headers: Record<string, string> = {}): void {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", ...headers }).end(JSON.stringify(data));
}
const go = (res: ServerResponse, to: string) => { res.writeHead(302, { Location: to }).end(); };

/* Changes are accepted only from our own pages. */
function fromOurPage(req: IncomingMessage): void {
  if (req.method !== "POST" || req.headers.origin !== SITE || !/^application\/json\b/.test(req.headers["content-type"] ?? "")) throw new Refused("x.err", 403);
}

/* Everything under /api/admin/. Only set up and sign in work without an admin session.
   Every other path is refused here first, before the code looks at what was asked. */
async function adminApi(path: string, req: IncomingMessage, res: ServerResponse, admin: Admin): Promise<void> {
  const session = sessionOf(req), ip = req.socket.remoteAddress ?? "";
  const signedIn = (token: string) => reply(res, 200, { ok: true }, { "Set-Cookie": adminCookie(token, ADMIN_HOURS * 3600) });
  if (path === "setup" || path === "signin") {
    fromOurPage(req);
    const b = await bodyOf(req);
    return signedIn(path === "setup" ? await admin.setUp(b, ip) : await admin.signIn(b, ip));
  }
  const me = await admin.who(session);
  if (!me) throw new Refused("x.signin", 401);
  if (req.method === "GET") {
    const one = /^customers\/(\d{1,15})$/.exec(path);
    if (one) return reply(res, 200, await admin.customer(me, Number(one[1])));
    if (path === "me") return reply(res, 200, { name: me.name, email: me.email });
    if (path === "customers") return reply(res, 200, await admin.customers());
    if (path === "changes") return reply(res, 200, await admin.changes());
    throw new Refused("x.err", 404);
  }
  fromOurPage(req);
  const b = await bodyOf(req);
  switch (path) {
    case "customers": await admin.addCustomer(me, b); return reply(res, 200, { ok: true });
    case "signout": await admin.signOut(me, session); return reply(res, 200, { ok: true }, { "Set-Cookie": adminCookie("", 0) });
    default: throw new Refused("x.err", 404);
  }
}

async function handle(req: IncomingMessage, res: ServerResponse, admin: Admin): Promise<void> {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Cache-Control", "no-store");
  if (req.headers.host === "127.0.0.1:" + PORT && req.method === "GET") return go(res, SITE + "/");
  if (req.headers.host !== HOST) { res.writeHead(403).end(); return; }
  const path = new URL(req.url ?? "/", SITE).pathname;
  if (path.startsWith("/api/")) {
    try {
      if (!path.startsWith("/api/admin/")) throw new Refused("x.err", 404);
      await adminApi(path.slice(11), req, res, admin);
    }
    catch (e) {
      if (e instanceof Refused && e.status === 403) await admin.recordRefusal("Change refused, because it did not come from this site");
      if (!(e instanceof Refused)) console.error("Something went wrong:", e instanceof Error ? e.name : "unknown");
      reply(res, e instanceof Refused ? e.status : 500, { error: e instanceof Refused ? e.code : "x.err" });
    }
    return;
  }
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405).end(); return; }
  if (path === "/") return go(res, "/index.html");
  if (path === "/admin") return go(res, "/admin/");
  /* only simple names inside site\, never a path that climbs out of it */
  const file = path === "/admin/" ? "/admin/index.html" : path, type = TYPES[extname(file)];
  if (!type || !/^(\/[a-z0-9][a-z0-9-]*)+\.[a-z0-9]+$/.test(file)) { res.writeHead(404, { "Content-Type": "text/plain" }).end("Page not found"); return; }
  const isAdmin = file.startsWith("/admin/");
  try {
    const data = await readFile(isAdmin ? join(ROOT, file) : join(ROOT, "site", file));
    res.writeHead(200, { "Content-Type": type, ...(isAdmin ? { "Content-Security-Policy": ADMIN_CSP } : {}) }).end(data);
  }
  catch { res.writeHead(404, { "Content-Type": "text/plain" }).end("Page not found"); }
}

/* The door opens before the database, so starting twice stops here and can't harm the data. */
let admin: Admin | null = null;
const server = createServer((req, res) => {
  if (!admin) { res.writeHead(503, { "Retry-After": "1" }).end("Starting. Refresh in a moment."); return; }
  handle(req, res, admin).catch(() => { if (!res.headersSent) res.writeHead(500); res.end(); });
});
server.on("error", (e: NodeJS.ErrnoException) => {
  console.error(e.code === "EADDRINUSE" ? "\nIt is already running in another window. Open " + SITE + "\n" : "Could not start: " + e.code);
  process.exit(1);
});
server.listen(PORT, "127.0.0.1", async () => {
  mkdirSync(DATA, { recursive: true });
  const db = new PGlite(DATA);
  await openDatabase(db);
  const opened = await openAdmin(db);
  /* Only someone who can see this window on this computer gets the link that makes the admin. */
  const key = await opened.setUpKey(Boolean(process.env.NEW_ADMIN)), setUp = key && SITE + "/admin/#setup." + key;
  admin = opened;
  console.log(`\nThe Frelora test is running, on this computer only.\n\n  Site:        ${SITE}/\n  Admin:       ${SITE}/admin/\n${setUp ? `\n  Set up the admin with this link. It works once:\n  ${setUp}\n` : ""}\nTo stop it, press Ctrl and C, or close this window.\n`);
  if (process.env.OPEN && process.platform === "win32") execFile("cmd", ["/c", "start", "", setUp || SITE + "/tracking.html"], () => {});
  const stop = () => { server.close(); server.closeAllConnections(); db.close().finally(() => process.exit(0)); };
  process.on("SIGINT", stop); process.on("SIGTERM", stop);
});
