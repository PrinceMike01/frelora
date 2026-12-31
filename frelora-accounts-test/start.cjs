/* Checks Node.js, gets the database part the first time, then starts the server. */
const { execSync, spawnSync } = require("node:child_process");
const { existsSync } = require("node:fs");
const { join } = require("node:path");
const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 22 || (major === 22 && minor < 18)) {
  console.log("\nThis computer has Node.js " + process.versions.node + ", which is too old.\nInstall the LTS version from https://nodejs.org, then try again.\n");
  process.exit(1);
}
if (!existsSync(join(__dirname, "node_modules", "@electric-sql", "pglite", "package.json"))) {
  console.log("\nFirst time: getting the database part. This needs the internet and can take a minute.\n");
  try { execSync("npm ci --omit=dev --no-audit --no-fund", { cwd: __dirname, stdio: "inherit" }); }
  catch { console.log("\nThat did not work. Check the internet connection and try again.\n"); process.exit(1); }
}
const r = spawnSync(process.execPath, [join(__dirname, "src", "server.ts")], { cwd: __dirname, stdio: "inherit", env: { ...process.env, OPEN: "1", ...(process.argv.includes("--new-admin") ? { NEW_ADMIN: "1" } : {}) } });
process.exit(r.status ?? 0);
